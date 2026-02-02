import { Agent, Workflow } from '@/types';

// Meeting Scheduler Agent Workflow
const meetingSchedulerWorkflow: Workflow = {
  nodes: [
    {
      id: 'start-1',
      type: 'start',
      position: { x: 250, y: 50 },
      data: { label: 'Start', config: {} }
    },
    {
      id: 'wait-1',
      type: 'wait_response',
      position: { x: 250, y: 150 },
      data: {
        label: 'Get Meeting Details',
        config: {
          prompt: 'What meeting would you like to schedule? Please provide the topic and preferred participants.'
        },
        description: 'Collect meeting info'
      }
    },
    {
      id: 'calendar-1',
      type: 'check_calendar',
      position: { x: 250, y: 270 },
      data: {
        label: 'Check Availability',
        config: {
          calendarId: 'primary',
          dateRange: 'next 7 days'
        },
        description: 'Find open slots'
      }
    },
    {
      id: 'decision-1',
      type: 'make_decision',
      position: { x: 250, y: 390 },
      data: {
        label: 'Slots Available?',
        config: {
          condition: 'availableSlots.length > 0',
          trueLabel: 'Yes',
          falseLabel: 'No'
        },
        description: 'Check for openings'
      }
    },
    {
      id: 'email-1',
      type: 'send_email',
      position: { x: 100, y: 510 },
      data: {
        label: 'Send Invite',
        config: {
          subject: 'Meeting Request: {{topic}}',
          body: 'You are invited to a meeting about {{topic}} at {{selectedTime}}'
        },
        description: 'Email participants'
      }
    },
    {
      id: 'slack-1',
      type: 'send_slack',
      position: { x: 400, y: 510 },
      data: {
        label: 'Notify No Slots',
        config: {
          channel: '#scheduling',
          message: 'Unable to find available time slots for the meeting'
        },
        description: 'Alert team'
      }
    },
    {
      id: 'end-1',
      type: 'end',
      position: { x: 250, y: 630 },
      data: { label: 'End', config: {} }
    }
  ],
  edges: [
    { id: 'e1', source: 'start-1', target: 'wait-1' },
    { id: 'e2', source: 'wait-1', target: 'calendar-1' },
    { id: 'e3', source: 'calendar-1', target: 'decision-1' },
    { id: 'e4', source: 'decision-1', target: 'email-1', sourceHandle: 'true' },
    { id: 'e5', source: 'decision-1', target: 'slack-1', sourceHandle: 'false' },
    { id: 'e6', source: 'email-1', target: 'end-1' },
    { id: 'e7', source: 'slack-1', target: 'end-1' }
  ]
};

