import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { ContractStatus } from '../../../shared/enums';

export class ContractTenantInputDto {
  @IsInt()
  @Min(1)
  tenantId: number;

  @IsBoolean()
  isRepresentative: boolean;
}

export class ContractServiceInputDto {
  @IsInt()
  @Min(1)
  serviceId: number;

  @IsInt()
  @Min(1)
  quantity: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(0)
  unitPrice?: number;
}

export class CreateContractDto {
  @IsInt()
  @Min(1)
  roomId: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  rentalRequestId?: number;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsNumber()
  @Min(0)
  monthlyRent: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  deposit?: number = 0;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(28)
  billingDay?: number = 5;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(30)
  paymentDueDays?: number = 5;

  @IsOptional()
  @IsInt()
  @Min(0)
  electricStartReading?: number = 0;

  @IsOptional()
  @IsInt()
  @Min(0)
  waterStartReading?: number = 0;

  @IsInt()
  @Min(1)
  occupants: number = 1;

  @IsOptional()
  @IsString()
  terms?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ContractTenantInputDto)
  tenants: ContractTenantInputDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ContractServiceInputDto)
  services?: ContractServiceInputDto[];
}

export class UpdateContractDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(28)
  billingDay?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(30)
  paymentDueDays?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  occupants?: number;

  @IsOptional()
  @IsString()
  terms?: string;
}

export class RenewContractDto {
  @IsDateString()
  newEndDate: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  monthlyRent?: number;

  @IsOptional()
  @IsString()
  terms?: string;
}

export class TerminateContractDto {
  @IsDateString()
  terminatedAt: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  depositRefund?: number = 0;

  @IsOptional()
  @IsString()
  terminationNote?: string;
}

export class QueryContractsDto {
  @IsOptional()
  @IsEnum(ContractStatus)
  status?: ContractStatus;

  @IsOptional()
  @IsInt()
  @Min(1)
  room_id?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  tenant_id?: number;

  @IsOptional()
  @Transform(
    ({ value }: { value: unknown }) => value === 'true' || value === true,
  )
  @IsBoolean()
  expiring?: boolean;

  @IsOptional()
  @IsString()
  keyword?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;
}

export class ActivateContractDto {
  @IsInt()
  @Min(0)
  electricReading: number;
}
