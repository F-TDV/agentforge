export type NodeType =
  | 'send_email'
  | 'check_calendar'
  | 'search_web'
  | 'send_slack'
  | 'wait_response'
  | 'make_decision'
  | 'start'
  | 'end';

export interface WorkflowNode {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  data: {
    label: string;
    config: Record<string, unknown>;
    description?: string;
  };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  label?: string;
}

export interface Workflow {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  workflow: Workflow;
  systemPrompt: string;
  userId: string;
  isPublic: boolean;
  slug: string;
  icon: string;
  category: AgentCategory;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

export type AgentCategory =
  | 'productivity'
  | 'research'
  | 'support'
  | 'automation'
  | 'communication'
  | 'custom';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  agentId?: string;
}

export interface AgentExecution {
  id: string;
  agentId: string;
  userId?: string;
  messages: ChatMessage[];
  status: 'active' | 'completed' | 'failed';
  createdAt: string;
  updatedAt: string;
}

export interface UsageStats {
  totalAgents: number;
  totalExecutions: number;
  thisMonthExecutions: number;
  popularAgents: { agentId: string; name: string; count: number }[];
}

export const NODE_CONFIGS: Record<NodeType, {
  label: string;
  icon: string;
  color: string;
  description: string;
  inputs: { key: string; label: string; type: 'text' | 'textarea' | 'select'; options?: string[] }[];
}> = {
  start: {
    label: 'Start',
    icon: 'play',
    color: '#22c55e',
    description: 'Entry point for your agent workflow',
    inputs: []
  },
  end: {
    label: 'End',
    icon: 'flag',
    color: '#ef4444',
    description: 'Exit point for your agent workflow',
    inputs: []
  },
  send_email: {
    label: 'Send Email',
    icon: 'mail',
    color: '#3b82f6',
    description: 'Send an email to a specified recipient',
    inputs: [
      { key: 'to', label: 'To', type: 'text' },
      { key: 'subject', label: 'Subject', type: 'text' },
      { key: 'body', label: 'Body', type: 'textarea' }
    ]
  },
  check_calendar: {
    label: 'Check Calendar',
    icon: 'calendar',
    color: '#8b5cf6',
    description: 'Check availability on a calendar',
    inputs: [
      { key: 'calendarId', label: 'Calendar', type: 'text' },
      { key: 'dateRange', label: 'Date Range', type: 'text' }
    ]
  },
  search_web: {
    label: 'Search Web',
    icon: 'search',
    color: '#f59e0b',
    description: 'Search the web for information',
    inputs: [
      { key: 'query', label: 'Search Query', type: 'text' },
      { key: 'maxResults', label: 'Max Results', type: 'text' }
    ]
  },
  send_slack: {
    label: 'Send Slack',
    icon: 'message-square',
    color: '#ec4899',
    description: 'Send a message to Slack',
    inputs: [
      { key: 'channel', label: 'Channel', type: 'text' },
      { key: 'message', label: 'Message', type: 'textarea' }
    ]
  },
  wait_response: {
    label: 'Wait for Response',
    icon: 'clock',
    color: '#06b6d4',
    description: 'Wait for user input before continuing',
    inputs: [
      { key: 'prompt', label: 'Prompt Message', type: 'textarea' },
      { key: 'timeout', label: 'Timeout (seconds)', type: 'text' }
    ]
  },
  make_decision: {
    label: 'Make Decision',
    icon: 'git-branch',
    color: '#14b8a6',
    description: 'Branch based on a condition',
    inputs: [
      { key: 'condition', label: 'Condition', type: 'textarea' },
      { key: 'trueLabel', label: 'If True Label', type: 'text' },
      { key: 'falseLabel', label: 'If False Label', type: 'text' }
    ]
  }
};