// Research Assistant Agent Workflow
const researchAssistantWorkflow: Workflow = {
  nodes: [
    {
      id: 'start-1',
      type: 'start',
      position: { x: 250, y: 50 },
      data: { label: 'Start', config: {} }
    },
    {
      id: 'wait-1',
      type: 'wait_response',
      position: { x: 250, y: 150 },
      data: {
        label: 'Get Research Topic',
        config: {
          prompt: 'What topic would you like me to research?'
        },
        description: 'Collect topic'
      }
    },
    {
      id: 'search-1',
      type: 'search_web',
      position: { x: 250, y: 270 },
      data: {
        label: 'Search Web',
        config: {
          query: '{{topic}}',
          maxResults: '10'
        },
        description: 'Find information'
      }
    },
    {
      id: 'search-2',
      type: 'search_web',
      position: { x: 250, y: 390 },
      data: {
        label: 'Deep Dive',
        config: {
          query: '{{topic}} research papers analysis',
          maxResults: '5'
        },
        description: 'Academic sources'
      }
    },
    {
      id: 'wait-2',
      type: 'wait_response',
      position: { x: 250, y: 510 },
      data: {
        label: 'Present Findings',
        config: {
          prompt: 'Here is what I found about {{topic}}. Would you like me to email this summary or explore any specific area further?'
        },
        description: 'Share results'
      }
    },
    {
      id: 'decision-1',
      type: 'make_decision',
      position: { x: 250, y: 630 },
      data: {
        label: 'Email Summary?',
        config: {
          condition: 'userWantsEmail',
          trueLabel: 'Yes',
          falseLabel: 'No'
        },
        description: 'Check preference'
      }
    },
    {
      id: 'email-1',
      type: 'send_email',
      position: { x: 100, y: 750 },
      data: {
        label: 'Send Summary',
        config: {
          subject: 'Research Summary: {{topic}}',
          body: '{{researchSummary}}'
        },
        description: 'Email report'
      }
    },
    {
      id: 'end-1',
      type: 'end',
      position: { x: 250, y: 870 },
      data: { label: 'End', config: {} }
    }
  ],
  edges: [
    { id: 'e1', source: 'start-1', target: 'wait-1' },
    { id: 'e2', source: 'wait-1', target: 'search-1' },
    { id: 'e3', source: 'search-1', target: 'search-2' },
    { id: 'e4', source: 'search-2', target: 'wait-2' },
    { id: 'e5', source: 'wait-2', target: 'decision-1' },
    { id: 'e6', source: 'decision-1', target: 'email-1', sourceHandle: 'true' },
    { id: 'e7', source: 'decision-1', target: 'end-1', sourceHandle: 'false' },
    { id: 'e8', source: 'email-1', target: 'end-1' }
  ]
};

// Support Bot Agent Workflow
const supportBotWorkflow: Workflow = {
  nodes: [
    {
      id: 'start-1',
      type: 'start',
      position: { x: 250, y: 50 },
      data: { label: 'Start', config: {} }
    },
    {
      id: 'wait-1',
      type: 'wait_response',
      position: { x: 250, y: 150 },
      data: {
        label: 'Greet & Ask',
        config: {
          prompt: 'Hello! How can I help you today? Please describe your issue or question.'
        },
        description: 'Initial greeting'
      }
    },
    {
      id: 'search-1',
      type: 'search_web',
      position: { x: 250, y: 270 },
      data: {
        label: 'Search Knowledge Base',
        config: {
          query: 'FAQ {{userQuestion}}',
          maxResults: '5'
        },
        description: 'Find answers'
      }
    },
    {
      id: 'decision-1',
      type: 'make_decision',
      position: { x: 250, y: 390 },
      data: {
        label: 'Found Answer?',
        config: {
          condition: 'confidenceScore > 0.7',
          trueLabel: 'Yes',
          falseLabel: 'No'
        },
        description: 'Check confidence'
      }
    },
    {
      id: 'wait-2',
      type: 'wait_response',
      position: { x: 100, y: 510 },
      data: {
        label: 'Provide Answer',
        config: {
          prompt: 'Based on our documentation: {{answer}}. Did this resolve your issue?'
        },
        description: 'Share solution'
      }
    },
    {
      id: 'slack-1',
      type: 'send_slack',
      position: { x: 400, y: 510 },
      data: {
        label: 'Escalate to Human',
        config: {
          channel: '#support-escalations',
          message: 'Customer needs human assistance. Issue: {{userQuestion}}'
        },
        description: 'Alert support team'
      }
    },
    {
      id: 'decision-2',
      type: 'make_decision',
      position: { x: 100, y: 630 },
      data: {
        label: 'Issue Resolved?',
        config: {
          condition: 'userSatisfied',
          trueLabel: 'Yes',
          falseLabel: 'No'
        },
        description: 'Check satisfaction'
      }
    },
    {
      id: 'email-1',
      type: 'send_email',
      position: { x: 250, y: 750 },
      data: {
        label: 'Send Follow-up',
        config: {
          subject: 'Support Ticket Summary',
          body: 'Thank you for contacting support. Here is a summary of your issue and resolution.'
        },
        description: 'Confirmation email'
      }
    },
    {
      id: 'end-1',
      type: 'end',
      position: { x: 250, y: 870 },
      data: { label: 'End', config: {} }
    }
  ],
  edges: [
    { id: 'e1', source: 'start-1', target: 'wait-1' },
    { id: 'e2', source: 'wait-1', target: 'search-1' },
    { id: 'e3', source: 'search-1', target: 'decision-1' },
    { id: 'e4', source: 'decision-1', target: 'wait-2', sourceHandle: 'true' },
    { id: 'e5', source: 'decision-1', target: 'slack-1', sourceHandle: 'false' },
    { id: 'e6', source: 'wait-2', target: 'decision-2' },
    { id: 'e7', source: 'slack-1', target: 'email-1' },
    { id: 'e8', source: 'decision-2', target: 'email-1', sourceHandle: 'true' },
    { id: 'e9', source: 'decision-2', target: 'slack-1', sourceHandle: 'false' },
    { id: 'e10', source: 'email-1', target: 'end-1' }
  ]
};

