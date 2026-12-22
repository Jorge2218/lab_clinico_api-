import { IsEmail, IsIn, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export const ROLE_CODES = ['admin', 'recepcion', 'laboratorio', 'revision', 'auditor'];

export class CreateUserDto {
  @IsString() @IsNotEmpty() @MaxLength(50)
  username!: string;

  @IsEmail() @MaxLength(120)
  email!: string;

  @IsString() @MinLength(8) @MaxLength(72)
  password!: string;

  @IsString() @IsNotEmpty() @MaxLength(120)
  fullName!: string;

  @IsIn(ROLE_CODES)
  role!: string;
}