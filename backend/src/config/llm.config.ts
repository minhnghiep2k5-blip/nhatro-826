import { registerAs } from '@nestjs/config';

export const llmConfig = registerAs('llm', () => ({
  provider: (process.env.LLM_PROVIDER ?? 'gemini') as 'gemini' | 'openai',
  apiKey: process.env.LLM_API_KEY ?? '',
  model: process.env.LLM_MODEL ?? 'gemini-2.5-flash',
  timeoutMs: parseInt(process.env.LLM_TIMEOUT_MS ?? '15000', 10),
}));