// Onboarding Assistant Agent Workflow
const onboardingAssistantWorkflow: Workflow = {
  nodes: [
    {
      id: 'start-1',
      type: 'start',
      position: { x: 250, y: 50 },
      data: { label: 'Start', config: {} }
    },
    {
      id: 'wait-1',
      type: 'wait_response',
      position: { x: 250, y: 150 },
      data: {
        label: 'Welcome Message',
        config: {
          prompt: "Welcome to AgentForge! 👋 I'm your onboarding assistant. What would you like to learn about? (1) Building your first agent (2) Understanding node types (3) Publishing to marketplace (4) Getting help"
        },
        description: 'Initial greeting'
      }
    },
    {
      id: 'decision-1',
      type: 'make_decision',
      position: { x: 250, y: 280 },
      data: {
        label: 'Topic Selection',
        config: {
          condition: 'selectedTopic',
          trueLabel: 'Building',
          falseLabel: 'Other'
        },
        description: 'Route by choice'
      }
    },
    {
      id: 'wait-2',
      type: 'wait_response',
      position: { x: 100, y: 400 },
      data: {
        label: 'Building Guide',
        config: {
          prompt: "Great choice! Here's how to build your first agent:\n\n1. Start with the Start node (already added)\n2. Drag nodes from the palette on the left\n3. Connect nodes by dragging between handles\n4. Configure each node by clicking on it\n5. Test in the preview panel\n\nWant me to explain any node type in detail?"
        },
        description: 'Building tutorial'
      }
    },
    {
      id: 'search-1',
      type: 'search_web',
      position: { x: 400, y: 400 },
      data: {
        label: 'Search Docs',
        config: {
          query: 'AgentForge {{userQuestion}}',
          maxResults: '3'
        },
        description: 'Find relevant docs'
      }
    },
    {
      id: 'wait-3',
      type: 'wait_response',
      position: { x: 250, y: 520 },
      data: {
        label: 'Continue Learning',
        config: {
          prompt: 'Would you like to explore another topic or start building your agent?'
        },
        description: 'Next steps'
      }
    },
    {
      id: 'decision-2',
      type: 'make_decision',
      position: { x: 250, y: 640 },
      data: {
        label: 'Continue?',
        config: {
          condition: 'wantsToContinue',
          trueLabel: 'More Help',
          falseLabel: 'Start Building'
        },
        description: 'Check preference'
      }
    },
    {
      id: 'end-1',
      type: 'end',
      position: { x: 250, y: 760 },
      data: { label: 'End', config: {} }
    }
  ],
  edges: [
    { id: 'e1', source: 'start-1', target: 'wait-1' },
    { id: 'e2', source: 'wait-1', target: 'decision-1' },
    { id: 'e3', source: 'decision-1', target: 'wait-2', sourceHandle: 'true' },
    { id: 'e4', source: 'decision-1', target: 'search-1', sourceHandle: 'false' },
    { id: 'e5', source: 'wait-2', target: 'wait-3' },
    { id: 'e6', source: 'search-1', target: 'wait-3' },
    { id: 'e7', source: 'wait-3', target: 'decision-2' },
    { id: 'e8', source: 'decision-2', target: 'wait-1', sourceHandle: 'true' },
    { id: 'e9', source: 'decision-2', target: 'end-1', sourceHandle: 'false' }
  ]
};

