import { Transform } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { RoomStatus } from '../../../shared/enums';

export class QueryRoomDto {
  @IsOptional()
  @IsString()
  keyword?: string;

  @IsOptional()
  @IsIn(['available', 'reserved', 'occupied', 'maintenance', 'all'])
  status?: RoomStatus | 'all';

  @IsOptional()
  @IsNumber()
  @Min(0)
  min_price?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  max_price?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  min_area?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  max_area?: number;

  @IsOptional()
  @IsInt()
  floor?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  occupants?: number;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => {
    if (Array.isArray(value)) {
      return value.map(Number).filter((n) => !Number.isNaN(n) && n > 0);
    }
    if (typeof value === 'string' && value.trim()) {
      return value
        .split(',')
        .map((v) => Number(v.trim()))
        .filter((n) => !Number.isNaN(n) && n > 0);
    }
    return undefined;
  })
  @IsArray()
  @IsInt({ each: true })
  amenity_ids?: number[];

  @IsOptional()
  @IsIn(['price', 'area', 'created_at'])
  sort?: 'price' | 'area' | 'created_at' = 'created_at';

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc' = 'desc';

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 12;
}

export class CreateRoomDto {
  @IsString()
  @IsNotEmpty({ message: 'Mã phòng không được để trống' })
  @MaxLength(20)
  code: string;

  @IsString()
  @IsNotEmpty({ message: 'Tên phòng không được để trống' })
  @MaxLength(100)
  name: string;

  @IsInt()
  @Min(1)
  @Max(50)
  floor: number;

  @IsNumber()
  @Min(1)
  area: number;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  deposit?: number = 0;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  maxOccupants?: number = 2;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isVisible?: boolean = true;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  amenityIds?: number[];
}

export class UpdateRoomDto {
  @IsOptional()
  @IsString()
  @MaxLength(20)
  code?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  floor?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  area?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  deposit?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  maxOccupants?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  amenityIds?: number[];
}

export class UpdateRoomStatusDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;

  @IsEnum(RoomStatus)
  status: RoomStatus;
}

export class UpdateRoomVisibilityDto {
  @IsBoolean()
  isVisible: boolean;
}

export class ReplaceRoomAmenitiesDto {
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  amenityIds: number[];
}

export class ReorderRoomImagesDto {
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  imageIds: number[];
}

export class SetRoomThumbnailDto {
  @IsInt()
  @Min(1)
  imageId: number;
}
