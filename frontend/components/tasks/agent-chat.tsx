"use client";

/**
 * components/tasks/agent-chat.tsx
 *
 * The "AI Agent Chat" panel on the live task page. Renders the conversation as
 * bubbles: the user's goal (right), and the agent's streamed progress replies
 * (left). An input box lets the user nudge the agent — messages are appended
 * locally and acknowledged (the demo agent is one-directional; a real backend
 * would forward these over the socket).
 */

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, User as UserIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface ChatMessage {
  id: string;
  role: "user" | "agent";
  content: string;
  timestamp: string;
}

export interface AgentChatProps {
  /** The user's original goal — pinned as the first bubble. */
  goal: string;
  /** Agent progress messages derived from the live reasoning feed. */
  agentMessages: ChatMessage[];
  /** Whether the agent is currently working (shows a typing indicator). */
  thinking?: boolean;
  className?: string;
}

export function AgentChat({
  goal,
  agentMessages,
  thinking = false,
  className,
}: AgentChatProps) {
  const [userMessages, setUserMessages] = React.useState<ChatMessage[]>([]);
  const [draft, setDraft] = React.useState("");
  const scrollRef = React.useRef<HTMLDivElement>(null);

  // Merge the pinned goal + agent stream + local user messages into a timeline.
  const timeline = React.useMemo<ChatMessage[]>(() => {
    const goalMsg: ChatMessage = {
      id: "goal",
      role: "user",
      content: goal,
      timestamp: "",
    };
    const merged = [goalMsg, ...agentMessages, ...userMessages];
    return merged;
  }, [goal, agentMessages, userMessages]);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [timeline.length, thinking]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const now = new Date().toISOString();
    setUserMessages((prev) => [
      ...prev,
      { id: `u-${prev.length}-${Date.now()}`, role: "user", content: text, timestamp: now },
      {
        id: `a-${prev.length}-${Date.now()}`,
        role: "agent",
        content:
          "Noted — I'll factor that into the current run. Continuing with the active steps.",
        timestamp: now,
      },
    ]);
    setDraft("");
  };

  return (
    <div className={cn("flex h-full min-h-0 flex-col", className)}>
      <div
        ref={scrollRef}
        className="scrollbar-thin min-h-0 flex-1 space-y-3 overflow-y-auto pr-1"
      >
        <AnimatePresence initial={false}>
          {timeline.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={cn(
                "flex items-end gap-2",
                msg.role === "user" ? "flex-row-reverse" : "flex-row"
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white",
                  msg.role === "user"
                    ? "bg-gradient-to-br from-blue-500 to-cyan-500"
                    : "gradient-primary"
                )}
              >
                {msg.role === "user" ? (
                  <UserIcon className="h-3.5 w-3.5" />
                ) : (
                  <Bot className="h-3.5 w-3.5" />
                )}
              </span>
              <div
                className={cn(
                  "max-w-[80%] rounded-2xl px-3 py-2 text-xs leading-relaxed",
                  msg.role === "user"
                    ? "rounded-br-sm bg-blue-500/15 text-blue-50"
                    : "rounded-bl-sm border border-white/[0.06] bg-white/[0.04] text-foreground/90"
                )}
              >
                {msg.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {thinking ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-end gap-2"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full gradient-primary text-white">
              <Bot className="h-3.5 w-3.5" />
            </span>
            <div className="rounded-2xl rounded-bl-sm border border-white/[0.06] bg-white/[0.04] px-3 py-2.5">
              <span className="flex items-center gap-1">
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-300"
                    style={{ animationDelay: `${d * 0.15}s` }}
                  />
                ))}
              </span>
            </div>
          </motion.div>
        ) : null}
      </div>

      <form onSubmit={send} className="mt-3 flex items-center gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Message the agent…"
          className="h-10 flex-1 rounded-xl border border-input bg-secondary/40 px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button type="submit" size="icon" variant="gradient" disabled={!draft.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}

export default AgentChat;
