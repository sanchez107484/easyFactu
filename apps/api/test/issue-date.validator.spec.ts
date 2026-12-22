import { IsIssueDateConstraint } from '../src/common/validators/is-issue-date.validator';

describe('IsIssueDate', () => {
  const validator = new IsIssueDateConstraint();

  beforeEach(() => jest.useFakeTimers({ now: new Date('2026-12-22') }));
  afterEach(() => jest.useRealTimers());

  it.each(['2000-01-01', '2026-12-31', '2027-01-02', '2027-01-02T00:00:00.000Z'])(
    'accepts %s',
    (value) => expect(validator.validate(value)).toBe(true)
  );

  it.each(['7722-01-01', '77222-01-01', '2028-01-01', '0202-01-01', '2026-13-01', '', null])(
    'rejects %s',
    (value) => expect(validator.validate(value)).toBe(false)
  );
});
