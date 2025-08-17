import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class ApproveTransactionDto {
  @IsString()
  @IsOptional()
  @MinLength(5, { message: 'Rejection reason must be at least 5 characters long' })
  @MaxLength(500, { message: 'Rejection reason cannot exceed 500 characters' })
  @Transform(({ value }) => value?.trim())
  rejectionReason?: string;

  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Notes cannot exceed 1000 characters' })
  @Transform(({ value }) => value?.trim())
  notes?: string;
}