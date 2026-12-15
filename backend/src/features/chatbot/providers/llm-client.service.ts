import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { AppException } from '../../../shared/exceptions/app.exception';
import {
  LlmChatResponse,
  LlmMessage,
  LlmProvider,
  LlmToolCall,
  LlmToolDeclaration,
} from './llm-provider.interface';

@Injectable()
export class LlmClientService implements LlmProvider {
  private readonly logger = new Logger(LlmClientService.name);

  constructor(private readonly config: ConfigService) {}

  isConfigured(): boolean {
    const apiKey = this.config.get<string>('llm.apiKey', '').trim();
    return Boolean(apiKey && apiKey !== 'your-llm-api-key');
  }

  async chat(params: {
    systemPrompt: string;
    messages: LlmMessage[];
    tools: LlmToolDeclaration[];
  }): Promise<LlmChatResponse> {
    const provider = this.config.get<'gemini' | 'openai'>(
      'llm.provider',
      'gemini',
    );
    const apiKey = this.config.get<string>('llm.apiKey', '');
    const model = this.config.get<string>('llm.model', 'gemini-2.5-flash');
    const timeoutMs = this.config.get<number>('llm.timeoutMs', 15000);

    try {
      if (provider === 'openai') {
        return await this.callOpenAi(apiKey, model, timeoutMs, params);
      }
      return await this.callGemini(apiKey, model, timeoutMs, params);
    } catch (err) {
      if (err instanceof AppException) throw err;
      this.logger.error(`LLM provider (${provider}) call failed`);
      throw new AppException(
        ERROR_CODES.CHAT_004,
        HttpStatus.SERVICE_UNAVAILABLE,
        'Trợ lý AI hiện đang bận, vui lòng thử lại sau hoặc liên hệ trực tiếp chủ trọ 826.',
      );
    }
  }

  private async callGemini(
    apiKey: string,
    model: string,
    timeoutMs: number,
    params: {
      systemPrompt: string;
      messages: LlmMessage[];
      tools: LlmToolDeclaration[];
    },
  ): Promise<LlmChatResponse> {
    const isVertexExpressKey =
      this.config.get<string>('llm.geminiBackend', 'developer') ===
      'vertex-express';
    const url = isVertexExpressKey
      ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(model)}:generateContent`
      : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    const contents = params.messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts:
        m.role === 'tool'
          ? [
              {
                text: `[Tool Result: ${m.toolName ?? 'tool'}]\n${m.content}`,
              },
            ]
          : [{ text: m.content }],
    }));

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      redirect: 'error',
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: params.systemPrompt }] },
        contents,
        tools: [
          {
            functionDeclarations: params.tools.map((t) => ({
              name: t.name,
              description: t.description,
              parameters: t.parameters,
            })),
          },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`Gemini HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{
            text?: string;
            functionCall?: { name: string; args?: Record<string, unknown> };
          }>;
        };
      }>;
      usageMetadata?: {
        promptTokenCount?: number;
        candidatesTokenCount?: number;
      };
    };

    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const text = parts
      .map((p) => p.text ?? '')
      .join('')
      .trim();
    const toolCalls: LlmToolCall[] = parts
      .filter((p) => Boolean(p.functionCall))
      .map((p, idx) => ({
        id: `gemini-call-${idx}`,
        name: p.functionCall!.name,
        args: p.functionCall!.args ?? {},
      }));

    return {
      text,
      toolCalls,
      promptTokens: data.usageMetadata?.promptTokenCount,
      completionTokens: data.usageMetadata?.candidatesTokenCount,
    };
  }

  private async callOpenAi(
    apiKey: string,
    model: string,
    timeoutMs: number,
    params: {
      systemPrompt: string;
      messages: LlmMessage[];
      tools: LlmToolDeclaration[];
    },
  ): Promise<LlmChatResponse> {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: params.systemPrompt },
          ...params.messages.map((m) => ({
            role: m.role === 'tool' ? 'user' : m.role,
            content:
              m.role === 'tool'
                ? `[Tool Result: ${m.toolName ?? 'tool'}]\n${m.content}`
                : m.content,
          })),
        ],
        tools: params.tools.map((t) => ({
          type: 'function',
          function: {
            name: t.name,
            description: t.description,
            parameters: t.parameters,
          },
        })),
      }),
    });

    if (!res.ok) {
      throw new Error(`OpenAI HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{
        message?: {
          content?: string | null;
          tool_calls?: Array<{
            id: string;
            function: { name: string; arguments: string };
          }>;
        };
      }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };

    const msg = data.choices?.[0]?.message;
    const toolCalls: LlmToolCall[] = (msg?.tool_calls ?? []).map((tc) => ({
      id: tc.id,
      name: tc.function.name,
      args: JSON.parse(tc.function.arguments || '{}') as Record<
        string,
        unknown
      >,
    }));

    return {
      text: (msg?.content ?? '').trim(),
      toolCalls,
      promptTokens: data.usage?.prompt_tokens,
      completionTokens: data.usage?.completion_tokens,
    };
  }
}
