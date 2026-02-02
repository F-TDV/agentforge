'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Navbar } from '@/components/layout/navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { getAgentBySlugFromStorage } from '@/lib/agent-storage';
import { WorkflowExecutor } from '@/lib/workflow-engine';
import { ChatMessage } from '@/types';
import { generateId } from '@/lib/utils';
import {
  Send,
  Bot,
  User,
  Loader2,
  ArrowLeft,
  Share2,
  ExternalLink,
  Calendar,
  Search,
  MessageSquare,
  Sparkles,
  Users,
  Copy,
  Check,
  RefreshCcw,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const iconMap: Record<string, React.ElementType> = {
  calendar: Calendar,
  search: Search,
  'message-square': MessageSquare,
  sparkles: Sparkles
};

export default function AgentPage() {
  const params = useParams();
  const slug = params.slug as string;
  const agent = getAgentBySlugFromStorage(slug);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copied, setCopied] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const executorRef = useRef<WorkflowExecutor | null>(null);
  const initializedRef = useRef(false);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initialize and start workflow
  const initializeWorkflow = useCallback(async () => {
    if (!agent || initializedRef.current) return;

    executorRef.current = new WorkflowExecutor(agent.workflow, agent.systemPrompt);
    setIsTyping(true);

    try {
      const response = await executorRef.current.start();
      if (response) {
        setMessages([{
          id: generateId(),
          role: 'assistant',
          content: response,
          timestamp: new Date().toISOString()
        }]);
      }
      initializedRef.current = true;
    } catch (err) {
      console.error('Failed to initialize workflow:', err);
    } finally {
      setIsTyping(false);
    }
  }, [agent]);

  // Initialize on mount
  useEffect(() => {
    initializeWorkflow();
  }, [initializeWorkflow]);

  // Reset chat
  const resetChat = useCallback(() => {
    setMessages([]);
    initializedRef.current = false;
    if (executorRef.current) {
      executorRef.current.reset();
    }
    initializeWorkflow();
  }, [initializeWorkflow]);

  if (!agent) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <Bot className="w-8 h-8 text-slate-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            Agent Not Found
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mb-6">
            The agent you&apos;re looking for doesn&apos;t exist or has been removed.
          </p>
          <Link href="/discover">
            <Button>Browse Agents</Button>
          </Link>
        </div>
      </div>
    );
  }

  const Icon = iconMap[agent.icon] || Bot;

  // Process user message through workflow
  async function handleSendMessage(content: string) {
    if (!content.trim() || isTyping || !executorRef.current) return;

    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    try {
      const response = await executorRef.current.processUserInput(content);

      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      console.error('Chat error:', err);
      const errorMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: 'Sorry, I encountered an error processing your request. Please try again.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    const message = input.trim();
    setInput('');
    handleSendMessage(message);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Get execution context for status display
  const context = executorRef.current?.getContext();
  const executedActions = context?.actions || [];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 flex gap-6">
        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Link href="/discover">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                    {agent.name}
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline">{agent.category}</Badge>
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      <Users className="w-3.5 h-3.5 inline mr-1" />
                      {agent.usageCount.toLocaleString()} uses
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={resetChat}>
                <RefreshCcw className="w-4 h-4 mr-1" />
                Reset
              </Button>
              <Button variant="outline" size="sm" onClick={handleCopyLink}>
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-1" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4 mr-1" />
                    Share
                  </>
                )}
              </Button>
              <Link href={`/builder?clone=${agent.id}`}>
                <Button variant="outline" size="sm">
                  <ExternalLink className="w-4 h-4 mr-1" />
                  Clone
                </Button>
              </Link>
            </div>
          </div>

          {/* Chat Card */}
          <Card className="flex-1 flex flex-col overflow-hidden">
            <CardContent className="flex-1 flex flex-col p-0">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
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
                          'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                          message.role === 'user'
                            ? 'bg-slate-200 dark:bg-slate-700'
                            : 'bg-gradient-to-br from-violet-500 to-indigo-600'
                        )}
                      >
                        {message.role === 'user' ? (
                          <User className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                        ) : (
                          <Icon className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <div
                        className={cn(
                          'max-w-[75%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap',
                          message.role === 'user'
                            ? 'bg-violet-600 text-white rounded-tr-md'
                            : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-tl-md shadow-sm border border-slate-200 dark:border-slate-700'
                        )}
                      >
                        {message.content}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-2xl rounded-tl-md px-4 py-3 shadow-sm border border-slate-200 dark:border-slate-700">
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-violet-500" />
                        <span className="text-sm text-slate-500">Processing workflow...</span>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
                <form onSubmit={handleSubmit} className="flex gap-3">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={`Message ${agent.name}...`}
                    disabled={isTyping}
                    className="flex-1 bg-white dark:bg-slate-800"
                  />
                  <Button type="submit" disabled={isTyping || !input.trim()}>
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Workflow Activity */}
        <div className="w-80 hidden lg:block">
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-violet-500" />
                Workflow Activity
              </h3>

              {executedActions.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
                  Actions will appear here as the workflow executes
                </p>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto">
                  {executedActions.map((action, index) => (
                    <motion.div
                      key={`${action.nodeId}-${index}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50"
                    >
                      <div className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center shrink-0">
                        <span className="text-xs font-medium text-violet-600 dark:text-violet-400">
                          {index + 1}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                          {action.label}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {action.nodeType.replace('_', ' ')}
                        </p>
                      </div>
                      <Badge variant="success" className="shrink-0 text-[10px]">
                        Done
                      </Badge>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Workflow Status */}
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Status</span>
                  <Badge variant={
                    context?.status === 'completed' ? 'success' :
                    context?.status === 'waiting_input' ? 'warning' :
                    context?.status === 'error' ? 'destructive' : 'default'
                  }>
                    {context?.status || 'idle'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Agent Info Card */}
          <Card className="mt-4">
            <CardContent className="p-4">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-3">
                About this Agent
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                {agent.description}
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">{agent.workflow.nodes.length} nodes</Badge>
                <Badge variant="outline">{agent.workflow.edges.length} connections</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
