import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UnsubscribeDto {
  @ApiProperty({ description: 'Token firmado del enlace de baja' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  token!: string;
}
