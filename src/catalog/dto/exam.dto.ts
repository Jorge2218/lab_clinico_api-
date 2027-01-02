import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

const sent = () => ValidateIf((_, value) => value !== undefined);
const CODE_FORMAT = /^[A-Za-z0-9_-]{2,30}$/;
const CODE_MESSAGE =
  'El código debe tener de 2 a 30 caracteres: letras, números, guion o guion bajo';

export class CreateExamDto {
  @Matches(CODE_FORMAT, { message: CODE_MESSAGE })
  code!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name!: string;

  @IsUUID()
  categoryId!: string;

  @IsUUID()
  sampleTypeId!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  price!: number;

  @IsInt()
  @Min(1)
  @Max(8760)
  turnaroundHours!: number;
}

export class UpdateExamDto {
  @sent()
  @Matches(CODE_FORMAT, { message: CODE_MESSAGE })
  code?: string;

  @sent()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name?: string;

  @sent()
  @IsUUID()
  categoryId?: string;

  @sent()
  @IsUUID()
  sampleTypeId?: string;

  @sent()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  price?: number;

  @sent()
  @IsInt()
  @Min(1)
  @Max(8760)
  turnaroundHours?: number;

  @sent()
  @IsBoolean()
  isActive?: boolean;
}
