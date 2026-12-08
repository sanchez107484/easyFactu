import { OmitType, PartialType } from '@nestjs/swagger';
import { IsOptional, IsBoolean } from 'class-validator';
import { CreateRecurringExpenseDto } from './create-recurring-expense.dto';

export class UpdateRecurringExpenseDto extends PartialType(
  OmitType(CreateRecurringExpenseDto, ['attachmentId'] as const)
) {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
