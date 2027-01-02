import { IsUUID } from 'class-validator';

export class CreateSampleDto {
  @IsUUID()
  orderId!: string;

  @IsUUID()
  sampleTypeId!: string;
}
