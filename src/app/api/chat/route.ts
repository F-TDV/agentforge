import { NextRequest, NextResponse } from 'next/server';
import { WorkflowExecutor } from '@/lib/workflow-engine';
import { generateAIResponse } from '@/lib/ai-service';
import { Workflow } from '@/types';

// Store active executors by session ID (in production, use Redis or similar)
const executorCache = new Map<string, WorkflowExecutor>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      message,
      sessionId,
      workflow,
      systemPrompt,
      agentName,
      agentDescription,
      reset
    } = body as {
      message: string;
      sessionId: string;
      workflow: Workflow;
      systemPrompt: string;
      agentName: string;
      agentDescription: string;
      reset?: boolean;
    };

    if (!sessionId || !workflow) {
      return NextResponse.json(
        { error: 'Missing required fields: sessionId, workflow' },
        { status: 400 }
      );
    }

    // Get or create executor for this session
    let executor = executorCache.get(sessionId);

    if (!executor || reset) {
      executor = new WorkflowExecutor(workflow, systemPrompt);
      executorCache.set(sessionId, executor);

      // Start the workflow and get initial response
      const initialResponse = await executor.start();

      return NextResponse.json({
        response: initialResponse,
        context: executor.getContext(),
        sessionId
      });
    }

    // Process user message through workflow
    let response: string;
    const context = executor.getContext();

    // Check if workflow has actionable nodes that match the user input
    const hasWorkflowResponse = await processWithWorkflow(executor, message);

    if (hasWorkflowResponse) {
      response = hasWorkflowResponse;
    } else {
      // Fall back to AI response if no specific workflow action
      const capabilities = extractCapabilities(workflow);
      const aiResponse = await generateAIResponse(
        [
          { role: 'system', content: systemPrompt },
          ...context.messages.filter(m => m.role !== 'system'),
          { role: 'user', content: message }
        ],
        {
          name: agentName,
          description: agentDescription,
          systemPrompt,
          capabilities
        }
      );
      response = aiResponse.content;

      // Add to context
      context.messages.push({ role: 'user', content: message });
      context.messages.push({ role: 'assistant', content: response });
    }

    return NextResponse.json({
      response,
      context: executor.getContext(),
      sessionId
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function processWithWorkflow(
  executor: WorkflowExecutor,
  message: string
): Promise<string | null> {
  const context = executor.getContext();

  // If waiting for input, process through workflow
  if (context.status === 'waiting_input') {
    return executor.processUserInput(message);
  }

  // Check for trigger keywords that should use workflow
  const lowerMessage = message.toLowerCase();

  const workflowTriggers = [
    'schedule', 'meeting', 'book', 'calendar',
    'search', 'find', 'research', 'look up',
    'email', 'send', 'message',
    'help', 'support', 'issue', 'problem',
    'start', 'begin', 'let\'s go'
  ];

  const shouldUseWorkflow = workflowTriggers.some(trigger =>
    lowerMessage.includes(trigger)
  );

  if (shouldUseWorkflow && context.status !== 'completed') {
    return executor.processUserInput(message);
  }

  return null;
}

function extractCapabilities(workflow: Workflow): string[] {
  const capabilities: string[] = [];
  const nodeTypeLabels: Record<string, string> = {
    'send_email': 'Send emails and notifications',
    'check_calendar': 'Check calendar availability and schedule meetings',
    'search_web': 'Search the web for information',
    'send_slack': 'Send Slack messages',
    'wait_response': 'Interactive conversations',
    'make_decision': 'Make intelligent decisions'
  };

  const nodeTypes = new Set(workflow.nodes.map(n => n.type));
  nodeTypes.forEach(type => {
    if (nodeTypeLabels[type]) {
      capabilities.push(nodeTypeLabels[type]);
    }
  });

  return capabilities;
}

// Cleanup old sessions periodically (in production, use TTL in Redis)
setInterval(() => {
  const maxAge = 30 * 60 * 1000; // 30 minutes
  const now = Date.now();

  // Simple cleanup - in production track creation time
  if (executorCache.size > 1000) {
    const keysToDelete = Array.from(executorCache.keys()).slice(0, 100);
    keysToDelete.forEach(key => executorCache.delete(key));
  }
}, 5 * 60 * 1000);
