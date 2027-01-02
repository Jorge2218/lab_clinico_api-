import { Transform } from 'class-transformer';
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { ReviewStatus } from '../entities/result.entity';

const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );

export class CreateResultDto {
  @IsUUID()
  sampleId!: string;

  @IsUUID()
  orderItemId!: string;

  @IsUUID()
  parameterId!: string;

  // Va como texto porque puede ser "14.2" o "Negativo"
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  value!: string;
}

export class CorrectResultDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  value!: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(1000)
  comment?: string;
}

export class ReviewResultDto {
  @IsIn([ReviewStatus.APROBADO, ReviewStatus.DEVUELTO])
  decision!: ReviewStatus.APROBADO | ReviewStatus.DEVUELTO;

  // El motivo es obligatorio cuando se devuelve
  @ValidateIf(
    (dto: ReviewResultDto) =>
      dto.decision === ReviewStatus.DEVUELTO || dto.notes !== undefined,
  )
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  notes?: string;
}
