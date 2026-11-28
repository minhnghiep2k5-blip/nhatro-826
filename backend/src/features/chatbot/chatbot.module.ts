import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BillingModule } from '../billing/billing.module';
import { RoomModule } from '../room/room.module';
import { SystemModule } from '../system/system.module';
import { ChatbotController } from './controllers/chatbot.controller';
import { ChatMessageEntity } from './entities/chat-message.entity';
import { ChatSessionEntity } from './entities/chat-session.entity';
import { KnowledgeBaseEntity } from './entities/knowledge-base.entity';
import { LlmClientService } from './providers/llm-client.service';
import { ChatOrchestratorService } from './services/chat-orchestrator.service';
import { KnowledgeBaseService } from './services/knowledge-base.service';
import { ToolRegistryService } from './tools/tool-registry.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      KnowledgeBaseEntity,
      ChatSessionEntity,
      ChatMessageEntity,
    ]),
    RoomModule,
    BillingModule,
    SystemModule,
  ],
  controllers: [ChatbotController],
  providers: [
    LlmClientService,
    KnowledgeBaseService,
    ToolRegistryService,
    ChatOrchestratorService,
  ],
  exports: [ChatOrchestratorService, KnowledgeBaseService],
})
export class ChatbotModule {}
