import { normalizeRecipients } from '../src/mail-campaign/utils/normalize-recipients';

describe('normalizeRecipients', () => {
  it('trims, lowercases, and keeps the first occurrence', () => {
    expect(
      normalizeRecipients([
        '  Ada@Example.com ',
        'ada@example.com',
        'Bea@example.com',
        '   ',
        'bea@example.com',
      ]),
    ).toEqual(['ada@example.com', 'bea@example.com']);
  });

  it('returns an empty list when nothing usable remains', () => {
    expect(normalizeRecipients([' ', '\t'])).toEqual([]);
  });
});
