import { IsISO8601, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class NewSignupsQueryDto {
  @ApiProperty({
    example: '2026-12-01T00:00:00Z',
    description: 'Registros posteriores a esta fecha',
  })
  @IsISO8601({ strict: true })
  since!: string;

  @ApiPropertyOptional({
    description:
      'Desempate: con el `next.afterId` de la respuesta anterior se incluyen los registros con ' +
      'createdAt igual a `since` e id mayor, para no perder ninguno al paginar.',
  })
  @IsOptional()
  @IsUUID()
  afterId?: string;
}
