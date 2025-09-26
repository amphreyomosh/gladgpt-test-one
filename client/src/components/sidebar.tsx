import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Bot, Plus, Trash2, Settings, X, Menu, Search, MessageSquare, Library, Sparkles } from "lucide-react";
import AccountMenu from "@/components/account-menu";
import type { Conversation } from "@shared/schema";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentConversationId?: string;
}

export default function Sidebar({ isOpen, onClose, currentConversationId }: SidebarProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [location, setLocation] = useLocation();
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  // Fetch conversations
  const { data: conversations = [], isLoading } = useQuery<Conversation[]>({
    queryKey: ['/api/conversations'],
  });

  // Create new conversation
  const createConversationMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/conversations', {
        title: 'New Chat',
        aiMode: 'fast',
        isPrivate: false,
      });
      return response.json();
    },
    onSuccess: (conversation: Conversation) => {
      queryClient.invalidateQueries({ queryKey: ['/api/conversations'] });
      setLocation(`/chat/${conversation.id}`);
      onClose();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create new conversation",
        variant: "destructive",
      });
    },
  });

  // Delete conversation
  const deleteConversationMutation = useMutation({
    mutationFn: async (conversationId: string) => {
      await apiRequest('DELETE', `/api/conversations/${conversationId}`);
    },
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ['/api/conversations'] });
      if (currentConversationId === deletedId) {
        setLocation('/');
      }
      toast({
        title: "Success",
        description: "Conversation deleted",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete conversation",
        variant: "destructive",
      });
    },
  });

  const handleDeleteConversation = (e: React.MouseEvent, conversationId: string) => {
    e.preventDefault();
    e.stopPropagation();
    deleteConversationMutation.mutate(conversationId);
  };

  return (
    <>
      <div className={cn(
        "w-64 bg-gray-900 border-r border-gray-700 flex flex-col transition-all duration-300 ease-in-out",
        "lg:translate-x-0 fixed lg:relative z-30 h-full",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Sidebar Header */}
        <div className="p-3">
          <div className="flex items-center justify-between mb-3">
           
            <button className="lg:hidden" onClick={onClose}>
              <X className="w-4 h-4 text-gray-400 hover:text-white" />
            </button>
          </div>
          
          {/* New Chat Button */}
          <Button 
            className="w-full bg-transparent border border-gray-600 hover:bg-gray-800 text-white text-sm py-2 mb-3"
            onClick={() => createConversationMutation.mutate()}
            disabled={createConversationMutation.isPending}
          >
            <Plus className="w-3 h-3 mr-2" />
            New chat
          </Button>

          {/* Search Chats */}
          <div className="relative mb-3">
            <Search className="w-3 h-3 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search chats"
              className="w-full bg-gray-800 border border-gray-600 rounded-md pl-8 pr-3 py-1.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-gray-500"
            />
          </div>

        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto px-3">
          <div className="text-xs font-medium text-gray-400 mb-2">Chats</div>
          <div className="space-y-1">
            {isLoading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-12 bg-gray-700 rounded-lg"></div>
                  </div>
                ))}
              </div>
            ) : conversations.length > 0 ? (
              conversations.map((conversation) => (
                <div key={conversation.id} className="group relative">
                  <Link href={`/chat/${conversation.id}`}>
                    <div className={cn(
                      "w-full text-left px-2 py-1.5 rounded hover:bg-gray-800 transition-colors cursor-pointer flex items-center justify-between",
                      currentConversationId === conversation.id && "bg-gray-800"
                    )}>
                      <div className="flex items-center space-x-2 flex-1 min-w-0">
                        <MessageSquare className="w-3 h-3 text-gray-400 flex-shrink-0" />
                        <span className="text-sm text-gray-300 truncate">
                          {conversation.title}
                        </span>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          className="p-1 hover:bg-gray-700 rounded"
                          onClick={(e) => handleDeleteConversation(e, conversation.id)}
                          disabled={deleteConversationMutation.isPending}
                        >
                          <Trash2 className="w-3 h-3 text-gray-400" />
                        </button>
                      </div>
                    </div>
                  </Link>
                </div>
              ))
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-500 text-xs">No conversations yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-gray-700">
          <button 
            className="w-full flex items-center space-x-2 hover:bg-gray-800 rounded-lg p-2 transition-colors"
            onClick={() => setShowAccountMenu(true)}
          >
            <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium text-white">
                {user?.firstName?.[0] || user?.email?.[0] || 'H'}
              </span>
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-xs text-gray-300">
                {user?.firstName && user?.lastName 
                  ? `${user.firstName} ${user.lastName}`
                  : user?.email || 'Humphrey O.'
                }
              </p>
              <p className="text-xs text-gray-500">Pro</p>
            </div>
          </button>
        </div>
      </div>

      {/* Account Menu */}
      <AccountMenu 
        isOpen={showAccountMenu}
        onClose={() => setShowAccountMenu(false)}
      />
    </>
  );
}
