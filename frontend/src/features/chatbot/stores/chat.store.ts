import { create } from 'zustand';

const SESSION_STORAGE_KEY = 'nhatro826_chat_session_key';

function loadSessionKey(): string | null {
  try {
    return localStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

interface ChatState {
  isOpen: boolean;
  sessionKey: string | null;
  pendingPrompt: string | null;
  setOpen: (open: boolean) => void;
  toggleOpen: () => void;
  setSessionKey: (key: string) => void;
  openWithPrompt: (prompt: string) => void;
  clearPendingPrompt: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  isOpen: false,
  sessionKey: loadSessionKey(),
  pendingPrompt: null,

  setOpen: (isOpen) => set({ isOpen }),
  toggleOpen: () => set((s) => ({ isOpen: !s.isOpen })),
  setSessionKey: (sessionKey) => {
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, sessionKey);
    } catch {
      // ignore storage errors
    }
    set({ sessionKey });
  },
  openWithPrompt: (pendingPrompt) => set({ isOpen: true, pendingPrompt }),
  clearPendingPrompt: () => set({ pendingPrompt: null }),
}));
