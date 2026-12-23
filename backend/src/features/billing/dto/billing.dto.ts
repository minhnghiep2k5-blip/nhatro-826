import { Type, Transform } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  InvoiceItemType,
  InvoiceStatus,
  PaymentMethod,
  ServiceUnitType,
  UtilityPricingMethod,
  UtilityType,
} from '../../../shared/enums';

export class CreateUtilityPriceDto {
  @IsEnum(UtilityType)
  type: UtilityType;

  @IsEnum(UtilityPricingMethod)
  pricingMethod: UtilityPricingMethod;

  @IsNumber()
  @Min(0)
  unitPrice: number;

  @IsDateString()
  effectiveFrom: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  note?: string;
}

export class CreateServiceDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsEnum(ServiceUnitType)
  unitType: ServiceUnitType;

  @IsNumber()
  @Min(0)
  unitPrice: number;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}

export class UpdateServiceDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsEnum(ServiceUnitType)
  unitType?: ServiceUnitType;

  @IsOptional()
  @IsNumber()
  @Min(0)
  unitPrice?: number;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}

export class MeterReadingRowDto {
  @IsInt()
  @Min(1)
  roomId: number;

  @IsInt()
  @Min(0)
  electricOld: number;

  @IsInt()
  @Min(0)
  electricNew: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  waterOld?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  waterNew?: number;
}

export class BulkMeterReadingsDto {
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'Kỳ hóa đơn phải có dạng YYYY-MM',
  })
  period: string;

  @IsDateString()
  readingDate: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => MeterReadingRowDto)
  readings: MeterReadingRowDto[];
}

export class GenerateInvoicesDto {
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'Kỳ hóa đơn phải có dạng YYYY-MM',
  })
  period: string;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  contractIds?: number[];
}

export class DraftInvoiceItemInputDto {
  @IsEnum(InvoiceItemType)
  itemType: InvoiceItemType;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  description: string;

  @IsNumber()
  @Min(0)
  quantity: number = 1;

  @IsNumber()
  @Min(0)
  unitPrice: number;
}

export class UpdateDraftInvoiceDto {
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsString()
  note?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DraftInvoiceItemInputDto)
  extraItems?: DraftInvoiceItemInputDto[];
}

export class CancelInvoiceDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lý do hủy hóa đơn' })
  @MaxLength(255)
  cancelReason: string;
}

export class IssueBulkInvoicesDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  invoiceIds: number[];
}

export class QueryInvoicesDto {
  @IsOptional()
  @IsString()
  period?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  room_id?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  contract_id?: number;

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

export class RecordPaymentDto {
  @IsOptional()
  @IsUUID()
  idempotencyKey?: string;

  @IsInt({ message: 'Số tiền thanh toán phải là số nguyên đồng' })
  @Min(1, { message: 'Số tiền thanh toán phải lớn hơn 0' })
  @Max(999999999999, { message: 'Số tiền thanh toán vượt giới hạn lưu trữ' })
  amount: number;

  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @IsOptional()
  @IsDateString()
  paidAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  referenceCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  note?: string;
}

export type InvoiceStatusFilter = InvoiceStatus;

export class RoomMonthDto {
  @IsInt() @Min(1) roomId: number;
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/) period: string;
}
export class FinalizeRoomMonthDto extends RoomMonthDto {
  @Matches(/^[a-f0-9]{64}$/) expectedVersion: string;
}
export class RecordMeterBoundaryDto {
  @IsInt() @Min(1) contractId: number;
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  boundaryDate: string;
  @IsInt() @Min(0) @Max(2147483647) readingValue: number;
}

export class CorrectHandoverDto extends FinalizeRoomMonthDto {
  @IsInt() @Min(1) outgoingContractId: number;
  @IsInt() @Min(0) @Max(2147483647) readingValue: number;
  @IsUUID() idempotencyKey: string;
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  note: string;
}
