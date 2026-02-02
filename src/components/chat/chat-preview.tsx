'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useWorkflowStore } from '@/store/workflow-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Bot, User, Loader2, RefreshCcw, Sparkles, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage } from '@/types';
import { generateId } from '@/lib/utils';
import { WorkflowExecutor } from '@/lib/workflow-engine';

export function ChatPreview() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const executorRef = useRef<WorkflowExecutor | null>(null);

  const {
    agentName,
    systemPrompt,
    nodes,
    edges
  } = useWorkflowStore();

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initialize executor when workflow changes
  const initializeExecutor = useCallback(() => {
    const workflow = { nodes, edges };
    executorRef.current = new WorkflowExecutor(workflow, systemPrompt);
  }, [nodes, edges, systemPrompt]);

  // Start the workflow when first loaded
  const startWorkflow = useCallback(async () => {
    initializeExecutor();

    if (!executorRef.current) return;

    setIsExecuting(true);
    setError(null);

    try {
      const response = await executorRef.current.start();
      if (response) {
        const assistantMessage: ChatMessage = {
          id: generateId(),
          role: 'assistant',
          content: response,
          timestamp: new Date().toISOString()
        };
        setMessages([assistantMessage]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start workflow');
    } finally {
      setIsExecuting(false);
    }
  }, [initializeExecutor]);

  // Send a message and process through workflow
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isExecuting) return;

    setError(null);

    // Add user message
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMessage]);
    setIsExecuting(true);

    try {
      // Initialize executor if needed
      if (!executorRef.current) {
        initializeExecutor();
      }

      if (!executorRef.current) {
        throw new Error('Failed to initialize workflow executor');
      }

      // Process through workflow
      const response = await executorRef.current.processUserInput(content);

      // Add assistant response
      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Chat error:', err);
    } finally {
      setIsExecuting(false);
    }
  }, [isExecuting, initializeExecutor]);

  // Clear chat and reset workflow
  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
    if (executorRef.current) {
      executorRef.current.reset();
    }
    startWorkflow();
  }, [startWorkflow]);

  // Initialize on first render
  useEffect(() => {
    if (messages.length === 0 && nodes.length > 0) {
      startWorkflow();
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isExecuting) return;

    const message = input.trim();
    setInput('');
    await sendMessage(message);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-violet-50 to-indigo-50 dark:from-violet-900/20 dark:to-indigo-900/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
              {agentName}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live Preview
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={clearChat}
          className="text-slate-500 hover:text-slate-700"
        >
          <RefreshCcw className="w-4 h-4 mr-1" />
          Reset
        </Button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="px-4 py-2 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800 flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && !isExecuting ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 dark:from-violet-900/30 dark:to-indigo-900/30 flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-violet-500" />
            </div>
            <h3 className="font-medium text-slate-900 dark:text-white mb-2">
              Test Your Agent
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
              Your workflow is being initialized. Add nodes and connect them to see your agent in action!
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={cn(
                  'flex gap-3',
                  message.role === 'user' ? 'flex-row-reverse' : ''
                )}
              >
                <div
                  className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                    message.role === 'user'
                      ? 'bg-slate-200 dark:bg-slate-700'
                      : 'bg-gradient-to-br from-violet-500 to-indigo-600'
                  )}
                >
                  {message.role === 'user' ? (
                    <User className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                  ) : (
                    <Bot className="w-4 h-4 text-white" />
                  )}
                </div>
                <div
                  className={cn(
                    'max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap',
                    message.role === 'user'
                      ? 'bg-violet-600 text-white rounded-tr-md'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-tl-md'
                  )}
                >
                  {message.content}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}

        {isExecuting && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-tl-md px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-violet-500" />
                <span className="text-sm text-slate-500 dark:text-slate-400">Processing...</span>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-slate-200 dark:border-slate-700"
      >
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            disabled={isExecuting}
            className="flex-1"
          />
          <Button type="submit" disabled={isExecuting || !input.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
