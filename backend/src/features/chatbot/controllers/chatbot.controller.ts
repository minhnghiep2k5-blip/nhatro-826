import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import { Public } from '../../../shared/decorators/public.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { Role } from '../../../shared/enums';
import { OptionalJwtAuthGuard } from '../../../shared/guards/optional-jwt-auth.guard';
import type { JwtUser } from '../../../shared/types';
import {
  CreateKnowledgeBaseDto,
  FlagChatMessageDto,
  QueryKnowledgeBaseDto,
  SendChatMessageDto,
  UpdateKnowledgeBaseDto,
} from '../dto/chatbot.dto';
import { ChatOrchestratorService } from '../services/chat-orchestrator.service';
import { KnowledgeBaseService } from '../services/knowledge-base.service';

@ApiTags('chatbot')
@Controller()
export class ChatbotController {
  constructor(
    private readonly chatService: ChatOrchestratorService,
    private readonly kbService: KnowledgeBaseService,
  ) {}

  @Public()
  @Get('chat/suggestions')
  @ApiOperation({ summary: 'Get quick chat question suggestions' })
  getSuggestions() {
    return this.chatService.getQuickSuggestions();
  }

  @Public()
  @UseGuards(OptionalJwtAuthGuard)
  @Post('chat/sessions')
  @ApiOperation({ summary: 'Create a new chat session' })
  createSession(@CurrentUser() user: JwtUser | null, @Req() req: Request) {
    return this.chatService.createSession(user, req.ip);
  }

  @Public()
  @UseGuards(OptionalJwtAuthGuard)
  @Get('chat/sessions/:sessionKey/messages')
  @ApiOperation({ summary: 'Get chat history for a session' })
  getMessages(
    @Param('sessionKey') sessionKey: string,
    @CurrentUser() user: JwtUser | null,
  ) {
    return this.chatService.getSessionMessages(sessionKey, user);
  }

  @Public()
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @Post('chat/messages')
  @ApiOperation({ summary: 'Send chat message (JSON response)' })
  sendMessage(
    @CurrentUser() user: JwtUser | null,
    @Body() dto: SendChatMessageDto,
    @Req() req: Request,
  ) {
    return this.chatService.sendMessage(user, dto, req.ip);
  }

  @Public()
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('chat/messages/stream')
  @ApiOperation({ summary: 'Send chat message (SSE stream response)' })
  streamMessage(
    @CurrentUser() user: JwtUser | null,
    @Body() dto: SendChatMessageDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    return this.chatService.streamMessage(user, dto, req.ip, res);
  }

  // Admin Knowledge Base
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/knowledge-base')
  getKnowledgeBase(@Query() query: QueryKnowledgeBaseDto) {
    return this.kbService.findAllAdmin(query);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/knowledge-base')
  createKnowledgeBase(
    @CurrentUser() admin: JwtUser,
    @Body() dto: CreateKnowledgeBaseDto,
  ) {
    return this.kbService.create(admin.id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch('admin/knowledge-base/:id')
  updateKnowledgeBase(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateKnowledgeBaseDto,
  ) {
    return this.kbService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Delete('admin/knowledge-base/:id')
  deleteKnowledgeBase(@Param('id', ParseIntPipe) id: number) {
    return this.kbService.softDelete(id);
  }

  // Admin Chat Logs & Stats
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/chat/sessions')
  getAdminSessions(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('has_flagged') hasFlagged?: string,
  ) {
    return this.chatService.findAdminSessions(
      Number(page) || 1,
      Number(limit) || 15,
      hasFlagged === 'true',
    );
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/chat/sessions/:id')
  getAdminSessionDetail(@Param('id', ParseIntPipe) id: number) {
    return this.chatService.findAdminSessionDetail(id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch('admin/chat/messages/:id/flag')
  flagMessage(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: FlagChatMessageDto,
  ) {
    return this.chatService.flagMessage(id, dto.isFlagged);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/chat/stats')
  getChatStats() {
    return this.chatService.getStats();
  }
}
