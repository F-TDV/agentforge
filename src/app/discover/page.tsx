'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getPublicAgents, searchAgents } from '@/lib/agent-storage';
import { Agent } from '@/types';
import {
  Search,
  Bot,
  Calendar,
  MessageSquare,
  Sparkles,
  TrendingUp,
  Star,
  Users,
  Activity,
  ExternalLink,
  Play
} from 'lucide-react';
import { motion } from 'framer-motion';

const iconMap: Record<string, React.ElementType> = {
  calendar: Calendar,
  search: Search,
  'message-square': MessageSquare,
  sparkles: Sparkles,
  bot: Bot
};

const categories = [
  { id: 'all', label: 'All Agents', icon: Bot },
  { id: 'productivity', label: 'Productivity', icon: TrendingUp },
  { id: 'research', label: 'Research', icon: Search },
  { id: 'support', label: 'Support', icon: MessageSquare },
  { id: 'automation', label: 'Automation', icon: Activity }
];

export default function DiscoverPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [agents, setAgents] = useState<Agent[]>([]);
  const [featuredAgent, setFeaturedAgent] = useState<Agent | null>(null);

  // Load agents on mount and when filters change
  useEffect(() => {
    const allAgents = searchAgents(searchQuery, selectedCategory);
    setAgents(allAgents);

    // Set featured agent (highest usage)
    if (allAgents.length > 0) {
      const sorted = [...allAgents].sort((a, b) => b.usageCount - a.usageCount);
      setFeaturedAgent(sorted[0]);
    }
  }, [searchQuery, selectedCategory]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <Badge className="mb-4">
            <Sparkles className="w-3.5 h-3.5 mr-2" />
            Discover Community Agents
          </Badge>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Agent Marketplace
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Explore ready-to-use AI agents built by the community. Clone, customize, and deploy in seconds.
          </p>
        </div>

        {/* Featured Agent */}
        {featuredAgent && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <div className="flex items-center gap-2 mb-4">
              <Star className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Featured Agent
              </h2>
            </div>
            <Card className="bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-900/20 dark:to-indigo-900/20 border-violet-200 dark:border-violet-800 overflow-hidden">
              <CardContent className="p-0">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="p-8">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                        {(() => {
                          const Icon = iconMap[featuredAgent.icon] || Bot;
                          return <Icon className="w-8 h-8 text-white" />;
                        })()}
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                          {featuredAgent.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge>{featuredAgent.category}</Badge>
                          <Badge variant="secondary">
                            <Users className="w-3 h-3 mr-1" />
                            {featuredAgent.usageCount.toLocaleString()} uses
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 mb-6">
                      {featuredAgent.description}
                    </p>
                    <div className="flex gap-3">
                      <Link href={`/agent/${featuredAgent.slug}`}>
                        <Button className="gap-2">
                          <Play className="w-4 h-4" />
                          Try Agent
                        </Button>
                      </Link>
                      <Link href={`/builder?clone=${featuredAgent.id}`}>
                        <Button variant="outline" className="gap-2">
                          Clone & Customize
                        </Button>
                      </Link>
                    </div>
                  </div>
                  <div className="hidden lg:flex items-center justify-center p-8 bg-gradient-to-br from-violet-100 to-indigo-100 dark:from-violet-900/30 dark:to-indigo-900/30">
                    <div className="relative">
                      {/* Mini workflow preview */}
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-12 rounded-lg bg-white dark:bg-slate-800 shadow-md flex items-center justify-center border-2 border-emerald-500">
                          <Sparkles className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div className="w-8 h-0.5 bg-violet-400" />
                        <div className="w-16 h-12 rounded-lg bg-white dark:bg-slate-800 shadow-md flex items-center justify-center border-2 border-violet-500">
                          {(() => {
                            const Icon = iconMap[featuredAgent.icon] || Bot;
                            return <Icon className="w-5 h-5 text-violet-600" />;
                          })()}
                        </div>
                        <div className="w-8 h-0.5 bg-violet-400" />
                        <div className="w-16 h-12 rounded-lg bg-white dark:bg-slate-800 shadow-md flex items-center justify-center border-2 border-red-500">
                          <Activity className="w-5 h-5 text-red-600" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search agents..."
              className="pl-10"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(category.id)}
                  className="gap-2 whitespace-nowrap"
                >
                  <Icon className="w-4 h-4" />
                  {category.label}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Agents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents.map((agent, index) => {
            const Icon = iconMap[agent.icon] || Bot;
            return (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Card className="h-full group hover:shadow-xl hover:border-violet-300 dark:hover:border-violet-700 transition-all duration-300">
                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <Icon className="w-7 h-7 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <CardTitle className="text-lg truncate">
                          {agent.name}
                        </CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {agent.category}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-3">
                      {agent.description}
                    </p>
                    <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 mb-4">
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{agent.usageCount.toLocaleString()} uses</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Activity className="w-4 h-4" />
                        <span>{agent.workflow.nodes.length} nodes</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/agent/${agent.slug}`} className="flex-1">
                        <Button className="w-full gap-2">
                          <Play className="w-4 h-4" />
                          Try Agent
                        </Button>
                      </Link>
                      <Link href={`/builder?clone=${agent.id}`}>
                        <Button variant="outline" size="icon">
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {agents.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
              No agents found
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              Try adjusting your search or filter to find what you&apos;re looking for
            </p>
            <Button variant="outline" onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}>
              Clear Filters
            </Button>
          </div>
        )}

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <Card className="bg-gradient-to-r from-violet-600 to-indigo-600 border-0 text-white">
            <CardContent className="py-12">
              <h2 className="text-3xl font-bold mb-4">
                Build Your Own Agent
              </h2>
              <p className="text-violet-100 mb-8 max-w-xl mx-auto">
                Can&apos;t find what you need? Create a custom AI agent tailored to your specific workflow.
              </p>
              <Link href="/builder">
                <Button size="lg" variant="secondary" className="gap-2">
                  <Sparkles className="w-5 h-5" />
                  Start Building
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
