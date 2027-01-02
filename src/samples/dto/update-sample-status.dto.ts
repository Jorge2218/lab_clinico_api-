import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { SampleStatusCode } from '../../common/enums';

export class UpdateSampleStatusDto {
  @IsEnum(SampleStatusCode)
  toStatus!: SampleStatusCode;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  rejectionReason?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  observation?: string;
}
