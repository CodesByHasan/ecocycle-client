"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Loader2, Send, Sparkles, User } from "lucide-react";
import { ApiError, apiErrorMessage, apiRequest, publicApiRequest } from "@/lib/api";
import { cn } from "@/lib/utils";
import { ChatMarkdown } from "./ChatMarkdown";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
}

const MAX_LENGTH = 1000;

const SUGGESTIONS = [
  "Which waste types do you accept?",
  "How do I request a pickup?",
  "How is plastic recycled?",
  "Give me tips to reduce waste",
];

export function ChatAssistant({ publicMode = false }: { publicMode?: boolean }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, pending]);

  const send = async (raw: string) => {
    const content = raw.trim();
    if (!content || pending) return;

    // Errors are shown but never sent back to the model as conversation history.
    const history = messages
      .filter((m) => !m.isError)
      .slice(-10)
      .map(({ role, content: text }) => ({ role, content: text.trim().slice(0, MAX_LENGTH) }))
      .filter((turn) => turn.content.length > 0);

    setMessages((current) => [...current, { id: nextId.current++, role: "user", content }]);
    setInput("");
    setPending(true);

    try {
      const payload = { message: content, history };
      const data = publicMode
        ? await publicApiRequest<{ reply: string }>("/chat/public", {
            method: "POST",
            body: JSON.stringify(payload),
          })
        : await apiRequest<{ reply: string }>("/chat", {
            method: "POST",
            body: JSON.stringify(payload),
          });
      setMessages((current) => [
        ...current,
        { id: nextId.current++, role: "assistant", content: data.reply },
      ]);
    } catch (error) {
      const text =
        error instanceof ApiError && error.status === 429
          ? "You are sending messages too quickly. Please wait a moment and try again."
          : apiErrorMessage(error);
      setMessages((current) => [
        ...current,
        { id: nextId.current++, role: "assistant", content: text, isError: true },
      ]);
    } finally {
      setPending(false);
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void send(input);
  };

  return (
    <div className="flex h-[calc(100vh-14rem)] min-h-[26rem] flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5" aria-live="polite">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
              <Sparkles className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-3 text-base font-semibold text-slate-900">EcoCycle Assistant</h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Ask about waste categories, recycling, or how to request a pickup. I cannot see your requests or payments.
            </p>
            <div className="mt-4 flex max-w-lg flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void send(suggestion)}
                  className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {messages.map((message) => {
          const isUser = message.role === "user";
          return (
            <div key={message.id} className={cn("flex gap-3", isUser && "flex-row-reverse")}>
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full",
                  isUser ? "bg-slate-200 text-slate-700" : "bg-emerald-600 text-white"
                )}
                aria-hidden="true"
              >
                {isUser ? <User className="size-4" /> : <Sparkles className="size-4" />}
              </span>
              <div
                role={message.isError ? "alert" : undefined}
                className={cn(
                  "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-6",
                  isUser
                    ? "bg-emerald-600 whitespace-pre-wrap text-white"
                    : message.isError
                      ? "border border-rose-200 bg-rose-50 text-rose-800"
                      : "bg-slate-100 text-slate-800"
                )}
              >
                {isUser || message.isError ? message.content : <ChatMarkdown content={message.content} />}
              </div>
            </div>
          );
        })}

        {pending ? (
          <div className="flex gap-3">
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"
              aria-hidden="true"
            >
              <Sparkles className="size-4" />
            </span>
            <span role="status" className="flex items-center gap-1.5 rounded-2xl bg-slate-100 px-4 py-3.5">
              <span className="sr-only">The assistant is typing</span>
              {[0, 1, 2].map((index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  style={{ animationDelay: `${index * 150}ms` }}
                  className="size-1.5 animate-bounce rounded-full bg-slate-400"
                />
              ))}
            </span>
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      <form onSubmit={onSubmit} className="flex gap-2 border-t border-slate-100 p-3">
        <label htmlFor="chat-message" className="sr-only">
          Message
        </label>
        <input
          id="chat-message"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          maxLength={MAX_LENGTH}
          placeholder="Ask about waste, recycling or pickups..."
          autoComplete="off"
          disabled={pending}
          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!input.trim() || pending}
          aria-label="Send message"
          className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="size-4" aria-hidden="true" />
          )}
        </button>
      </form>
    </div>
  );
}
