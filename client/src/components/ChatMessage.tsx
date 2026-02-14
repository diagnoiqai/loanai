import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import { User, Bot, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
}

export function ChatMessage({ role, content, isStreaming }: ChatMessageProps) {
  const isUser = role === "user";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "flex w-full gap-4 p-6 md:p-8 hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors border-b border-transparent hover:border-border/40",
        isUser ? "bg-white dark:bg-slate-950" : "bg-slate-50/50 dark:bg-slate-900/30"
      )}
    >
      <div className="max-w-4xl mx-auto flex w-full gap-4 md:gap-6">
        {/* Avatar */}
        <div className="shrink-0 flex flex-col items-center">
          <div className={cn(
            "w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center shadow-sm",
            isUser 
              ? "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300" 
              : "bg-gradient-to-br from-primary to-blue-600 text-white shadow-primary/20"
          )}>
            {isUser ? <User className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-bold text-foreground">
              {isUser ? "You" : "Loan Assistant"}
            </span>
            {!isUser && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium uppercase tracking-wide">
                AI
              </span>
            )}
          </div>
          
          <div className={cn(
            "prose prose-slate dark:prose-invert max-w-none text-base leading-7",
            isUser ? "text-slate-700 dark:text-slate-200" : "text-slate-800 dark:text-slate-100"
          )}>
            {content ? (
              <ReactMarkdown>{content}</ReactMarkdown>
            ) : isStreaming ? (
              <span className="flex gap-1 items-center h-6">
                <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce"></span>
              </span>
            ) : null}
            
            {/* Blinking cursor for streaming */}
            {isStreaming && content && (
              <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-primary animate-pulse" />
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
