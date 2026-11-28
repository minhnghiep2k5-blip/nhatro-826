export interface LlmToolDeclaration {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface LlmToolCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
}

export interface LlmMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  toolCallId?: string;
  toolName?: string;
}

export interface LlmChatResponse {
  text: string;
  toolCalls: LlmToolCall[];
  promptTokens?: number;
  completionTokens?: number;
}

export interface LlmProvider {
  chat(params: {
    systemPrompt: string;
    messages: LlmMessage[];
    tools: LlmToolDeclaration[];
  }): Promise<LlmChatResponse>;
}
