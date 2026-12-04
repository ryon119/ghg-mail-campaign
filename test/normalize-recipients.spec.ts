import { normalizeRecipients } from '../src/mail-campaign/utils/normalize-recipients';

describe('normalizeRecipients', () => {
  it('trims names, lowercases email, and keeps the first occurrence', () => {
    expect(
      normalizeRecipients([
        { firstname: ' Ada ', lastname: ' Lovelace ', email: '  Ada@Example.com ' },
        { firstname: 'Other', lastname: 'Person', email: 'ada@example.com' },
        { firstname: 'Bea', lastname: 'Knuth', email: 'Bea@example.com' },
      ]),
    ).toEqual([
      { firstname: 'Ada', lastname: 'Lovelace', email: 'ada@example.com' },
      { firstname: 'Bea', lastname: 'Knuth', email: 'bea@example.com' },
    ]);
  });

  it('drops entries that are missing a name or an email', () => {
    expect(
      normalizeRecipients([
        { firstname: ' ', lastname: 'Smith', email: 'a@example.com' },
        { firstname: 'Jane', lastname: ' ', email: 'b@example.com' },
        { firstname: 'John', lastname: 'Smith', email: '   ' },
      ]),
    ).toEqual([]);
  });
});
