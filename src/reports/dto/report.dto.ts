import { IsIn, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateReportDto {
  @IsUUID()
  orderId!: string;
}

export class DeliverReportDto {
  @IsString() @IsNotEmpty() @MaxLength(120)
  deliveredTo!: string;

  @IsOptional() @IsIn(['presencial', 'correo'])
  channel?: string;
}
