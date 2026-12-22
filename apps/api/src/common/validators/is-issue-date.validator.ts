import {
  isDateString,
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { madridYear } from '../utils/madrid-date';

const MIN_ISSUE_YEAR = 2000;

function maxIssueYear(): number {
  return madridYear(new Date()) + 1;
}

/** ISO date whose year is plausible for an invoice, so a typo cannot create a series for year 7722. */
@ValidatorConstraint({ name: 'isIssueDate', async: false })
export class IsIssueDateConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (typeof value !== 'string' || !isDateString(value)) return false;
    const year = new Date(value).getUTCFullYear();
    return year >= MIN_ISSUE_YEAR && year <= maxIssueYear();
  }

  defaultMessage(): string {
    return `La fecha de emisión no es válida: el año debe estar entre ${MIN_ISSUE_YEAR} y ${maxIssueYear()}`;
  }
}

export function IsIssueDate(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsIssueDateConstraint,
    });
  };
}
