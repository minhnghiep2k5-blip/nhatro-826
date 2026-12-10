import { API_BASE_URL } from "@/config/constants";

export interface SseCallbacks<TRoom = unknown> {
  onToken?: (text: string) => void;
  onRooms?: (rooms: TRoom[]) => void;
  onDone?: (payload: Record<string, unknown>) => void;
  onError?: (error: Error) => void;
}

export interface StreamSseOptions {
  path: string;
  body: Record<string, unknown>;
  accessToken?: string | null;
  signal?: AbortSignal;
}

export async function streamSse<TRoom = unknown>(
  options: StreamSseOptions,
  callbacks: SseCallbacks<TRoom>,
): Promise<void> {
  const { path, body, accessToken, signal } = options;
  const url = path.startsWith("http") ? path : `${API_BASE_URL}${path}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "text/event-stream",
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(url, {
    method: "POST",
    headers,
    credentials: "include",
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok || !response.body) {
    const text = await response.text().catch(() => "");
    throw new Error(
      text || `SSE request failed with status ${response.status}`,
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let currentEvent = "message";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (line.startsWith("event:")) {
          currentEvent = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
          const rawData = line.slice(5).trim();
          if (!rawData) continue;

          try {
            const parsed = JSON.parse(rawData) as Record<string, unknown>;
            if (currentEvent === "token") {
              callbacks.onToken?.(String(parsed.text ?? parsed.token ?? ""));
            } else if (currentEvent === "rooms") {
              const rooms = parsed.suggestedRooms ?? parsed.rooms ?? parsed;
              if (Array.isArray(rooms)) callbacks.onRooms?.(rooms as TRoom[]);
            } else if (currentEvent === "done") {
              callbacks.onDone?.(parsed);
            }
          } catch {
            if (currentEvent === "token") {
              callbacks.onToken?.(rawData);
            }
          }
        } else if (line === "") {
          currentEvent = "message";
        }
      }
    }
  } catch (err) {
    if ((err as Error).name === "AbortError") return;
    callbacks.onError?.(err as Error);
    throw err;
  } finally {
    reader.releaseLock();
  }
}
