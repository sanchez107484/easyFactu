import {
  IsString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsBoolean,
  MinLength,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CustomerType } from '@easyfactura/shared-types';
import { IsNotReagypAndEquivalenceSurcharge } from '../../../common/validators/is-not-reagyp-and-equivalence-surcharge.validator';

export class CreateCustomerDto {
  @ApiProperty({ description: 'Nombre comercial del cliente' })
  @IsString()
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  @MaxLength(100, { message: 'El nombre no puede superar los 100 caracteres' })
  name!: string;

  @ApiPropertyOptional({ description: 'Razón social del cliente' })
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'La razón social no puede superar los 100 caracteres' })
  legalName?: string;

  @ApiProperty({ enum: CustomerType, description: 'Tipo de cliente' })
  @IsEnum(CustomerType, { message: 'Tipo de cliente no válido' })
  type!: CustomerType;

  /** Format checked against `type` in CustomerService (findCustomerTaxFieldsError). */
  @ApiProperty({
    description:
      'NIF/CIF/NIE para clientes españoles; NIF-IVA o identificador fiscal extranjero para INTRACOMMUNITY y FOREIGN',
  })
  @IsString()
  @MinLength(2, { message: 'El identificador fiscal es obligatorio' })
  @MaxLength(20, { message: 'El identificador fiscal no puede superar los 20 caracteres' })
  nif!: string;

  @ApiPropertyOptional({ description: 'Dirección del cliente' })
  @IsOptional()
  @IsString()
  @MaxLength(200, { message: 'La dirección no puede superar los 200 caracteres' })
  address?: string;

  @ApiPropertyOptional({ description: 'Código postal (5 dígitos en España)' })
  @IsOptional()
  @IsString()
  @MaxLength(10, { message: 'El código postal no puede superar los 10 caracteres' })
  postalCode?: string;

  @ApiPropertyOptional({ description: 'Ciudad' })
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'La ciudad no puede superar los 100 caracteres' })
  city?: string;

  @ApiPropertyOptional({ description: 'Provincia' })
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'La provincia no puede superar los 100 caracteres' })
  province?: string;

  @ApiPropertyOptional({ description: 'País (código ISO)', default: 'ES' })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'El código del país debe tener 2 caracteres' })
  @MaxLength(2, { message: 'El código del país debe tener 2 caracteres' })
  country?: string;

  @ApiPropertyOptional({ description: 'Teléfono de contacto' })
  @IsOptional()
  @IsString()
  @MaxLength(20, { message: 'El teléfono no puede superar los 20 caracteres' })
  phone?: string;

  @ApiPropertyOptional({ description: 'Email de contacto' })
  @IsOptional()
  @IsEmail({}, { message: 'El email no es válido' })
  email?: string;

  @ApiPropertyOptional({ description: 'Persona de contacto' })
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'La persona de contacto no puede superar los 100 caracteres' })
  contactPerson?: string;

  @ApiPropertyOptional({ description: 'Notas sobre el cliente' })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Las notas no pueden superar los 500 caracteres' })
  notes?: string;

  @ApiPropertyOptional({
    description:
      'Indica si este cliente también está acogido al REAGYP. Cuando es true y el tenant emisor está en REAGYP, la compensación agrícola NO se aplica.',
    default: false,
  })
  @IsOptional()
  @IsBoolean({ message: 'isReagyp debe ser un booleano' })
  @IsNotReagypAndEquivalenceSurcharge()
  isReagyp?: boolean;

  @ApiPropertyOptional({
    description:
      'Indica si este cliente está en el régimen de Recargo de Equivalencia (RE). ' +
      'Cuando es true, la factura incluirá el recargo de equivalencia además del IVA.',
    default: false,
  })
  @IsOptional()
  @IsBoolean({ message: 'hasEquivalenceSurcharge debe ser un booleano' })
  @IsNotReagypAndEquivalenceSurcharge()
  hasEquivalenceSurcharge?: boolean;
}
