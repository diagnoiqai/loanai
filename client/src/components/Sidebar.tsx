import { Plus, MessageSquare, Trash2, Menu, X, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useConversations, useCreateConversation, useDeleteConversation } from "@/hooks/use-chat";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

export function Sidebar({ mobileOpen, setMobileOpen }: { mobileOpen: boolean, setMobileOpen: (open: boolean) => void }) {
  const [location, setLocation] = useLocation();
  const { data: conversations, isLoading } = useConversations();
  const createMutation = useCreateConversation();
  const deleteMutation = useDeleteConversation();
  const { toast } = useToast();

  // Extract ID from current URL
  const currentId = location.startsWith('/chat/') 
    ? parseInt(location.split('/')[2]) 
    : null;

  const handleNewChat = () => {
    createMutation.mutate("New Loan Inquiry", {
      onSuccess: (newChat) => {
        setLocation(`/chat/${newChat.id}`);
        setMobileOpen(false);
      }
    });
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (confirm("Are you sure you want to delete this chat history?")) {
      deleteMutation.mutate(id, {
        onSuccess: () => {
          if (currentId === id) {
            setLocation("/");
          }
        }
      });
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 border-r border-slate-800">
      {/* Header */}
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center gap-3 mb-6 px-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
            <CreditCard className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-none">Loan Market</h1>
            <span className="text-xs text-slate-400 font-medium tracking-wide">AI Assistant</span>
          </div>
        </div>

        <Button 
          onClick={handleNewChat} 
          disabled={createMutation.isPending}
          className="w-full justify-start gap-2 bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/20 transition-all hover:translate-y-[-1px]"
        >
          <Plus className="w-4 h-4" />
          {createMutation.isPending ? "Creating..." : "New Loan Inquiry"}
        </Button>
      </div>

      {/* List */}
      <ScrollArea className="flex-1 px-3 py-4">
        <div className="space-y-1">
          <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">History</h3>
          
          {isLoading ? (
            <div className="space-y-2 px-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-10 bg-slate-800/50 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : conversations?.length === 0 ? (
            <div className="px-4 py-8 text-center text-slate-500 text-sm">
              <p>No chat history yet.</p>
              <p className="mt-1 text-xs">Start a new inquiry above.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {conversations?.map((chat) => (
                <div key={chat.id} className="group relative">
                  <Link href={`/chat/${chat.id}`}
                    className={cn(
                      "flex items-center gap-3 px-3 py-3 text-sm rounded-lg transition-all duration-200 border border-transparent",
                      currentId === chat.id 
                        ? "bg-slate-800 text-white border-slate-700 shadow-sm" 
                        : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                    )}
                    onClick={() => setMobileOpen(false)}
                  >
                    <MessageSquare className="w-4 h-4 shrink-0 opacity-70" />
                    <div className="flex-1 truncate text-left">
                      <span className="truncate block font-medium">
                        {chat.title || "New Chat"}
                      </span>
                      <span className="text-[10px] opacity-60 block mt-0.5 font-normal">
                        {format(new Date(chat.createdAt), 'MMM d, h:mm a')}
                      </span>
                    </div>
                  </Link>
                  
                  {/* Delete Button (visible on hover) */}
                  <button
                    onClick={(e) => handleDelete(e, chat.id)}
                    className={cn(
                      "absolute right-2 top-3 p-1.5 rounded-md text-slate-500 hover:bg-red-500/10 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100",
                      "focus:opacity-100 focus:outline-none"
                    )}
                    title="Delete chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-xl p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center text-xs font-bold text-white shadow-inner">
            JD
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium text-slate-200 truncate">John Doe</p>
            <p className="text-xs text-slate-500 truncate">Premium Member</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-[280px] h-screen shrink-0 sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Overlay & Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div 
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              className="fixed inset-y-0 left-0 w-[280px] z-50 md:hidden bg-slate-900 shadow-2xl"
            >
              <div className="absolute right-[-40px] top-4">
                <button onClick={() => setMobileOpen(false)} className="p-2 bg-slate-800 text-white rounded-r-md">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
