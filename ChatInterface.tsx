
import React, { useState, useRef, useEffect } from 'react';
import { type ChatMessage, type StressDataHook, type ChatHistoryHook, type ChatSettingsHook } from '../types';
import { processUserPrompt } from '../services/geminiService';
import { Send, Bot, User, RefreshCw } from 'lucide-react';

interface ChatInterfaceProps {
  stressDataHook: StressDataHook;
  chatHistoryHook: ChatHistoryHook;
  chatSettingsHook: ChatSettingsHook;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ stressDataHook, chatHistoryHook, chatSettingsHook }) => {
  const {
    addStressLog,
    addWellnessActivity,
    addSleepLog,
    addEventLog,
    stressLogs,
    wellnessActivities,
    sleepLogs,
    eventLogs
  } = stressDataHook;

  const { messages, addMessage, clearHistory } = chatHistoryHook;
  const { settings } = chatSettingsHook;
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);
  
  const handleRefresh = () => {
      if (window.confirm('Are you sure you want to start a new conversation? Your current chat will be cleared.')) {
          clearHistory();
      }
  }

  const handleSend = async () => {
    if (input.trim() === '' || isLoading) return;

    const userMessage: ChatMessage = {
      id: new Date().toISOString(),
      role: 'user',
      text: input,
      timestamp: new Date().toISOString(),
    };

    addMessage(userMessage);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    try {
        const response = await processUserPrompt(
          currentInput,
          messages,
          settings,
          stressLogs,
          sleepLogs,
          eventLogs,
          wellnessActivities
        );
        
        if (response) {
          if (response.command === 'LOG_STRESS' && response.payload?.level) {
            addStressLog(response.payload.level);
          } else if (response.command === 'WELLNESS_ACTIVITY' && response.payload?.description) {
            addWellnessActivity(response.payload.description);
          } else if (response.command === 'LOG_SLEEP' && response.payload?.hours) {
            addSleepLog(response.payload.hours);
          } else if (response.command === 'LOG_EVENT' && response.payload?.description) {
            addEventLog(response.payload.description);
          }
          
          const modelMessage: ChatMessage = {
            id: new Date().toISOString() + 'model',
            role: 'model',
            text: response.commentary || "I'm not sure how to respond to that.",
            timestamp: new Date().toISOString(),
            isAnalysis: response.command === 'ANALYZE_BURNOUT',
          };
          addMessage(modelMessage);
        }
    } catch (error) {
        console.error("Failed to process user prompt:", error);
        const errorMessage: ChatMessage = {
        id: new Date().toISOString() + 'model-error',
        role: 'model',
        text: "There was an unexpected error. Please try again.",
        timestamp: new Date().toISOString(),
        };
        addMessage(errorMessage);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-card rounded-2xl shadow-lg">
      <header className="flex items-center justify-between p-4 border-b border-border flex-shrink-0">
          <h3 className="text-lg font-bold flex items-center gap-2 text-foreground">
              <Bot size={20} className="text-primary" />
              Aura AI Chat
          </h3>
          <button
              onClick={handleRefresh}
              className="p-2 rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
              aria-label="Refresh chat"
          >
              <RefreshCw className="h-5 w-5" />
          </button>
      </header>
      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {messages.map((msg) => {
          if (msg.role === 'user') {
            return (
              <div key={msg.id} className="flex items-start justify-end gap-3 animate-fadeIn">
                <div className="max-w-lg p-3 rounded-2xl bg-primary text-primary-foreground rounded-br-none shadow-md">
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                </div>
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                  <User className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            );
          }
          if (msg.role === 'model') {
            return (
              <div key={msg.id} className="flex items-start justify-start gap-3 animate-fadeIn">
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
                <div className="max-w-lg p-3 rounded-2xl bg-secondary text-secondary-foreground rounded-bl-none shadow-md">
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                </div>
              </div>
            );
          }
          return null;
        })}

        {isLoading && (
            <div className="flex items-end justify-start gap-3 animate-fadeIn">
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
                <div className="max-w-lg p-3 rounded-2xl bg-secondary text-secondary-foreground rounded-bl-none shadow-md">
                     <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                        <span className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                        <span className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce"></span>
                    </div>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-6 pt-0 mt-auto">
        <div className="border-t border-border mb-4"></div>
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Log stress, ask a question, or just talk..."
            className="w-full py-3 pl-4 pr-12 text-sm bg-secondary rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary border border-transparent"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-primary disabled:text-gray-600 transition-colors"
            aria-label="Send message"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;