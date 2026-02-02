'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useWorkflowStore } from '@/store/workflow-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Bot, User, Loader2, RefreshCcw, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export function ChatPreview() {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    chatMessages,
    addChatMessage,
    clearChat,
    isExecuting,
    setIsExecuting,
    agentName,
    systemPrompt,
    nodes
  } = useWorkflowStore();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const simulateAgentResponse = async (userMessage: string) => {
    setIsExecuting(true);

    // Simulate agent thinking
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Generate a contextual response based on workflow nodes
    const actionNodes = nodes.filter((n) => n.type !== 'start' && n.type !== 'end');
    const capabilities = actionNodes.map((n) => n.data.label).join(', ');

    let response = '';

    if (userMessage.toLowerCase().includes('help') || userMessage.toLowerCase().includes('what can you do')) {
      response = `Hi! I'm ${agentName}. I can help you with: ${capabilities || 'various tasks'}. What would you like me to do?`;
    } else if (userMessage.toLowerCase().includes('email')) {
      const emailNode = nodes.find((n) => n.type === 'send_email');
      if (emailNode) {
        response = `I can send emails for you! Would you like me to draft an email? Just let me know the recipient and what you'd like to say.`;
      } else {
        response = `I don't have email capabilities configured in my workflow yet. You can add a "Send Email" node to enable this feature.`;
      }
    } else if (userMessage.toLowerCase().includes('calendar') || userMessage.toLowerCase().includes('meeting') || userMessage.toLowerCase().includes('schedule')) {
      const calendarNode = nodes.find((n) => n.type === 'check_calendar');
      if (calendarNode) {
        response = `I can check calendars and help schedule meetings! When would you like to meet, and who should I coordinate with?`;
      } else {
        response = `I don't have calendar access configured. Add a "Check Calendar" node to my workflow to enable scheduling features.`;
      }
    } else if (userMessage.toLowerCase().includes('search') || userMessage.toLowerCase().includes('find') || userMessage.toLowerCase().includes('research')) {
      const searchNode = nodes.find((n) => n.type === 'search_web');
      if (searchNode) {
        response = `I can search the web for information! What topic would you like me to research?`;
      } else {
        response = `Web search isn't configured in my workflow. Add a "Search Web" node to enable research capabilities.`;
      }
    } else if (userMessage.toLowerCase().includes('slack') || userMessage.toLowerCase().includes('message')) {
      const slackNode = nodes.find((n) => n.type === 'send_slack');
      if (slackNode) {
        response = `I can send Slack messages! Which channel or person should I message?`;
      } else {
        response = `Slack integration isn't set up yet. Add a "Send Slack" node to enable messaging.`;
      }
    } else {
      // Generic response
      const greetings = ['Hello!', 'Hi there!', 'Hey!'];
      const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];

      if (capabilities) {
        response = `${randomGreeting} I received your message. Based on my configured workflow, I can help with: ${capabilities}. What would you like me to help you with?`;
      } else {
        response = `${randomGreeting} I'm still being configured. Add some action nodes to my workflow to give me capabilities!`;
      }
    }

    addChatMessage({
      role: 'assistant',
      content: response
    });

    setIsExecuting(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isExecuting) return;

    const userMessage = input.trim();
    setInput('');

    addChatMessage({
      role: 'user',
      content: userMessage
    });

    await simulateAgentResponse(userMessage);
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
          Clear
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 dark:from-violet-900/30 dark:to-indigo-900/30 flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-violet-500" />
            </div>
            <h3 className="font-medium text-slate-900 dark:text-white mb-2">
              Test Your Agent
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
              Send a message to see how your agent responds based on its workflow
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {chatMessages.map((message) => (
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
                    'max-w-[80%] rounded-2xl px-4 py-2.5 text-sm',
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
              <Loader2 className="w-4 h-4 animate-spin text-violet-500" />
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
