'use client';

import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { NODE_CONFIGS, NodeType } from '@/types';
import {
  Play,
  Flag,
  Mail,
  Calendar,
  Search,
  MessageSquare,
  Clock,
  GitBranch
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

interface WorkflowNodeData {
  label: string;
  config: Record<string, unknown>;
  description?: string;
  isSelected?: boolean;
}

function WorkflowNodeComponent({ data, type }: NodeProps<WorkflowNodeData>) {
  const nodeType = type as NodeType;
  const config = NODE_CONFIGS[nodeType];
  const Icon = iconMap[config?.icon || 'play'];

  const isStart = nodeType === 'start';
  const isEnd = nodeType === 'end';
  const isDecision = nodeType === 'make_decision';

  return (
    <div
      className={cn(
        'relative min-w-[160px] rounded-xl border-2 bg-white p-3 shadow-lg transition-all duration-200 dark:bg-slate-800',
        data.isSelected
          ? 'border-violet-500 shadow-violet-500/25 scale-105'
          : 'border-slate-200 dark:border-slate-700 hover:border-violet-300 hover:shadow-xl'
      )}
    >
      {/* Input Handle */}
      {!isStart && (
        <Handle
          type="target"
          position={Position.Top}
          className="!w-3 !h-3 !bg-violet-500 !border-2 !border-white"
        />
      )}

      <div className="flex items-center gap-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${config?.color}20` }}
        >
          <Icon className="h-5 w-5" style={{ color: config?.color }} />
        </div>
        <div>
          <div className="font-medium text-slate-900 dark:text-white text-sm">
            {data.label}
          </div>
          {data.description && (
            <div className="text-xs text-slate-500 dark:text-slate-400 max-w-[120px] truncate">
              {data.description}
            </div>
          )}
        </div>
      </div>

      {/* Output Handle(s) */}
      {!isEnd && !isDecision && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="!w-3 !h-3 !bg-violet-500 !border-2 !border-white"
        />
      )}

      {/* Decision node has two outputs */}
      {isDecision && (
        <>
          <Handle
            type="source"
            position={Position.Bottom}
            id="true"
            className="!w-3 !h-3 !bg-emerald-500 !border-2 !border-white !left-[30%]"
          />
          <Handle
            type="source"
            position={Position.Bottom}
            id="false"
            className="!w-3 !h-3 !bg-red-500 !border-2 !border-white !left-[70%]"
          />
          <div className="flex justify-between mt-2 text-[10px] text-slate-400 px-2">
            <span className="text-emerald-500">Yes</span>
            <span className="text-red-500">No</span>
          </div>
        </>
      )}
    </div>
  );
}

export const WorkflowNode = memo(WorkflowNodeComponent);
