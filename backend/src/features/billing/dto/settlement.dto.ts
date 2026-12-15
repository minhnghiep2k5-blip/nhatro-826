import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsString,
  IsUUID,
  IsDateString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  IsOptional,
} from 'class-validator';
export class FinancialActionDto {
  @IsUUID() idempotencyKey: string;
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  note: string;
}
export class DepositReceiptDto extends FinancialActionDto {
  @IsInt() @Min(1) @Max(999999999999) amount: number;
  @IsIn(['cash', 'bank_transfer']) method: 'cash' | 'bank_transfer';
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  reference: string;
}
export class DepositApplicationDto extends FinancialActionDto {
  @IsInt() @Min(1) invoiceId: number;
  @IsInt() @Min(1) @Max(999999999999) amount: number;
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  reference: string;
}
export class CheckoutDto extends FinancialActionDto {
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  checkoutDate: string;
  @IsInt() @Min(0) @Max(2147483647) electricReading: number;
}
export class ConfirmSettlementDto extends FinancialActionDto {
  @Matches(/^[a-f0-9]{64}$/) expectedVersion: string;
  @IsOptional() @IsString() @MaxLength(100) refundReference?: string;
}

export class DepositTransferDto extends FinancialActionDto {
  @IsInt() @Min(1) targetContractId: number;
  @IsInt() @Min(1) @Max(999999999999) amount: number;
  @Matches(/^[a-f0-9]{64}$/) expectedVersion: string;
}
