import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { AppException } from '../../../shared/exceptions/app.exception';
import { buildPaginatedResult } from '../../../shared/utils/pagination.util';
import {
  CreateKnowledgeBaseDto,
  QueryKnowledgeBaseDto,
  UpdateKnowledgeBaseDto,
} from '../dto/chatbot.dto';
import { KnowledgeBaseEntity } from '../entities/knowledge-base.entity';

@Injectable()
export class KnowledgeBaseService {
  constructor(
    @InjectRepository(KnowledgeBaseEntity)
    private readonly kbRepo: Repository<KnowledgeBaseEntity>,
  ) {}

  async searchTop(query: string, limit = 3) {
    const clean = query.trim();
    if (!clean) return [];

    try {
      const fulltext = await this.kbRepo
        .createQueryBuilder('kb')
        .where('kb.isActive = TRUE')
        .andWhere(
          'MATCH(kb.title, kb.content, kb.keywords) AGAINST(:q IN NATURAL LANGUAGE MODE)',
          { q: clean },
        )
        .take(limit)
        .getMany();
      if (fulltext.length > 0) return fulltext;
    } catch {
      // Fallback to LIKE search if FULLTEXT is unavailable
    }

    const kw = `%${clean.slice(0, 60)}%`;
    return this.kbRepo
      .createQueryBuilder('kb')
      .where('kb.isActive = TRUE')
      .andWhere(
        '(kb.title LIKE :kw OR kb.content LIKE :kw OR kb.keywords LIKE :kw)',
        { kw },
      )
      .take(limit)
      .getMany();
  }

  async findAllAdmin(query: QueryKnowledgeBaseDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const qb = this.kbRepo
      .createQueryBuilder('kb')
      .orderBy('kb.updatedAt', 'DESC');

    if (query.category) {
      qb.andWhere('kb.category = :cat', { cat: query.category });
    }
    if (query.is_active !== undefined) {
      qb.andWhere('kb.isActive = :active', { active: query.is_active });
    }
    if (query.keyword?.trim()) {
      const kw = `%${query.keyword.trim()}%`;
      qb.andWhere(
        '(kb.title LIKE :kw OR kb.content LIKE :kw OR kb.keywords LIKE :kw)',
        { kw },
      );
    }

    qb.skip((page - 1) * limit).take(limit);
    const [items, total] = await qb.getManyAndCount();
    return buildPaginatedResult(
      items.map((k) => ({
        id: Number(k.id),
        category: k.category,
        title: k.title,
        content: k.content,
        keywords: k.keywords,
        isActive: k.isActive,
        updatedAt: k.updatedAt,
      })),
      page,
      limit,
      total,
    );
  }

  async create(adminId: number, dto: CreateKnowledgeBaseDto) {
    const entity = this.kbRepo.create({
      category: dto.category,
      title: dto.title.trim(),
      content: dto.content.trim(),
      keywords: dto.keywords?.trim() ?? null,
      isActive: true,
      createdBy: adminId,
    });
    const saved = await this.kbRepo.save(entity);
    return {
      id: Number(saved.id),
      category: saved.category,
      title: saved.title,
      content: saved.content,
      keywords: saved.keywords,
      isActive: saved.isActive,
    };
  }

  async update(id: number, dto: UpdateKnowledgeBaseDto) {
    const kb = await this.kbRepo.findOne({ where: { id } });
    if (!kb) {
      throw new AppException(
        ERROR_CODES.KB_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy mục kiến thức',
      );
    }
    if (dto.category !== undefined) kb.category = dto.category;
    if (dto.title !== undefined) kb.title = dto.title.trim();
    if (dto.content !== undefined) kb.content = dto.content.trim();
    if (dto.keywords !== undefined) kb.keywords = dto.keywords.trim();
    if (dto.isActive !== undefined) kb.isActive = dto.isActive;
    const saved = await this.kbRepo.save(kb);
    return {
      id: Number(saved.id),
      category: saved.category,
      title: saved.title,
      content: saved.content,
      keywords: saved.keywords,
      isActive: saved.isActive,
    };
  }

  async softDelete(id: number) {
    const kb = await this.kbRepo.findOne({ where: { id } });
    if (!kb) {
      throw new AppException(
        ERROR_CODES.KB_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy mục kiến thức',
      );
    }
    kb.isActive = false;
    await this.kbRepo.save(kb);
    return { id: Number(kb.id), isActive: false };
  }
}
