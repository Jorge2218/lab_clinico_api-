import { IsDateString, IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CreatePatientDto {
  @Matches(/^\d{10}$/, { message: 'La cédula debe tener 10 dígitos' })
  cedula!: string;

  @IsString() @IsNotEmpty() @MaxLength(80)
  firstName!: string;

  @IsString() @IsNotEmpty() @MaxLength(80)
  lastName!: string;

  @IsDateString()
  birthDate!: string;

  @IsIn(['M', 'F'])
  sex!: string;

  @IsOptional() @IsString() @MaxLength(15)
  phone?: string;

  @IsOptional() @IsEmail() @MaxLength(120)
  email?: string;

  @IsOptional() @IsString() @MaxLength(200)
  address?: string;
}