'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Navbar } from '@/components/layout/navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { getAgentBySlug } from '@/lib/example-agents';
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
  Activity,
  Users,
  Copy,
  Check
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
  const agent = getAgentBySlug(slug);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copied, setCopied] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Add initial greeting when agent loads
  useEffect(() => {
    if (agent && messages.length === 0) {
      const greeting = getAgentGreeting(agent.slug);
      setMessages([
        {
          id: generateId(),
          role: 'assistant',
          content: greeting,
          timestamp: new Date().toISOString()
        }
      ]);
    }
  }, [agent]);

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

  function getAgentGreeting(agentSlug: string): string {
    const greetings: Record<string, string> = {
      'meeting-scheduler': "Hi! 👋 I'm your Meeting Scheduler assistant. I can help you find mutual availability and book meetings with participants. Just tell me who you'd like to meet with and when you're generally available!",
      'research-assistant': "Hello! 🔍 I'm your Research Assistant. Give me any topic and I'll search for relevant information, analyze multiple sources, and compile a comprehensive summary for you. What would you like to learn about?",
      'support-bot': "Welcome! 💬 I'm here to help answer your questions. I can look up information from our knowledge base and help resolve common issues. If I can't help, I'll make sure to connect you with a human support agent. How can I assist you today?",
      'onboarding-assistant': "Welcome to AgentForge! 🎉 I'm your personal onboarding guide. I'll help you learn how to build powerful AI agents using our visual workflow builder. Would you like to:\n\n1. Learn how to build your first agent\n2. Understand the different node types\n3. Discover how to publish to the marketplace\n\nJust let me know what interests you!"
    };
    return greetings[agentSlug] || `Hello! I'm ${agent?.name}. How can I help you today?`;
  }

  async function simulateResponse(userMessage: string) {
    setIsTyping(true);
    await new Promise((resolve) => setTimeout(resolve, 1500 + Math.random() * 1000));

    let response = '';

    // Context-aware responses based on agent type
    if (agent.slug === 'meeting-scheduler') {
      if (userMessage.toLowerCase().includes('schedule') || userMessage.toLowerCase().includes('meeting')) {
        response = "I'd be happy to help schedule that meeting! Let me check the calendars. 📅\n\nI found these available time slots:\n• Tomorrow at 2:00 PM\n• Thursday at 10:00 AM\n• Friday at 3:30 PM\n\nWhich time works best for you? I'll send out the calendar invites once you confirm.";
      } else if (userMessage.toLowerCase().includes('cancel')) {
        response = "I can help you cancel or reschedule. Could you tell me which meeting you'd like to modify? I'll check your calendar for upcoming events.";
      } else {
        response = "I can help you with scheduling meetings, checking availability, and sending calendar invites. Just tell me who you want to meet with and I'll find the best times!";
      }
    } else if (agent.slug === 'research-assistant') {
      if (userMessage.length > 10) {
        response = `Great question about "${userMessage.substring(0, 30)}..."! 🔍\n\nI've searched multiple sources and here's what I found:\n\n**Key Findings:**\n• This is a rapidly evolving topic with significant recent developments\n• Multiple authoritative sources confirm the main points\n• There are some interesting contrasting perspectives worth noting\n\n**Summary:**\nBased on my research, the topic shows promising trends and implications for various fields.\n\nWould you like me to:\n1. Go deeper into any specific aspect?\n2. Email you a detailed report?\n3. Search for related topics?`;
      } else {
        response = "I'd love to help with research! Could you give me a bit more detail about what you'd like to learn? The more specific, the better I can help!";
      }
    } else if (agent.slug === 'support-bot') {
      if (userMessage.toLowerCase().includes('help') || userMessage.toLowerCase().includes('problem')) {
        response = "I understand you need help. Let me search our knowledge base... 🔍\n\nBased on your question, here are some relevant resources:\n\n1. **Quick Fix**: Try clearing your cache and refreshing\n2. **Documentation**: Check our FAQ section for detailed guides\n3. **Account Issues**: Make sure you're using the correct credentials\n\nDid this help resolve your issue? If not, I can escalate this to our support team.";
      } else if (userMessage.toLowerCase().includes('human') || userMessage.toLowerCase().includes('agent') || userMessage.toLowerCase().includes('person')) {
        response = "I'll connect you with a human support agent right away. 👤\n\nI've created a support ticket and notified our team via Slack. Someone will be with you shortly. Your ticket reference is #SUP-" + Math.floor(Math.random() * 10000) + ".\n\nIs there anything else I can help with while you wait?";
      } else {
        response = "Thanks for reaching out! I'm here to help with any questions or issues you might have. Could you tell me more about what you're experiencing?";
      }
    } else if (agent.slug === 'onboarding-assistant') {
      if (userMessage.includes('1') || userMessage.toLowerCase().includes('first') || userMessage.toLowerCase().includes('build')) {
        response = "Excellent choice! Let's build your first agent! 🚀\n\n**Step-by-step guide:**\n\n1. **Start Node**: Every workflow begins with a Start node (already added)\n\n2. **Add Actions**: Drag nodes from the left panel onto the canvas:\n   • Send Email - for sending messages\n   • Check Calendar - for scheduling\n   • Search Web - for research\n   • Wait for Response - to get user input\n\n3. **Connect Nodes**: Drag from one node's output handle to another's input\n\n4. **Configure**: Click any node to customize its settings\n\n5. **Test**: Use the preview panel to chat with your agent\n\nWant me to explain any specific node type in detail?";
      } else if (userMessage.includes('2') || userMessage.toLowerCase().includes('node')) {
        response = "Great! Let me explain the node types: 🧩\n\n**Action Nodes:**\n• 📧 **Send Email** - Compose and send emails\n• 📅 **Check Calendar** - View availability and schedule\n• 🔍 **Search Web** - Research information online\n• 💬 **Send Slack** - Post messages to Slack channels\n\n**Flow Nodes:**\n• ⏳ **Wait for Response** - Pause and get user input\n• 🔀 **Make Decision** - Branch based on conditions\n• 🏁 **End** - Complete the workflow\n\nWhich node would you like to learn more about?";
      } else if (userMessage.includes('3') || userMessage.toLowerCase().includes('publish') || userMessage.toLowerCase().includes('marketplace')) {
        response = "Ready to share your agent! 🌟\n\n**Publishing to Marketplace:**\n\n1. Click **Settings** in the builder\n2. Add a clear name and description\n3. Choose the right category\n4. Set visibility to **Public**\n5. Save your agent\n\n**Tips for success:**\n• Write a compelling description\n• Include example use cases\n• Test thoroughly before publishing\n• Respond to user feedback\n\nYour agent will appear in the Discover page for others to use!";
      } else {
        response = "I'm here to help you master AgentForge! What would you like to learn?\n\n1️⃣ Building your first agent\n2️⃣ Understanding node types\n3️⃣ Publishing to marketplace\n4️⃣ Something else?\n\nJust type a number or describe what you're curious about!";
      }
    } else {
      response = `I received your message: "${userMessage}". As an AI agent, I'm here to help with your requests based on my configured workflow capabilities.`;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: generateId(),
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString()
      }
    ]);
    setIsTyping(false);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setInput('');

    setMessages((prev) => [
      ...prev,
      {
        id: generateId(),
        role: 'user',
        content: userMessage,
        timestamp: new Date().toISOString()
      }
    ]);

    await simulateResponse(userMessage);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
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
            <Button variant="outline" onClick={handleCopyLink} className="gap-2">
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  Share
                </>
              )}
            </Button>
            <Link href={`/builder?clone=${agent.id}`}>
              <Button variant="outline" className="gap-2">
                <ExternalLink className="w-4 h-4" />
                Clone
              </Button>
            </Link>
          </div>
        </div>

        {/* Chat Area */}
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
                        'max-w-[70%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap',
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
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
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

        {/* Agent Info */}
        <div className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
          <p>
            This is a demo conversation with {agent.name}.{' '}
            <Link href={`/builder?clone=${agent.id}`} className="text-violet-600 hover:underline">
              Clone this agent
            </Link>{' '}
            to customize it for your needs.
          </p>
        </div>
      </main>
    </div>
  );
}
