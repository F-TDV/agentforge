'use client';

import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/store/auth-store';
import { EXAMPLE_AGENTS } from '@/lib/example-agents';
import { formatRelativeTime } from '@/lib/utils';
import {
  Plus,
  Bot,
  BarChart3,
  TrendingUp,
  Users,
  Activity,
  Calendar,
  Search,
  MessageSquare,
  Sparkles,
  ExternalLink,
  Settings,
  Trash2,
  Copy
} from 'lucide-react';
import { motion } from 'framer-motion';

const iconMap: Record<string, React.ElementType> = {
  calendar: Calendar,
  search: Search,
  'message-square': MessageSquare,
  sparkles: Sparkles
};

export default function DashboardPage() {
  const { user } = useAuthStore();

  // Simulated user agents (first 2 example agents as "user's agents")
  const userAgents = EXAMPLE_AGENTS.slice(0, 2);

  // Stats
  const stats = [
    {
      label: 'Total Agents',
      value: userAgents.length.toString(),
      icon: Bot,
      change: '+2 this month',
      color: 'violet'
    },
    {
      label: 'Total Executions',
      value: '1,234',
      icon: Activity,
      change: '+156 today',
      color: 'emerald'
    },
    {
      label: 'Active Users',
      value: '89',
      icon: Users,
      change: '+12 this week',
      color: 'blue'
    },
    {
      label: 'Success Rate',
      value: '98.5%',
      icon: TrendingUp,
      change: '+0.5%',
      color: 'amber'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              Welcome back, {user?.name?.split(' ')[0] || 'User'}!
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Here&apos;s an overview of your AI agents and their performance
            </p>
          </div>
          <Link href="/builder">
            <Button className="mt-4 md:mt-0 gap-2">
              <Plus className="w-4 h-4" />
              Create New Agent
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center bg-${stat.color}-100 dark:bg-${stat.color}-900/30`}
                        style={{
                          backgroundColor:
                            stat.color === 'violet'
                              ? '#f3e8ff'
                              : stat.color === 'emerald'
                              ? '#d1fae5'
                              : stat.color === 'blue'
                              ? '#dbeafe'
                              : '#fef3c7'
                        }}
                      >
                        <Icon
                          className="w-6 h-6"
                          style={{
                            color:
                              stat.color === 'violet'
                                ? '#8b5cf6'
                                : stat.color === 'emerald'
                                ? '#10b981'
                                : stat.color === 'blue'
                                ? '#3b82f6'
                                : '#f59e0b'
                          }}
                        />
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {stat.change}
                      </Badge>
                    </div>
                    <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                      {stat.value}
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">
                      {stat.label}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Agents Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Your Agents
            </h2>
            <Link href="/discover">
              <Button variant="outline" className="gap-2">
                <Search className="w-4 h-4" />
                Browse Templates
              </Button>
            </Link>
          </div>

          {userAgents.length === 0 ? (
            <Card className="p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center mx-auto mb-4">
                <Bot className="w-8 h-8 text-violet-600" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
                No agents yet
              </h3>
              <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-md mx-auto">
                Create your first AI agent to automate tasks, answer questions, or help your team be more productive.
              </p>
              <Link href="/builder">
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Create Your First Agent
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userAgents.map((agent, index) => {
                const Icon = iconMap[agent.icon] || Bot;
                return (
                  <motion.div
                    key={agent.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <Card className="group hover:shadow-xl hover:border-violet-300 dark:hover:border-violet-700 transition-all duration-300">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                              <Icon className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <CardTitle className="text-lg">{agent.name}</CardTitle>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                Updated {formatRelativeTime(agent.updatedAt)}
                              </p>
                            </div>
                          </div>
                          <Badge variant={agent.isPublic ? 'success' : 'secondary'}>
                            {agent.isPublic ? 'Public' : 'Private'}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
                          {agent.description}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 mb-4">
                          <div className="flex items-center gap-1">
                            <Activity className="w-4 h-4" />
                            <span>{agent.usageCount.toLocaleString()} uses</span>
                          </div>
                          <Badge variant="outline">{agent.category}</Badge>
                        </div>
                        <div className="flex gap-2">
                          <Link href={`/builder?agent=${agent.id}`} className="flex-1">
                            <Button variant="outline" className="w-full gap-2">
                              <Settings className="w-4 h-4" />
                              Edit
                            </Button>
                          </Link>
                          <Link href={`/agent/${agent.slug}`}>
                            <Button variant="ghost" size="icon">
                              <ExternalLink className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button variant="ghost" size="icon">
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}

              {/* Create New Agent Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: userAgents.length * 0.1 }}
              >
                <Link href="/builder">
                  <Card className="h-full min-h-[280px] border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-violet-400 dark:hover:border-violet-600 transition-colors cursor-pointer flex items-center justify-center">
                    <CardContent className="text-center py-12">
                      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4 group-hover:bg-violet-100 dark:group-hover:bg-violet-900/30 transition-colors">
                        <Plus className="w-8 h-8 text-slate-400" />
                      </div>
                      <h3 className="font-medium text-slate-900 dark:text-white mb-1">
                        Create New Agent
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Build a custom AI workflow
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            </div>
          )}
        </div>

        {/* Activity Chart Placeholder */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-violet-600" />
              Usage Analytics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center bg-slate-50 dark:bg-slate-800/50 rounded-xl">
              <div className="text-center">
                <BarChart3 className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <p className="text-slate-500 dark:text-slate-400">
                  Usage analytics will appear here as your agents are used
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
