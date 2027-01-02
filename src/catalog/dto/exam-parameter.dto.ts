import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  MaxLength,
  ValidateIf,
} from 'class-validator';

const sent = () => ValidateIf((_, value) => value !== undefined);

export class CreateExamParameterDto {
  @IsUUID()
  examId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  unit?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 4 })
  refMin?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 4 })
  refMax?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  refText?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

// El examen al que pertenece el parámetro no se cambia
export class UpdateExamParameterDto {
  @sent()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  unit?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 4 })
  refMin?: number | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 4 })
  refMax?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  refText?: string | null;

  @sent()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}
