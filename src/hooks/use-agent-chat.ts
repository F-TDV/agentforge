'use client';

import { useState, useCallback, useRef } from 'react';
import { Workflow, ChatMessage } from '@/types';
import { generateId } from '@/lib/utils';

interface UseAgentChatOptions {
  workflow: Workflow;
  systemPrompt: string;
  agentName: string;
  agentDescription: string;
}

interface UseAgentChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (content: string) => Promise<void>;
  resetChat: () => void;
}

export function useAgentChat(options: UseAgentChatOptions): UseAgentChatReturn {
  const { workflow, systemPrompt, agentName, agentDescription } = options;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sessionIdRef = useRef<string>(generateId());
  const initializedRef = useRef(false);

  const sendMessage = useCallback(async (content: string) => {
    setError(null);
    setIsLoading(true);

    // Add user message immediately
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: content,
          sessionId: sessionIdRef.current,
          workflow,
          systemPrompt,
          agentName,
          agentDescription,
          reset: !initializedRef.current
        })
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      initializedRef.current = true;

      // Add assistant response
      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Chat error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [workflow, systemPrompt, agentName, agentDescription]);

  const resetChat = useCallback(() => {
    sessionIdRef.current = generateId();
    initializedRef.current = false;
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    resetChat
  };
}
