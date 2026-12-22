import { Frequency } from '@easyfactura/shared-types';
import { computeFirstRunDate, computeNextRunDate } from '@easyfactura/shared-constants';

const TODAY = new Date('2026-12-22T16:30:00Z');
const { MONTHLY, QUARTERLY, SEMIANNUAL, ANNUAL } = Frequency;
const iso = (date: Date) => date.toISOString().slice(0, 10);

describe('computeFirstRunDate', () => {
  it.each([
    ['2027-01-01', 1, MONTHLY, '2027-01-01'],
    ['2027-01-01', 1, QUARTERLY, '2027-01-01'],
    ['2027-01-01', 1, ANNUAL, '2027-01-01'],
    ['2027-01-01', 15, MONTHLY, '2027-01-15'],
    ['2027-01-20', 15, MONTHLY, '2027-02-15'],
    ['2026-12-23', 23, MONTHLY, '2026-12-23'],
    ['2026-12-22', 22, MONTHLY, '2027-01-22'],
    ['2026-12-22', 1, MONTHLY, '2027-01-01'],
    ['2026-12-22', 28, MONTHLY, '2026-12-28'],
    ['2020-05-01', 1, MONTHLY, '2027-01-01'],
  ])('starting %s on day %i (%s) first runs on %s', (start, day, frequency, expected) => {
    expect(iso(computeFirstRunDate(new Date(start), frequency, day, TODAY))).toBe(expected);
  });
});

describe('computeNextRunDate', () => {
  it.each([
    ['2027-01-01', 1, MONTHLY, '2027-02-01'],
    ['2026-12-01', 1, MONTHLY, '2027-01-01'],
    ['2026-11-15', 15, QUARTERLY, '2027-02-15'],
    ['2026-08-01', 1, SEMIANNUAL, '2027-02-01'],
    ['2027-01-01', 1, ANNUAL, '2028-01-01'],
  ])('after %s on day %i (%s) runs on %s', (base, day, frequency, expected) => {
    expect(iso(computeNextRunDate(new Date(base), frequency, day))).toBe(expected);
  });
});
