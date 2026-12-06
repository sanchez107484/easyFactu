import { CustomerType } from '@easyfactura/shared-types';
import {
  findCustomerTaxFieldsError,
  normalizeCustomerTaxId,
} from '../src/modules/customers/customer-tax-fields';
import { VerifactuXmlService } from '../src/modules/verifactu/services/verifactu-xml.service';
import { PrismaService } from '../src/prisma/prisma.service';

describe('findCustomerTaxFieldsError', () => {
  it('accepts a US company with its EIN and a US ZIP code', () => {
    expect(
      findCustomerTaxFieldsError({
        type: CustomerType.FOREIGN,
        nif: '12-3456789',
        postalCode: '10001-1234',
        country: 'US',
      })
    ).toBeNull();
  });

  it('accepts an EU customer with its VAT number', () => {
    expect(
      findCustomerTaxFieldsError({
        type: CustomerType.INTRACOMMUNITY,
        nif: 'DE123456789',
        country: 'DE',
      })
    ).toBeNull();
  });

  it('accepts a Spanish company with a valid CIF', () => {
    expect(
      findCustomerTaxFieldsError({
        type: CustomerType.COMPANY,
        nif: 'A58818501',
        postalCode: '31001',
        country: 'ES',
      })
    ).toBeNull();
  });

  it.each([
    [
      'a Spanish company with a foreign ID',
      { type: CustomerType.COMPANY, nif: '12-3456789', country: 'ES' },
    ],
    ['a Spanish company abroad', { type: CustomerType.COMPANY, nif: 'A58818501', country: 'US' }],
    [
      'a foreign customer without country',
      { type: CustomerType.FOREIGN, nif: '12-3456789', country: null },
    ],
    [
      'a foreign customer in Spain',
      { type: CustomerType.FOREIGN, nif: '12-3456789', country: 'ES' },
    ],
    [
      'a foreign customer in the EU',
      { type: CustomerType.FOREIGN, nif: 'FR12345678901', country: 'FR' },
    ],
    [
      'an intra-EU customer outside the EU',
      { type: CustomerType.INTRACOMMUNITY, nif: 'US123', country: 'US' },
    ],
    [
      'a foreign ID with invalid characters',
      { type: CustomerType.FOREIGN, nif: '12_3456789', country: 'US' },
    ],
  ])('rejects %s', (_label, fields) => {
    expect(findCustomerTaxFieldsError(fields)).not.toBeNull();
  });

  it('keeps foreign IDs with their separators and Spanish IDs as before', () => {
    expect(normalizeCustomerTaxId(CustomerType.FOREIGN, ' 12-3456789 ')).toBe('12-3456789');
    expect(normalizeCustomerTaxId(CustomerType.COMPANY, ' a58818501 ')).toBe('A58818501');
  });
});

describe('VerifactuXmlService recipient', () => {
  async function recipientXml(customer: { type: CustomerType; nif: string; country: string }) {
    const invoice = {
      id: 'inv-1',
      number: 'A-2026-0001',
      issueDate: new Date('2026-12-05'),
      isRectificative: false,
      compensacionPercent: null,
      total: { toFixed: () => '100.00' },
      hash: 'HASH',
      prevHash: null,
      lines: [],
      customerSnapshotName: 'Lucid Trading Group LLC',
      customerSnapshotNif: customer.nif,
      customerSnapshotType: customer.type,
      customerSnapshotCountry: customer.country,
      customer: { name: 'x', nif: customer.nif, type: customer.type, country: customer.country },
    };
    const prisma = {
      invoice: { findFirst: jest.fn().mockResolvedValue(invoice) },
      tenant: {
        findUnique: jest.fn().mockResolvedValue({ nif: 'B83088474', businessName: 'Emisor' }),
      },
    };
    const service = new VerifactuXmlService(prisma as unknown as PrismaService);
    const xml = await service.generateXml('tenant-1', 'inv-1');
    return xml
      .slice(xml.indexOf('<IDDestinatario>'), xml.indexOf('</IDDestinatario>'))
      .replace(/\s+/g, '');
  }

  it('sends a non-EU customer as IDOtro with IDType 04', async () => {
    expect(
      await recipientXml({ type: CustomerType.FOREIGN, nif: '12-3456789', country: 'US' })
    ).toContain(
      '<IDOtro><CodigoPais>US</CodigoPais><IDType>04</IDType><ID>12-3456789</ID></IDOtro>'
    );
  });

  it('sends an EU customer as IDOtro with IDType 02', async () => {
    expect(
      await recipientXml({ type: CustomerType.INTRACOMMUNITY, nif: 'DE123456789', country: 'DE' })
    ).toContain(
      '<IDOtro><CodigoPais>DE</CodigoPais><IDType>02</IDType><ID>DE123456789</ID></IDOtro>'
    );
  });

  it('keeps Spanish customers in NIF', async () => {
    const xml = await recipientXml({ type: CustomerType.COMPANY, nif: 'A58818501', country: 'ES' });
    expect(xml).toContain('<NIF>A58818501</NIF>');
    expect(xml).not.toContain('IDOtro');
  });
});