export const EXAMPLE_AGENTS: Agent[] = [
  {
    id: 'agent-meeting-scheduler',
    name: 'Meeting Scheduler',
    description: 'Finds mutual availability across calendars and automatically books meetings with participants. Handles scheduling conflicts and sends calendar invites.',
    workflow: meetingSchedulerWorkflow,
    systemPrompt: 'You are a helpful meeting scheduling assistant. Help users find the best times for meetings by checking calendar availability, suggesting optimal slots, and sending invites to all participants.',
    userId: 'system',
    isPublic: true,
    slug: 'meeting-scheduler',
    icon: 'calendar',
    category: 'productivity',
    usageCount: 1247,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-20T14:30:00Z'
  },
  {
    id: 'agent-research-assistant',
    name: 'Research Assistant',
    description: 'Takes any topic, searches multiple sources for relevant information, and compiles a comprehensive summary with key findings and sources cited.',
    workflow: researchAssistantWorkflow,
    systemPrompt: 'You are a thorough research assistant. When given a topic, search for relevant information from multiple sources, analyze the findings, and present a well-organized summary with citations.',
    userId: 'system',
    isPublic: true,
    slug: 'research-assistant',
    icon: 'search',
    category: 'research',
    usageCount: 892,
    createdAt: '2024-01-10T09:00:00Z',
    updatedAt: '2024-01-18T11:15:00Z'
  },
  {
    id: 'agent-support-bot',
    name: 'Support Bot',
    description: 'Answers frequently asked questions from your knowledge base. Automatically escalates complex issues to human support agents when needed.',
    workflow: supportBotWorkflow,
    systemPrompt: 'You are a helpful customer support agent. Answer questions accurately based on the knowledge base. If you cannot find an answer or the customer is frustrated, escalate to a human agent.',
    userId: 'system',
    isPublic: true,
    slug: 'support-bot',
    icon: 'message-square',
    category: 'support',
    usageCount: 2156,
    createdAt: '2024-01-05T08:00:00Z',
    updatedAt: '2024-01-19T16:45:00Z'
  },
  {
    id: 'agent-onboarding-assistant',
    name: 'Onboarding Assistant',
    description: 'Helps new AgentForge users learn the platform. Provides interactive tutorials on building agents, understanding node types, and publishing to the marketplace.',
    workflow: onboardingAssistantWorkflow,
    systemPrompt: 'You are the AgentForge onboarding assistant. Help new users learn how to build AI agents using the visual workflow builder. Be friendly, patient, and provide step-by-step guidance.',
    userId: 'system',
    isPublic: true,
    slug: 'onboarding-assistant',
    icon: 'sparkles',
    category: 'support',
    usageCount: 3421,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-20T10:00:00Z'
  }
];

export function getAgentBySlug(slug: string): Agent | undefined {
  return EXAMPLE_AGENTS.find((agent) => agent.slug === slug);
}

export function getAgentById(id: string): Agent | undefined {
  return EXAMPLE_AGENTS.find((agent) => agent.id === id);
}

export function getFeaturedAgents(): Agent[] {
  return EXAMPLE_AGENTS.filter((agent) => agent.isPublic);
}

export function getAgentsByCategory(category: string): Agent[] {
  return EXAMPLE_AGENTS.filter((agent) => agent.category === category && agent.isPublic);
}
