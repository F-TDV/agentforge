'use client';

import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Sparkles,
  ArrowRight,
  Mail,
  Calendar,
  Search,
  MessageSquare,
  Clock,
  GitBranch,
  Bot,
  Zap,
  Users,
  Globe
} from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
  {
    icon: Mail,
    title: 'Send Email',
    description: 'Automate email communications',
    color: '#3b82f6'
  },
  {
    icon: Calendar,
    title: 'Check Calendar',
    description: 'Manage schedules intelligently',
    color: '#8b5cf6'
  },
  {
    icon: Search,
    title: 'Search Web',
    description: 'Research and gather information',
    color: '#f59e0b'
  },
  {
    icon: MessageSquare,
    title: 'Send Slack',
    description: 'Team communication automation',
    color: '#ec4899'
  },
  {
    icon: Clock,
    title: 'Wait for Response',
    description: 'Interactive conversation flows',
    color: '#06b6d4'
  },
  {
    icon: GitBranch,
    title: 'Make Decision',
    description: 'Smart branching logic',
    color: '#14b8a6'
  }
];

const stats = [
  { value: '10K+', label: 'Agents Created' },
  { value: '50K+', label: 'Tasks Automated' },
  { value: '5K+', label: 'Happy Users' },
  { value: '99.9%', label: 'Uptime' }
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 grid-pattern opacity-50" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-violet-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge className="mb-6 px-4 py-1.5 text-sm">
                <Sparkles className="w-3.5 h-3.5 mr-2" />
                No-Code AI Agent Builder
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-6"
            >
              Build AI Agents{' '}
              <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                Without Code
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-xl text-slate-600 dark:text-slate-300 mb-10 max-w-2xl mx-auto"
            >
              Create powerful AI workflows with our visual drag-and-drop builder.
              Automate tasks, integrate services, and deploy intelligent agents in minutes.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link href="/builder">
                <Button size="lg" className="text-lg px-8 gap-2">
                  Start Building
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link href="/discover">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  Explore Agents
                </Button>
              </Link>
            </motion.div>
          </div>

          {/* Hero Image/Demo */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-20 relative"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent dark:from-slate-900 z-10 pointer-events-none" />
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-2xl bg-slate-50 dark:bg-slate-800">
              <div className="h-8 bg-slate-100 dark:bg-slate-700 flex items-center gap-2 px-4">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="ml-4 text-xs text-slate-500 dark:text-slate-400">
                  AgentForge Builder
                </span>
              </div>
              <div className="aspect-video bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center">
                {/* Animated workflow preview */}
                <div className="flex items-center gap-8">
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-32 h-20 rounded-xl bg-white dark:bg-slate-700 shadow-lg flex items-center justify-center border-2 border-emerald-500"
                  >
                    <div className="text-center">
                      <div className="w-8 h-8 mx-auto rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-1">
                        <Sparkles className="w-4 h-4 text-emerald-600" />
                      </div>
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Start</span>
                    </div>
                  </motion.div>

                  <motion.div
                    className="w-8 h-0.5 bg-violet-500"
                    animate={{ scaleX: [0, 1] }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                  />

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, y: [0, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
                    className="w-32 h-20 rounded-xl bg-white dark:bg-slate-700 shadow-lg flex items-center justify-center border-2 border-blue-500"
                  >
                    <div className="text-center">
                      <div className="w-8 h-8 mx-auto rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-1">
                        <Search className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Search</span>
                    </div>
                  </motion.div>

                  <motion.div
                    className="w-8 h-0.5 bg-violet-500"
                    animate={{ scaleX: [0, 1] }}
                    transition={{ duration: 0.5, delay: 1 }}
                  />

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, y: [0, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                    className="w-32 h-20 rounded-xl bg-white dark:bg-slate-700 shadow-lg flex items-center justify-center border-2 border-violet-500"
                  >
                    <div className="text-center">
                      <div className="w-8 h-8 mx-auto rounded-lg bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center mb-1">
                        <Mail className="w-4 h-4 text-violet-600" />
                      </div>
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Email</span>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="mb-4">Features</Badge>
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Powerful Building Blocks
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Combine these node types to create intelligent workflows that automate any task
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group p-6 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:shadow-xl hover:border-violet-300 dark:hover:border-violet-700 transition-all duration-300"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                    style={{ backgroundColor: `${feature.color}20` }}
                  >
                    <Icon className="w-6 h-6" style={{ color: feature.color }} />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 bg-gradient-to-b from-slate-50 to-white dark:from-slate-800/50 dark:to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <Badge className="mb-4">Why AgentForge</Badge>
              <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-6">
                The Fastest Way to Build AI Agents
              </h2>
              <div className="space-y-6">
                {[
                  {
                    icon: Zap,
                    title: 'Lightning Fast',
                    description: 'Go from idea to deployed agent in minutes, not months'
                  },
                  {
                    icon: Users,
                    title: 'No Coding Required',
                    description: 'Visual interface designed for everyone, regardless of technical skill'
                  },
                  {
                    icon: Globe,
                    title: 'Share & Discover',
                    description: 'Publish your agents and discover community creations'
                  },
                  {
                    icon: Bot,
                    title: 'Live Testing',
                    description: 'Test your agent in real-time as you build'
                  }
                ].map((benefit, index) => {
                  const Icon = benefit.icon;
                  return (
                    <motion.div
                      key={benefit.title}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="flex gap-4"
                    >
                      <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6 text-violet-600 dark:text-violet-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                          {benefit.title}
                        </h3>
                        <p className="text-slate-600 dark:text-slate-400">
                          {benefit.description}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-violet-500 to-indigo-500 rounded-3xl blur-3xl opacity-20" />
              <div className="relative bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-8 shadow-2xl">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                    <Bot className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      Meeting Scheduler
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Featured Agent
                    </p>
                  </div>
                  <Badge variant="success" className="ml-auto">
                    Active
                  </Badge>
                </div>
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Calendar className="w-4 h-4" />
                    <span>Checks calendar availability</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Mail className="w-4 h-4" />
                    <span>Sends meeting invites</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <MessageSquare className="w-4 h-4" />
                    <span>Notifies via Slack</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Badge>productivity</Badge>
                  <Badge variant="secondary">1.2K uses</Badge>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">
              Ready to Build Your First Agent?
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-300 mb-10">
              Join thousands of users automating their workflows with AgentForge
            </p>
            <Link href="/builder">
              <Button size="lg" className="text-lg px-10 gap-2">
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
