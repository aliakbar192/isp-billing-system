import { IsString, IsNotEmpty, IsNumber, IsOptional, Min, MinLength, MaxLength, Matches, IsEmail, IsEnum } from 'class-validator';
import { Transform } from 'class-transformer';
import { CustomerStatus } from '../../common/interfaces/customer.interface';

export class CreateCustomerDto {
  @IsString()
  @IsNotEmpty({ message: 'Customer name is required' })
  @MinLength(2, { message: 'Name must be at least 2 characters long' })
  @MaxLength(100, { message: 'Name cannot exceed 100 characters' })
  @Transform(({ value }) => value.trim())
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'Phone number is required' })
  @Matches(/^[0-9+\-\s()]+$/, { 
    message: 'Phone number must contain only digits, spaces, hyphens, plus signs, and parentheses' 
  })
  @Transform(({ value }) => value.replace(/\s+/g, ''))
  phoneNumber: string;

  @IsString()
  @IsNotEmpty({ message: 'Package is required' })
  @MinLength(2, { message: 'Package must be at least 2 characters long' })
  @MaxLength(100, { message: 'Package cannot exceed 100 characters' })
  @Transform(({ value }) => value.trim())
  package: string;

  @IsNumber({}, { message: 'Monthly amount must be a valid number' })
  @Min(0, { message: 'Monthly amount must be non-negative' })
  @Transform(({ value }) => parseFloat(value))
  monthlyAmount: number; // Amount in PKR

  @IsNumber({}, { message: 'Discount must be a valid number' })
  @IsOptional()
  @Min(0, { message: 'Discount must be non-negative' })
  @Transform(({ value }) => value ? parseFloat(value) : 0)
  discount?: number = 0; // Discount in PKR

  @IsString()
  @IsNotEmpty({ message: 'Address is required' })
  @MinLength(10, { message: 'Address must be at least 10 characters long' })
  @MaxLength(500, { message: 'Address cannot exceed 500 characters' })
  @Transform(({ value }) => value.trim())
  address: string;

  @IsEnum(CustomerStatus, { message: 'Invalid customer status' })
  @IsOptional()
  status?: CustomerStatus = CustomerStatus.ACTIVE;

  @IsString()
  @IsOptional()
  @MaxLength(200, { message: 'Notes cannot exceed 200 characters' })
  @Transform(({ value }) => value?.trim())
  notes?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100, { message: 'Emergency contact cannot exceed 100 characters' })
  @Transform(({ value }) => value?.trim())
  emergencyContact?: string;

  @IsEmail({}, { message: 'Invalid email format' })
  @IsOptional()
  @Transform(({ value }) => value?.toLowerCase().trim())
  email?: string;
}