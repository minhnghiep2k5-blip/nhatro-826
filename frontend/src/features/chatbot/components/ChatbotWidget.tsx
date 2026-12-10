import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bot, MessageCircle, Send, Square, X } from "lucide-react";
import { MAX_CHAT_MESSAGE_LENGTH } from "@/config/constants";
import { useAuthStore } from "@/features/auth";
import { RoomCard, type RoomSummary } from "@/features/room";
import { streamSse } from "@/shared/lib/sse";
import { chatbotService } from "../services/chatbot.service";
import { useChatStore } from "../stores/chat.store";

interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestedRooms?: RoomSummary[];
}

export const ChatbotWidget = () => {
  const {
    isOpen,
    toggleOpen,
    setOpen,
    sessionKey,
    setSessionKey,
    pendingPrompt,
    clearPendingPrompt,
  } = useChatStore();
  const accessToken = useAuthStore((s) => s.accessToken);

  const [messages, setMessages] = useState<UiMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Xin chào! Mình là trợ lý AI của Nhà trọ 826. Bạn cần tìm phòng trống, hỏi giá điện nước hay nội quy nhà trọ?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => {
    if (!isOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onEscape);
    const previous = document.activeElement;
    inputRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onEscape);
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [isOpen, setOpen]);

  const { data: suggestions = [] } = useQuery({
    queryKey: ["chat-suggestions"],
    queryFn: async () => (await chatbotService.getSuggestions()).data.data,
    staleTime: 10 * 60_000,
    enabled: isOpen,
  });

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const sendText = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || isStreaming || abortRef.current) return;

      const userMsgId = `u-${Date.now()}`;
      const botMsgId = `a-${Date.now() + 1}`;
      setMessages((prev) => [
        ...prev,
        { id: userMsgId, role: "user", content: text },
        { id: botMsgId, role: "assistant", content: "" },
      ]);
      setInput("");
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await streamSse<RoomSummary>(
          {
            path: "/chat/messages/stream",
            body: { sessionKey: sessionKey ?? undefined, message: text },
            accessToken,
            signal: controller.signal,
          },
          {
            onToken: (chunk) => {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === botMsgId ? { ...m, content: m.content + chunk } : m,
                ),
              );
            },
            onRooms: (rooms) => {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === botMsgId ? { ...m, suggestedRooms: rooms } : m,
                ),
              );
            },
            onDone: (payload) => {
              if (typeof payload.sessionKey === "string") {
                setSessionKey(payload.sessionKey);
              }
            },
          },
        );
      } catch {
        if (controller.signal.aborted) return;
        // Fallback to REST JSON endpoint
        try {
          const res = await chatbotService.sendMessage({
            sessionKey: sessionKey ?? undefined,
            message: text,
          });
          const data = res.data.data;
          setSessionKey(data.sessionKey);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === botMsgId
                ? {
                    ...m,
                    content: data.reply,
                    suggestedRooms: data.suggestedRooms,
                  }
                : m,
            ),
          );
        } catch {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === botMsgId
                ? {
                    ...m,
                    content:
                      "Trợ lý hiện chưa kết nối được. Bạn có thể thử lại hoặc xem thông tin liên hệ chủ trọ ở cuối trang.",
                  }
                : m,
            ),
          );
        }
      } finally {
        abortRef.current = null;
        setIsStreaming(false);
      }
    },
    [accessToken, isStreaming, sessionKey, setSessionKey],
  );

  useEffect(() => {
    if (isOpen && pendingPrompt && !isStreaming) {
      const prompt = pendingPrompt;
      clearPendingPrompt();
      void sendText(prompt);
    }
  }, [isOpen, pendingPrompt, isStreaming, clearPendingPrompt, sendText]);

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {!isOpen ? (
        <button
          type="button"
          onClick={toggleOpen}
          aria-label="Mở trợ lý AI Nhà trọ 826"
          className="flex h-14 items-center justify-center gap-2 rounded-full bg-blue-700 px-4 text-white shadow-lg transition hover:bg-blue-700 cursor-pointer"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="hidden text-sm font-medium sm:inline">
            Hỏi trợ lý 826
          </span>
        </button>
      ) : (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Trợ lý AI Nhà trọ 826"
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
            if (event.key !== "Tab") return;
            const elements = panelRef.current?.querySelectorAll<HTMLElement>(
              "button:not(:disabled), input:not(:disabled), a[href]",
            );
            if (!elements?.length) return;
            const first = elements[0];
            const last = elements[elements.length - 1];
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last.focus();
            }
            if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          }}
          className="fixed inset-0 z-50 flex h-dvh flex-col bg-white sm:static sm:h-[600px] sm:max-h-[calc(100dvh-2rem)] sm:w-[410px] sm:rounded-2xl sm:border sm:border-slate-200 sm:shadow-2xl"
        >
          <div className="flex items-center justify-between bg-blue-600 px-4 py-3 text-white sm:rounded-t-2xl">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              <div>
                <p className="text-sm font-semibold">Trợ lý AI Nhà trọ 826</p>
                <p className="text-[11px] text-blue-100">
                  Tìm phòng · Chi phí · Hỗ trợ thuê
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Đóng chat"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 hover:bg-blue-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            role="log"
            aria-label="Hội thoại với trợ lý"
            className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-slate-50 p-4"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2 text-sm ${
                    m.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {m.content ||
                    (isStreaming
                      ? "Đang tra cứu thông tin..."
                      : "Đã dừng trả lời.")}
                </div>

                {m.suggestedRooms && m.suggestedRooms.length > 0 && (
                  <div className="mt-2 grid w-full grid-cols-1 gap-2">
                    {m.suggestedRooms.map((room) => (
                      <RoomCard
                        key={room.id}
                        room={room}
                        compact
                        onSelect={() => setOpen(false)}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div ref={listEndRef} />
          </div>

          {suggestions.length > 0 && messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5 border-t border-slate-100 px-3 py-2">
              {suggestions.slice(0, 3).map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isStreaming}
                  onClick={() => void sendText(q)}
                  className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-100 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendText(input);
            }}
            className="flex items-center gap-2 border-t border-slate-200 p-3"
          >
            <input
              ref={inputRef}
              type="text"
              maxLength={MAX_CHAT_MESSAGE_LENGTH}
              aria-label="Câu hỏi cho trợ lý 826"
              placeholder="Hỏi về phòng trống, giá điện nước..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isStreaming}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
            {isStreaming ? (
              <button
                type="button"
                aria-label="Dừng"
                onClick={() => abortRef.current?.abort()}
                className="rounded-lg bg-red-600 p-2 text-white hover:bg-red-700 cursor-pointer"
              >
                <Square className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                aria-label="Gửi"
                disabled={!input.trim()}
                className="rounded-lg bg-blue-600 p-2 text-white hover:bg-blue-700 disabled:bg-blue-300 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
};
