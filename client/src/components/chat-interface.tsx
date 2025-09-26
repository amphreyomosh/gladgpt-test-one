import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  Menu, Ghost, History, Search, Paperclip, Mic, Send,
  Bot, Zap, Brain, Users, Crown, ArrowUp, Settings
} from "lucide-react";
import MessageBubble from "@/components/message-bubble";
import FileUploadModal from "@/components/file-upload-modal";
import TypingIndicator from "@/components/typing-indicator";
import SettingsModal from "@/components/settings-modal";
import type { ConversationWithMessages, Message } from "@shared/schema";

interface ChatInterfaceProps {
  conversationId?: string;
  onToggleSidebar: () => void;
  wsConnected: boolean;
}

type AIMode = "fast" | "auto" | "expert" | "heavy";

const AI_MODES = [
  { id: "fast" as AIMode, label: "Fast", icon: Zap, description: "Quick responses" },
  { id: "auto" as AIMode, label: "Auto", icon: Bot, description: "Chooses best mode" },
  { id: "expert" as AIMode, label: "Expert", icon: Brain, description: "Thinks hard" },
  { id: "heavy" as AIMode, label: "Heavy", icon: Crown, description: "Team of experts" },
];

export default function ChatInterface({ conversationId, onToggleSidebar, wsConnected }: ChatInterfaceProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [message, setMessage] = useState("");
  const [aiMode, setAiMode] = useState<AIMode>("fast");
  const [isPrivate, setIsPrivate] = useState(false);
  const [showFileModal, setShowFileModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [aiTyping, setAiTyping] = useState(false);
  const [showTypingIndicator, setShowTypingIndicator] = useState(true);

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('gladgpt-settings');
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        setAiMode(settings.defaultAIMode || "fast");
        setShowTypingIndicator(settings.showTypingIndicator !== false);
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    }
  }, []);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch conversation if ID provided
  const { data: conversation, isLoading } = useQuery<ConversationWithMessages>({
    queryKey: ['/api/conversations', conversationId],
    enabled: !!conversationId,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ content, fileAnalyses }: { content: string; fileAnalyses?: any[] }) => {
      if (!conversationId) {
        // Create new conversation first
        const convResponse = await apiRequest('POST', '/api/conversations', {
          title: content.slice(0, 50) + (content.length > 50 ? '...' : ''),
          aiMode,
          isPrivate,
        });
        const newConversation = await convResponse.json();
        
        // Send message to new conversation
        const msgResponse = await apiRequest('POST', `/api/conversations/${newConversation.id}/messages`, {
          content,
          fileAnalyses,
        });
        
        return {
          conversation: newConversation,
          messages: await msgResponse.json(),
        };
      } else {
        // Send message to existing conversation
        const response = await apiRequest('POST', `/api/conversations/${conversationId}/messages`, {
          content,
          fileAnalyses,
        });
        return {
          conversation: null,
          messages: await response.json(),
        };
      }
    },
    onSuccess: (data) => {
      if (data.conversation) {
        // Redirect to new conversation
        window.location.href = `/chat/${data.conversation.id}`;
      } else {
        // Refresh current conversation
        queryClient.invalidateQueries({ queryKey: ['/api/conversations', conversationId] });
      }
      queryClient.invalidateQueries({ queryKey: ['/api/conversations'] });
      setMessage("");
      setAiTyping(true);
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
        description: "Failed to send message",
        variant: "destructive",
      });
    },
  });

  // Handle textarea auto-resize
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 128) + 'px';
    }
  }, [message]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages]);

  // Handle WebSocket typing events
  useEffect(() => {
    if (wsConnected) {
      // Listen for typing events (would be handled by WebSocket hook)
      const handleTyping = (event: any) => {
        if (event.type === 'ai_typing') {
          setAiTyping(event.isTyping);
        }
      };
      
      // This would be connected to WebSocket events
      // For now, we'll simulate AI typing ending after message is sent
      if (aiTyping) {
        const timeout = setTimeout(() => setAiTyping(false), 3000);
        return () => clearTimeout(timeout);
      }
    }
  }, [wsConnected, aiTyping]);

  const handleSendMessage = () => {
    if (!message.trim() || sendMessageMutation.isPending) return;
    
    sendMessageMutation.mutate({ content: message.trim() });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileUpload = (fileAnalyses: any[]) => {
    if (!message.trim()) {
      setMessage("I've uploaded some files for analysis. Please help me understand them.");
    }
    sendMessageMutation.mutate({ 
      content: message.trim() || "Please analyze these uploaded files.", 
      fileAnalyses 
    });
    setShowFileModal(false);
  };

  return (
    <>
      {/* Chat Header */}
      <div className="bg-gray-900 border-b border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button 
              className="lg:hidden p-2 hover:bg-gray-700 rounded-lg transition-colors"
              onClick={onToggleSidebar}
            >
              <Menu className="w-5 h-5 text-gray-400" />
            </button>
            
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-medium text-white">GLAD GPT</h1>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Settings Button */}
            <button 
              className="p-2 hover:bg-red-700 rounded-lg transition-colors" 
              title="Settings"
              onClick={() => setShowSettingsModal(true)}
            >
              <Settings className="w-4 h-4 text-gray-400 hover:text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4">
          {!conversationId || (conversation?.messages?.length === 0) ? (
            /* Welcome Message */
            <div className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center">
              <h1 className="text-3xl font-medium text-white mb-8">Where should we begin?</h1>
            </div>
          ) : (
            /* Messages */
            <div className="py-8 space-y-6">
              {conversation?.messages?.map((msg: Message) => (
                <MessageBubble 
                  key={msg.id} 
                  message={msg} 
                  isUser={msg.role === 'user'}
                  user={user}
                />
              ))}
            </div>
          )}

          {/* Typing Indicator */}
          {aiTyping && showTypingIndicator && <TypingIndicator />}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <div className="flex items-end space-x-3 bg-gray-800 rounded-3xl border border-gray-600 p-3">
              
              {/* File Attachment */}
              <button 
                className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-700"
                onClick={() => setShowFileModal(true)}
                title="Attach File"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              
              {/* Message Input */}
              <div className="flex-1">
                <Textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask anything"
                  className="w-full bg-transparent text-white placeholder-gray-400 resize-none outline-none border-none min-h-[24px] max-h-32 text-base"
                  rows={1}
                />
              </div>
              
              {/* Voice Input */}
              <button 
                className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-700" 
                title="Voice Input"
              >
                <Mic className="w-4 h-4" />
              </button>
              
              {/* Send Button */}
              <Button
                onClick={handleSendMessage}
                disabled={!message.trim() || sendMessageMutation.isPending}
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  message.trim() 
                    ? "bg-white text-black hover:bg-gray-200" 
                    : "bg-gray-600 text-gray-400 cursor-not-allowed"
                )}
              >
                <ArrowUp className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* File Upload Modal */}
      <FileUploadModal
        isOpen={showFileModal}
        onClose={() => setShowFileModal(false)}
        onUpload={handleFileUpload}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />

    </>
  );
}
