import { IsEmail, IsIn, IsNotEmpty, IsString, MaxLength, MinLength, ValidateIf } from 'class-validator';
import { ROLE_CODES } from './create-user.dto';

const sent = () => ValidateIf((_, value) => value !== undefined);

export class UpdateUserDto {
  @sent() @IsString() @IsNotEmpty() @MaxLength(50)
  username?: string;

  @sent() @IsEmail() @MaxLength(120)
  email?: string;

  @sent() @IsString() @MinLength(8) @MaxLength(72)
  password?: string;

  @sent() @IsString() @IsNotEmpty() @MaxLength(120)
  fullName?: string;

  @sent() @IsIn(ROLE_CODES)
  role?: string;
}