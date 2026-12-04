# GHG Mail Campaign API

REST API for sending a personalized GH Generation email campaign through Gmail SMTP. The current campaign introduces Foodorq to restaurant owners. Each person receives a separate HTML message, greeted with their first name. The layout follows the Foodorq reference (GH Generation header, checklist, savings panel, outline and filled buttons) and the color schema of the [Foodorq overview](https://foodorq-demo.netlify.app/overview): sage page `#f8faf9`, white card, ink `#1c252e`, forest header `#113c33`, and teal primary `#007867`. Dark mode keeps those hues with wider steps between the page `#050807`, card `#17342e`, and savings panel `#2f5c52`, plus white type and mint `#67ddbc` actions. Buttons, cards, and the brand mark use a 10px corner radius, a step inside the 14px Book a Call button on [ghgeneration.com](https://ghgeneration.com).

`successful` in a campaign response means the SMTP server accepted the message. It does not mean the message reached an inbox.

## Stack

- NestJS 12 and TypeScript (strict)
- Nodemailer for Gmail SMTP
- class-validator and class-transformer
- `@nestjs/config` with startup validation
- Swagger UI at `/api-docs`
- Helmet, CORS, body size limits, and `@nestjs/throttler`
- Jest

## Project structure

```
src/
├── main.ts
├── app.module.ts
├── configure-app.ts
├── config/                 # environment parsing and startup validation
├── common/                 # error filter, response messages, validation errors
├── health-check/
└── mail-campaign/
    ├── dto/
    ├── interfaces/
    ├── templates/          # brand tokens, sample copy, HTML/text renderer
    ├── utils/
    ├── mail-campaign.controller.ts
    ├── mail-campaign.service.ts
    └── nodemailer.factory.ts
test/                       # unit tests and e2e tests
```

## Requirements

- Node.js 20 or newer
- A Google account App Password for `info@ghgeneration.com` (or the mailbox you configure)

## Installation

```bash
npm install
cp .env.example .env
```

Edit `.env` and replace `YOUR_NEW_GOOGLE_APP_PASSWORD`. `.env` is gitignored. `.env.example` only contains placeholders.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NODE_ENV` | no | `development`, `test`, or `production`. Default `development`. |
| `PORT` | no | HTTP port. Default `3000`. |
| `SMTP_HOST` | yes | `smtp.gmail.com` |
| `SMTP_PORT` | yes | `587` for STARTTLS |
| `SMTP_SECURE` | yes | `false` on port 587. `true` only for implicit TLS, usually port 465. |
| `SMTP_USER` | yes | SMTP username, the full Gmail address. |
| `SMTP_PASSWORD` | yes | Google App Password. Never commit this. |
| `SMTP_FROM` | yes | From address. Use the same mailbox as `SMTP_USER`. |
| `MAX_RECIPIENTS_PER_REQUEST` | no | Unique recipients per request. Default `50`, maximum `500`. |
| `CORS_ORIGINS` | no | Comma-separated browser origins. Empty disables CORS. `*` is rejected in production. |
| `THROTTLE_TTL` | no | General rate-limit window in milliseconds. Default `60000`. |
| `THROTTLE_LIMIT` | no | Requests allowed in that window for non-campaign routes. Default `60`. |
| `MAIL_THROTTLE_TTL` | no | Campaign rate-limit window in milliseconds. Default `60000`. |
| `MAIL_THROTTLE_LIMIT` | no | Campaign requests allowed in that window per client IP. Default `5`. |
| `TRUST_PROXY` | no | Set `true` behind a reverse proxy so rate limits use the client IP. |

The process refuses to start when a required variable is missing or invalid. Validation errors name the variable and the rule. They do not print secret values.

`SMTP_SECURE=false` still upgrades the connection with STARTTLS before the App Password is sent. SMTP debug logging is disabled so credentials and message bodies are not written to logs.

## Gmail App Password

Google no longer allows a normal account password for SMTP.

1. Sign in as the mailbox owner (`info@ghgeneration.com`).
2. Turn on 2-Step Verification for that Google account.
3. Open [App Passwords](https://myaccount.google.com/apppasswords).
4. Create an app password, for example named `GHG Mail Campaign`.
5. Copy the 16-character password into `SMTP_PASSWORD` in `.env`. Do not include spaces if you paste it as one token; Google's grouped display is the same password with spaces removed.
6. Keep `SMTP_USER` and `SMTP_FROM` set to that same mailbox.

For Google Workspace, an administrator may also need to allow App Passwords and enable SMTP AUTH for the mailbox. If Gmail answers with an authentication failure, the API returns `Email service authentication failed.` and does not include Google's response text.

Gmail enforces its own daily sending quota. Consumer accounts are much lower than Workspace accounts. This API sends one message per recipient, sequentially, on a single SMTP connection. Raise `MAX_RECIPIENTS_PER_REQUEST` only within the quota you actually have.

## Scripts

```bash
npm run start:dev    # watch mode
npm run start        # single development run
npm run build        # compile to dist/
npm run start:prod   # node dist/main
npm test             # unit tests
npm run test:e2e     # HTTP tests with SMTP mocked
npm run test:cov     # unit coverage
npm run format       # Prettier
```

Production:

```bash
npm ci
npm run build
npm run start:prod
```

Put TLS in front of the process (a reverse proxy or load balancer). Set `TRUST_PROXY=true` when that proxy sets `X-Forwarded-For`. Set `CORS_ORIGINS` to the real browser origins if a website calls the API. Server-to-server callers do not need CORS.

The in-memory rate limiter is per process. Run one instance, or replace the throttler storage before you scale out horizontally.

## API

### `GET /health-check`

Process health only. It does not open SMTP, so a mail-server outage does not fail this check.

```bash
curl http://localhost:3000/health-check
```

```json
{
  "status": "success",
  "message": "GHG Mail Campaign API is running.",
  "timestamp": "2026-12-04T12:00:00.000Z"
}
```

### `POST /mail-campaign`

Sends the Foodorq campaign. Each recipient receives a separate message addressed only to them. The greeting uses `firstname`. Recipients are not placed together in To, Cc, or Bcc.

`emailAddresses` is a non-empty array of recipient objects. `firstname`, `lastname`, and `email` are required. `email` must be a valid address. Values are trimmed. Addresses are compared case-insensitively and de-duplicated, and the first object for an address is kept. An empty list is rejected. The unique count cannot exceed `MAX_RECIPIENTS_PER_REQUEST`. There is also an absolute cap of 1000 entries, and the JSON body limit is 64kb.

A rejection for one recipient does not cancel the others. If SMTP authentication fails, or the connection drops before any message is accepted, the request fails and no further sends are attempted. If the connection drops after some messages were accepted, the rest of the batch is counted in `failed`.

```bash
curl -X POST http://localhost:3000/mail-campaign \
  -H "Content-Type: application/json" \
  -d "{\"emailAddresses\":[{\"firstname\":\"John\",\"lastname\":\"Smith\",\"email\":\"john@example.com\"},{\"firstname\":\"Jane\",\"lastname\":\"Doe\",\"email\":\"jane@example.com\"}]}"
```

HTTP 200 when every unique recipient was accepted:

```json
{
  "status": "success",
  "message": "Mail campaign processing completed.",
  "data": {
    "totalRecipients": 2,
    "successful": 2,
    "failed": 0
  }
}
```

HTTP 200 with `"status": "partial"` when at least one message was accepted and at least one was not.

| Status | When |
| --- | --- |
| 200 | The batch finished and at least one message was accepted. |
| 400 | Invalid body, empty list, or too many unique recipients. |
| 404 | Unknown route. |
| 429 | Rate limit exceeded. |
| 502 | SMTP rejected the credentials, or accepted none of the messages. |
| 503 | SMTP could not be reached. |
| 500 | Unexpected server error. The response stays generic. |

Error responses use this shape:

```json
{
  "status": "error",
  "message": "Request validation failed.",
  "errors": ["email must be a valid email address."],
  "timestamp": "2026-12-04T12:00:00.000Z"
}
```

Validation errors include an `errors` array of rule messages. Submitted values are not copied into that array.

## Swagger

Interactive docs: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

OpenAPI JSON: [http://localhost:3000/api-docs-json](http://localhost:3000/api-docs-json)

The Mail Campaign operation documents the recipient object, validation rules, the recipient limit, and every status code above.

## Campaign content

The message is a Foodorq introduction for restaurant owners. The subject is "Less marketing work. More time for customers." Copy lives in `src/mail-campaign/templates/default-campaign.content.ts`. The `{{firstname}}` token is replaced for each recipient and is not left in the sent message. Brand colors and the wordmark live in `src/mail-campaign/templates/brand.ts`.

The HTML renderer uses a 600px table layout, inline CSS, and a small media query so padding tightens on narrow screens. The header is the GH Generation mark and wordmark. The checklist, savings panel, and buttons stack in one column so the message stays readable in Gmail, Outlook, and Apple Mail. The outline action opens the Foodorq prototype and is shown first. The filled action books a 15-minute meeting. It does not use JavaScript, web fonts, remote images, or external stylesheets. Links must be `https`.

Footer contact matches the public site: `info@ghgeneration.com`, `+1 (425) 780-6459`, and `https://ghgeneration.com`. The template does not invent a postal address or an unsubscribe line.

## Security

- SMTP credentials stay in the environment. Source, logs, and API responses do not contain the App Password.
- Requests are validated, unknown JSON fields are rejected, and the body is limited to 64kb.
- Helmet sets secure headers. Swagger's content security policy allows the UI's own inline assets.
- Rate limits apply per client IP. The campaign route has a stricter limiter than the rest of the API.
- SMTP and unexpected errors are logged by category or stack on the server. Clients receive a short message only.
- Recipient addresses are not written to the success or failure logs.

Commercial email may also need a postal address and a working unsubscribe mechanism under CAN-SPAM or similar rules. This service does not invent a mailing address or a fake unsubscribe link. Add those to the template when the sending program requires them.
