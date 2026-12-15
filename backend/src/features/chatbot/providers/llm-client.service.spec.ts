import { ConfigService } from '@nestjs/config';
import { LlmClientService } from './llm-client.service';
describe('Gemini endpoint selection', () => {
  afterEach(() => jest.restoreAllMocks());
  it('uses AI Studio endpoint for authorization keys when configured', async () => {
    const mock = jest.spyOn(global, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: 'OK' }] } }],
        }),
      ),
    );
    const client = new LlmClientService(
      new ConfigService({
        llm: {
          provider: 'gemini',
          apiKey: 'AQ.synthetic',
          geminiBackend: 'developer',
          model: 'gemini-2.5-flash',
          timeoutMs: 1000,
        },
      }),
    );
    await client.chat({
      systemPrompt: 'Test',
      messages: [{ role: 'user', content: 'Test' }],
      tools: [],
    });
    expect(mock).toHaveBeenCalledWith(
      expect.stringContaining('https://generativelanguage.googleapis.com/'),
      expect.objectContaining({
        headers: expect.objectContaining({
          'x-goog-api-key': 'AQ.synthetic',
        }) as unknown,
      }),
    );
    expect(mock.mock.calls[0][0]).not.toContain('AQ.synthetic');
  });
});
