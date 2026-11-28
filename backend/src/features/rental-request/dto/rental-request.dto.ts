import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { RentalRequestStatus } from '../../../shared/enums';

export class CreateRentalRequestDto {
  @IsInt()
  @Min(1)
  roomId: number;

  @IsString()
  @IsNotEmpty({ message: 'Họ tên không được để trống' })
  @MaxLength(100)
  fullName: string;

  @Matches(/^(0|\+84)\d{9}$/, { message: 'Số điện thoại không hợp lệ' })
  phone: string;

  @IsDateString({}, { message: 'Ngày dự kiến vào ở không hợp lệ' })
  expectedMoveInDate: string;

  @IsInt()
  @Min(1, { message: 'Số người ở tối thiểu là 1' })
  occupants: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(60)
  leaseMonths?: number;

  @IsOptional()
  @IsDateString()
  preferredViewingAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}

export class QueryRentalRequestsDto {
  @IsOptional()
  @IsEnum(RentalRequestStatus)
  status?: RentalRequestStatus;

  @IsOptional()
  @IsInt()
  @Min(1)
  room_id?: number;

  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;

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

export class ScheduleRentalRequestDto {
  @IsDateString({}, { message: 'Thời gian hẹn xem phòng không hợp lệ' })
  scheduledViewingAt: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  adminNote?: string;
}

export class ApproveRentalRequestDto {
  @IsOptional()
  @IsBoolean()
  markRoomReserved?: boolean = false;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  adminNote?: string;
}

export class RejectRentalRequestDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lý do từ chối' })
  @MaxLength(255)
  rejectReason: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  adminNote?: string;
}
