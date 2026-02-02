'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/layout/navbar';
import { WorkflowCanvas } from '@/components/workflow/workflow-canvas';
import { NodeEditor } from '@/components/workflow/node-editor';
import { ChatPreview } from '@/components/chat/chat-preview';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useWorkflowStore } from '@/store/workflow-store';
import { generateSlug } from '@/lib/utils';
import {
  Save,
  Play,
  Settings,
  X,
  Eye,
  Globe,
  Lock,
  Sparkles,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BuilderPage() {
  const [showSettings, setShowSettings] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const {
    agentName,
    agentDescription,
    systemPrompt,
    isPublic,
    category,
    setAgentInfo,
    nodes,
    edges
  } = useWorkflowStore();

  const handleSave = async () => {
    setIsSaving(true);

    // Simulate save
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const slug = generateSlug(agentName);
    console.log('Saving agent:', {
      name: agentName,
      description: agentDescription,
      systemPrompt,
      isPublic,
      category,
      slug,
      workflow: { nodes, edges }
    });

    setIsSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      {/* Builder Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
        <div className="max-w-full mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-semibold text-slate-900 dark:text-white">
                  {agentName}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {nodes.length} nodes • {edges.length} connections
                </p>
              </div>
            </div>
            <Badge variant={isPublic ? 'success' : 'secondary'}>
              {isPublic ? (
                <>
                  <Globe className="w-3 h-3 mr-1" />
                  Public
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3 mr-1" />
                  Private
                </>
              )}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setShowPreview(!showPreview)}
              className="gap-2"
            >
              <Eye className="w-4 h-4" />
              {showPreview ? 'Hide' : 'Show'} Preview
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowSettings(true)}
              className="gap-2"
            >
              <Settings className="w-4 h-4" />
              Settings
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="gap-2">
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : saved ? (
                <>
                  <Check className="w-4 h-4" />
                  Saved!
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Agent
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Builder Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Workflow Canvas */}
        <div className="flex-1 flex">
          <div className="flex-1">
            <WorkflowCanvas />
          </div>
          <NodeEditor />
        </div>

        {/* Chat Preview Panel */}
        <AnimatePresence>
          {showPreview && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 400, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="border-l border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-4 overflow-hidden"
            >
              <ChatPreview />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setShowSettings(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                  Agent Settings
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowSettings(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div className="p-6 space-y-6">
                {/* Name */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Agent Name
                  </label>
                  <Input
                    value={agentName}
                    onChange={(e) => setAgentInfo({ agentName: e.target.value })}
                    placeholder="My Awesome Agent"
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Description
                  </label>
                  <Textarea
                    value={agentDescription}
                    onChange={(e) => setAgentInfo({ agentDescription: e.target.value })}
                    placeholder="Describe what your agent does..."
                    rows={3}
                  />
                </div>

                {/* System Prompt */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    System Prompt
                  </label>
                  <Textarea
                    value={systemPrompt}
                    onChange={(e) => setAgentInfo({ systemPrompt: e.target.value })}
                    placeholder="You are a helpful AI assistant..."
                    rows={4}
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    This defines your agent&apos;s personality and behavior
                  </p>
                </div>

                {/* Category */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setAgentInfo({ category: e.target.value })}
                    className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="productivity">Productivity</option>
                    <option value="research">Research</option>
                    <option value="support">Support</option>
                    <option value="automation">Automation</option>
                    <option value="communication">Communication</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>

                {/* Visibility */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Visibility
                  </label>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setAgentInfo({ isPublic: false })}
                      className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                        !isPublic
                          ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <Lock className="w-5 h-5 mx-auto mb-2 text-slate-600 dark:text-slate-400" />
                      <div className="text-sm font-medium text-slate-900 dark:text-white">
                        Private
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Only you can access
                      </div>
                    </button>
                    <button
                      onClick={() => setAgentInfo({ isPublic: true })}
                      className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                        isPublic
                          ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <Globe className="w-5 h-5 mx-auto mb-2 text-slate-600 dark:text-slate-400" />
                      <div className="text-sm font-medium text-slate-900 dark:text-white">
                        Public
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Share on marketplace
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 p-6 border-t border-slate-200 dark:border-slate-700">
                <Button variant="outline" onClick={() => setShowSettings(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setShowSettings(false)}>
                  Save Changes
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
