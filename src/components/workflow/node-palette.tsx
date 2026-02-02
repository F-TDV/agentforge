'use client';

import React from 'react';
import { NODE_CONFIGS, NodeType } from '@/types';
import {
  Play,
  Flag,
  Mail,
  Calendar,
  Search,
  MessageSquare,
  Clock,
  GitBranch,
  GripVertical
} from 'lucide-react';
import { cn } from '@/lib/utils';

const iconMap: Record<string, React.ElementType> = {
  play: Play,
  flag: Flag,
  mail: Mail,
  calendar: Calendar,
  search: Search,
  'message-square': MessageSquare,
  clock: Clock,
  'git-branch': GitBranch
};

const availableNodes: NodeType[] = [
  'send_email',
  'check_calendar',
  'search_web',
  'send_slack',
  'wait_response',
  'make_decision',
  'end'
];

export function NodePalette() {
  const onDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="w-64 border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 overflow-y-auto">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
        Node Types
      </h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
        Drag and drop nodes onto the canvas to build your workflow
      </p>

      <div className="space-y-2">
        {availableNodes.map((nodeType) => {
          const config = NODE_CONFIGS[nodeType];
          const Icon = iconMap[config.icon];

          return (
            <div
              key={nodeType}
              draggable
              onDragStart={(e) => onDragStart(e, nodeType)}
              className={cn(
                'flex items-center gap-3 p-3 rounded-xl border-2 border-slate-200 dark:border-slate-700',
                'bg-white dark:bg-slate-800 cursor-grab active:cursor-grabbing',
                'hover:border-violet-300 hover:shadow-md transition-all duration-200',
                'group'
              )}
            >
              <GripVertical className="h-4 w-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div
                className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
                style={{ backgroundColor: `${config.color}20` }}
              >
                <Icon className="h-4 w-4" style={{ color: config.color }} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-sm text-slate-900 dark:text-white">
                  {config.label}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {config.description}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-900/20 dark:to-indigo-900/20 border border-violet-200 dark:border-violet-800">
        <h4 className="text-sm font-medium text-violet-900 dark:text-violet-100 mb-2">
          Pro Tip
        </h4>
        <p className="text-xs text-violet-700 dark:text-violet-300">
          Connect nodes by dragging from a node&apos;s output handle to another node&apos;s input handle.
        </p>
      </div>
    </div>
  );
}
