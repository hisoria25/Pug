import React, { createContext, useCallback, useContext, useRef, useState } from 'react';

interface ToastState {
  id: number;
  message: string;
  tone: 'error' | 'info';
}

interface ToastApi {
  show: (message: string, tone?: 'error' | 'info') => void;
}

const Ctx = createContext<ToastApi | undefined>(undefined);
const ToastQueueCtx = createContext<ToastState[]>([]);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<ToastState[]>([]);
  const nextId = useRef(0);

  const show = useCallback((message: string, tone: 'error' | 'info' = 'error') => {
    const id = nextId.current++;
    setQueue((q) => [...q, { id, message, tone }]);
    setTimeout(() => setQueue((q) => q.filter((t) => t.id !== id)), 4500);
  }, []);

  return (
    <Ctx.Provider value={{ show }}>
      <ToastQueueCtx.Provider value={queue}>{children}</ToastQueueCtx.Provider>
    </Ctx.Provider>
  );
}

export function useToast() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useToast must be used inside <ToastProvider>');
  return v;
}

export function useToastQueue() {
  return useContext(ToastQueueCtx);
}

/** Pulls a readable message out of a Supabase/JS error for toast display. */
export function errorMessage(e: unknown): string {
  if (e && typeof e === 'object' && 'message' in e) return String((e as { message: unknown }).message);
  return String(e);
}
