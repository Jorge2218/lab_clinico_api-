import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';

// Sirve para sample_types y exam_categories (tienen los mismos campos)

const sent = () => ValidateIf((_, value) => value !== undefined);
const CODE_FORMAT = /^[A-Za-z0-9_-]{2,30}$/;
const CODE_MESSAGE =
  'El código debe tener de 2 a 30 caracteres: letras, números, guion o guion bajo';

export class CreateCatalogItemDto {
  @Matches(CODE_FORMAT, { message: CODE_MESSAGE })
  code!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}

export class UpdateCatalogItemDto {
  @sent()
  @Matches(CODE_FORMAT, { message: CODE_MESSAGE })
  code?: string;

  @sent()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string | null;

  @sent()
  @IsBoolean()
  isActive?: boolean;
}
