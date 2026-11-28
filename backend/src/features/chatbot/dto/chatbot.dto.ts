import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { KnowledgeBaseCategory } from '../../../shared/enums';

export class SendChatMessageDto {
  @IsOptional()
  @IsString()
  @MaxLength(36)
  sessionKey?: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập nội dung câu hỏi' })
  @MaxLength(1000, { message: 'Tin nhắn tối đa 1000 ký tự' })
  message: string;
}

export class CreateKnowledgeBaseDto {
  @IsEnum(KnowledgeBaseCategory)
  category: KnowledgeBaseCategory;

  @IsString()
  @IsNotEmpty({ message: 'Tiêu đề không được để trống' })
  @MaxLength(255)
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Nội dung không được để trống' })
  content: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  keywords?: string;
}

export class UpdateKnowledgeBaseDto {
  @IsOptional()
  @IsEnum(KnowledgeBaseCategory)
  category?: KnowledgeBaseCategory;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  keywords?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class QueryKnowledgeBaseDto {
  @IsOptional()
  @IsEnum(KnowledgeBaseCategory)
  category?: KnowledgeBaseCategory;

  @IsOptional()
  @IsString()
  keyword?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

export class FlagChatMessageDto {
  @IsBoolean()
  isFlagged: boolean;
}
