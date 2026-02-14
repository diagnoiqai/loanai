import { useParams } from "wouter";
import { useState, useRef, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { ChatMessage } from "@/components/ChatMessage";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { useConversation, useChatStream, useCreateConversation } from "@/hooks/use-chat";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SendHorizontal, Menu, Square } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function ChatPage() {
  const { id } = useParams();
  const conversationId = id ? parseInt(id) : null;
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Queries & Mutations
  const { data: conversation, isLoading, isError } = useConversation(conversationId);
  const createMutation = useCreateConversation();
  const { sendMessage, isStreaming, streamedContent, stopStream } = useChatStream(conversationId || 0);
  const { toast } = useToast();

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [input]);

  // Scroll to bottom when messages change or streaming updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversation?.messages, streamedContent, isStreaming]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;
    
    const messageContent = input.trim();
    setInput("");
    
    // Reset height
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    if (!conversationId) {
      // If no ID, create conversation first then send
      try {
        const newChat = await createMutation.mutateAsync(messageContent.slice(0, 30) + "...");
        // URL update happens in mutation onSuccess via Sidebar logic or we handle it here
        // Ideally we redirect, but for now let's just create.
        // The Sidebar component handles navigation on creation.
        // Wait for redirect to happen...
        // Actually, better to just let the sidebar create new chats and this page handles existing ones.
        // But commonly home page is "new chat" area.
        return; 
      } catch (err) {
        return;
      }
    }

    sendMessage(messageContent);
  };

  const handleCreateAndSend = async (text: string) => {
    // If we are on home page (no ID), create chat first
    if (!conversationId) {
      createMutation.mutate(text.slice(0, 40), {
        onSuccess: (newChat) => {
          // Force a hard navigation or wait for wouter to update
          window.location.href = `/chat/${newChat.id}`; // Simple way to ensure state reset
          // In a real SPA we'd use setLocation but we need to pass the initial message
          // This is a simplification.
        }
      });
    } else {
      sendMessage(text);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative min-w-0">
        
        {/* Mobile Header */}
        <div className="md:hidden flex items-center p-4 border-b bg-background/80 backdrop-blur z-10">
          <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(true)}>
            <Menu className="w-5 h-5" />
          </Button>
          <span className="ml-3 font-semibold text-sm">
            {conversation?.title || "New Loan Inquiry"}
          </span>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto scroll-smooth" ref={scrollRef}>
          {!conversationId ? (
            <WelcomeScreen onExampleClick={handleCreateAndSend} />
          ) : isLoading ? (
            <div className="h-full flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : isError ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <p className="text-red-500 mb-4">Failed to load conversation.</p>
              <Button onClick={() => window.location.href = "/"}>Go Home</Button>
            </div>
          ) : (
            <div className="flex flex-col pb-4">
              {conversation?.messages.map((msg) => (
                <ChatMessage key={msg.id} role={msg.role as any} content={msg.content} />
              ))}
              
              {/* Streaming Message Placeholder */}
              {isStreaming && (
                <ChatMessage role="assistant" content={streamedContent} isStreaming={true} />
              )}
              
              <div className="h-4" /> {/* Spacer */}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-6 bg-gradient-to-t from-background via-background to-transparent pt-10">
          <div className="max-w-4xl mx-auto relative">
            <form onSubmit={handleSubmit} className="relative shadow-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all duration-300">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={conversationId ? "Ask about loans, rates, or calculations..." : "Select a topic above or type here to start..."}
                className="w-full min-h-[60px] max-h-[200px] p-4 pr-16 bg-transparent border-none focus-visible:ring-0 resize-none text-base scrollbar-hide"
                rows={1}
              />
              
              <div className="absolute right-2 bottom-2">
                {isStreaming ? (
                  <Button
                    type="button"
                    size="icon"
                    onClick={stopStream}
                    className="h-10 w-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white"
                  >
                    <Square className="w-4 h-4 fill-current" />
                  </Button>
                ) : (
                  <Button 
                    type="submit" 
                    size="icon"
                    disabled={!input.trim() || !conversationId}
                    className={cn(
                      "h-10 w-10 rounded-xl transition-all duration-200",
                      input.trim() 
                        ? "bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25" 
                        : "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                    )}
                  >
                    <SendHorizontal className="w-5 h-5" />
                  </Button>
                )}
              </div>
            </form>
            <p className="text-center text-xs text-slate-400 mt-3 font-medium">
              AI Loan Assistant can make mistakes. Verify important financial data.
            </p>
          </div>
        </div>

      </main>
    </div>
  );
}
