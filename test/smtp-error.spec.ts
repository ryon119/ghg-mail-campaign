import { classifySmtpError } from '../src/mail-campaign/utils/smtp-error';

describe('classifySmtpError', () => {
  it('recognizes authentication, connection, and recipient failures', () => {
    expect(classifySmtpError({ code: 'EAUTH', responseCode: 535 })).toBe('auth');
    expect(classifySmtpError({ responseCode: 454 })).toBe('auth');
    expect(classifySmtpError({ code: 'ECONNECTION' })).toBe('connection');
    expect(classifySmtpError({ code: 'ETIMEDOUT' })).toBe('connection');
    expect(classifySmtpError({ responseCode: 421 })).toBe('connection');
    expect(classifySmtpError({ code: 'EENVELOPE', responseCode: 550 })).toBe('recipient');
    expect(classifySmtpError({ responseCode: '553' })).toBe('recipient');
    expect(classifySmtpError(new Error('unexpected'))).toBe('unknown');
  });
});
