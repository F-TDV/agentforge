'use client';

import React from 'react';
import { useWorkflowStore } from '@/store/workflow-store';
import { NODE_CONFIGS, NodeType } from '@/types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { X, Trash2 } from 'lucide-react';

export function NodeEditor() {
  const { nodes, selectedNodeId, updateNode, removeNode, selectNode } = useWorkflowStore();

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  if (!selectedNode) {
    return (
      <div className="w-80 border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-col items-center justify-center h-full text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
            <svg
              className="w-8 h-8 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
            Select a Node
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Click on a node in the canvas to configure its properties
          </p>
        </div>
      </div>
    );
  }

  const config = NODE_CONFIGS[selectedNode.type as NodeType];
  const isStartOrEnd = selectedNode.type === 'start' || selectedNode.type === 'end';

  const handleInputChange = (key: string, value: string) => {
    updateNode(selectedNode.id, {
      config: { ...selectedNode.data.config, [key]: value }
    });
  };

  const handleLabelChange = (value: string) => {
    updateNode(selectedNode.id, { label: value });
  };

  const handleDescriptionChange = (value: string) => {
    updateNode(selectedNode.id, { description: value });
  };

  return (
    <div className="w-80 border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex flex-col">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
        <h3 className="font-semibold text-slate-900 dark:text-white">
          Configure Node
        </h3>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => selectNode(null)}
          className="h-8 w-8"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Node Type Badge */}
        <div
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium"
          style={{
            backgroundColor: `${config.color}20`,
            color: config.color
          }}
        >
          {config.label}
        </div>

        {/* Label */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Display Label
          </label>
          <Input
            value={selectedNode.data.label}
            onChange={(e) => handleLabelChange(e.target.value)}
            placeholder="Enter node label"
          />
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Description
          </label>
          <Input
            value={selectedNode.data.description || ''}
            onChange={(e) => handleDescriptionChange(e.target.value)}
            placeholder="Optional description"
          />
        </div>

        {/* Node-specific inputs */}
        {config.inputs.length > 0 && (
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300 border-t border-slate-200 dark:border-slate-700 pt-4">
              Configuration
            </h4>
            {config.inputs.map((input) => (
              <div key={input.key} className="space-y-2">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  {input.label}
                </label>
                {input.type === 'textarea' ? (
                  <Textarea
                    value={(selectedNode.data.config[input.key] as string) || ''}
                    onChange={(e) => handleInputChange(input.key, e.target.value)}
                    placeholder={`Enter ${input.label.toLowerCase()}`}
                    rows={3}
                  />
                ) : input.type === 'select' && input.options ? (
                  <select
                    value={(selectedNode.data.config[input.key] as string) || ''}
                    onChange={(e) => handleInputChange(input.key, e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="">Select {input.label}</option>
                    {input.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    value={(selectedNode.data.config[input.key] as string) || ''}
                    onChange={(e) => handleInputChange(input.key, e.target.value)}
                    placeholder={`Enter ${input.label.toLowerCase()}`}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Button */}
      {!isStartOrEnd && (
        <div className="p-4 border-t border-slate-200 dark:border-slate-700">
          <Button
            variant="destructive"
            className="w-full"
            onClick={() => removeNode(selectedNode.id)}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Node
          </Button>
        </div>
      )}
    </div>
  );
}
