import { validateForeignTaxId } from './foreign-tax-id-validator';

describe('validateForeignTaxId', () => {
  it.each(['12-3456789', 'DE123456789', 'FR12345678901', 'GB 123 4567 89', 'ab'])(
    'should accept %s',
    (taxId) => {
      expect(validateForeignTaxId(taxId).isValid).toBe(true);
    },
  );

  it.each(['', ' ', 'A', '-123', '123-', 'ABC_123', '123456789012345678901'])(
    'should reject %s',
    (taxId) => {
      expect(validateForeignTaxId(taxId).isValid).toBe(false);
    },
  );

  it('should normalise case and surrounding spaces', () => {
    expect(validateForeignTaxId('  de123456789 ').normalized).toBe('DE123456789');
  });
});
