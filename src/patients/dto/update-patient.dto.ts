import { IsDateString, IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';

const sent = () => ValidateIf((_, value) => value !== undefined);

export class UpdatePatientDto {
  @sent() @Matches(/^\d{10}$/, { message: 'La cédula debe tener 10 dígitos' })
  cedula?: string;

  @sent() @IsString() @IsNotEmpty() @MaxLength(80)
  firstName?: string;

  @sent() @IsString() @IsNotEmpty() @MaxLength(80)
  lastName?: string;

  @sent() @IsDateString()
  birthDate?: string;

  @sent() @IsIn(['M', 'F'])
  sex?: string;

  @IsOptional() @IsString() @MaxLength(15)
  phone?: string;

  @IsOptional() @IsEmail() @MaxLength(120)
  email?: string;

  @IsOptional() @IsString() @MaxLength(200)
  address?: string;
}