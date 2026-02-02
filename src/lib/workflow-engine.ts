import { Workflow, WorkflowNode, WorkflowEdge, NodeType } from '@/types';

export interface ExecutionContext {
  variables: Record<string, unknown>;
  messages: { role: 'user' | 'assistant' | 'system'; content: string }[];
  currentNodeId: string | null;
  status: 'running' | 'waiting_input' | 'completed' | 'error';
  error?: string;
  actions: ExecutedAction[];
}

export interface ExecutedAction {
  nodeId: string;
  nodeType: NodeType;
  label: string;
  result: unknown;
  timestamp: string;
}

export interface NodeExecutionResult {
  success: boolean;
  output?: unknown;
  nextNodeId?: string | null;
  waitForInput?: boolean;
  response?: string;
}

// Find the start node in a workflow
export function findStartNode(workflow: Workflow): WorkflowNode | undefined {
  return workflow.nodes.find((n) => n.type === 'start');
}

// Find outgoing edges from a node
export function findOutgoingEdges(workflow: Workflow, nodeId: string): WorkflowEdge[] {
  return workflow.edges.filter((e) => e.source === nodeId);
}

// Find the next node(s) from current node
export function findNextNodes(
  workflow: Workflow,
  nodeId: string,
  sourceHandle?: string
): WorkflowNode[] {
  const edges = findOutgoingEdges(workflow, nodeId);
  const relevantEdges = sourceHandle
    ? edges.filter((e) => e.sourceHandle === sourceHandle)
    : edges;

  return relevantEdges
    .map((e) => workflow.nodes.find((n) => n.id === e.target))
    .filter((n): n is WorkflowNode => n !== undefined);
}

// Execute a single node
export async function executeNode(
  node: WorkflowNode,
  context: ExecutionContext,
  userInput?: string
): Promise<NodeExecutionResult> {
  const config = node.data.config;

  switch (node.type) {
    case 'start':
      return { success: true, output: 'Workflow started' };

    case 'end':
      return {
        success: true,
        output: 'Workflow completed',
        nextNodeId: null,
        response: 'Task completed successfully!'
      };

    case 'wait_response': {
      if (!userInput) {
        // First time hitting this node - ask for input
        const prompt = interpolateVariables(
          (config.prompt as string) || 'Please provide your input:',
          context.variables
        );
        return {
          success: true,
          waitForInput: true,
          response: prompt
        };
      }
      // User provided input - store it and continue
      context.variables['userInput'] = userInput;
      context.variables['lastResponse'] = userInput;
      return { success: true, output: userInput };
    }

    case 'send_email': {
      const to = interpolateVariables((config.to as string) || '', context.variables);
      const subject = interpolateVariables((config.subject as string) || '', context.variables);
      const body = interpolateVariables((config.body as string) || '', context.variables);

      // Simulate sending email
      const result = await simulateSendEmail(to, subject, body);
      return {
        success: true,
        output: result,
        response: `📧 Email sent to ${to}\nSubject: ${subject}`
      };
    }

    case 'check_calendar': {
      const calendarId = (config.calendarId as string) || 'primary';
      const dateRange = (config.dateRange as string) || 'next 7 days';

      // Simulate checking calendar
      const result = await simulateCheckCalendar(calendarId, dateRange);
      context.variables['availableSlots'] = result.slots;
      context.variables['calendarResult'] = result;

      return {
        success: true,
        output: result,
        response: `📅 Found ${result.slots.length} available time slots:\n${result.slots.map((s: string) => `• ${s}`).join('\n')}`
      };
    }

    case 'search_web': {
      const query = interpolateVariables((config.query as string) || '', context.variables);
      const maxResults = parseInt((config.maxResults as string) || '5');

      // Simulate web search
      const result = await simulateWebSearch(query, maxResults);
      context.variables['searchResults'] = result.results;
      context.variables['searchQuery'] = query;

      return {
        success: true,
        output: result,
        response: `🔍 Search results for "${query}":\n${result.results.map((r: { title: string; snippet: string }, i: number) => `${i + 1}. ${r.title}\n   ${r.snippet}`).join('\n\n')}`
      };
    }

    case 'send_slack': {
      const channel = interpolateVariables((config.channel as string) || '', context.variables);
      const message = interpolateVariables((config.message as string) || '', context.variables);

      // Simulate sending Slack message
      const result = await simulateSendSlack(channel, message);
      return {
        success: true,
        output: result,
        response: `💬 Message sent to ${channel}`
      };
    }

    case 'make_decision': {
      const condition = (config.condition as string) || '';

      // Evaluate the condition based on context
      const result = evaluateCondition(condition, context);
      context.variables['decisionResult'] = result;

      return {
        success: true,
        output: { condition, result },
        // Return which handle to follow
        nextNodeId: result ? 'true' : 'false'
      };
    }

    default:
      return { success: false, output: `Unknown node type: ${node.type}` };
  }
}

// Interpolate variables in a string like "Hello {{name}}"
function interpolateVariables(template: string, variables: Record<string, unknown>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    return variables[key] !== undefined ? String(variables[key]) : `{{${key}}}`;
  });
}

// Evaluate a simple condition
function evaluateCondition(condition: string, context: ExecutionContext): boolean {
  const vars = context.variables;

  // Simple condition evaluation
  if (condition.includes('availableSlots.length > 0')) {
    const slots = vars['availableSlots'] as unknown[];
    return slots && slots.length > 0;
  }
  if (condition.includes('confidenceScore > 0.7')) {
    return Math.random() > 0.3; // Simulate confidence
  }
  if (condition.includes('userWantsEmail')) {
    const input = (vars['lastResponse'] as string)?.toLowerCase() || '';
    return input.includes('email') || input.includes('yes') || input.includes('send');
  }
  if (condition.includes('userSatisfied')) {
    const input = (vars['lastResponse'] as string)?.toLowerCase() || '';
    return input.includes('yes') || input.includes('thank') || input.includes('great') || input.includes('solved');
  }
  if (condition.includes('wantsToContinue')) {
    const input = (vars['lastResponse'] as string)?.toLowerCase() || '';
    return input.includes('more') || input.includes('another') || input.includes('yes') || input.includes('help');
  }
  if (condition.includes('selectedTopic')) {
    const input = (vars['lastResponse'] as string)?.toLowerCase() || '';
    return input.includes('1') || input.includes('build') || input.includes('first');
  }

  // Default: random for demo
  return Math.random() > 0.5;
}

// Simulated service functions
async function simulateSendEmail(to: string, subject: string, body: string): Promise<{ sent: boolean; messageId: string }> {
  await delay(500);
  return {
    sent: true,
    messageId: `msg_${Date.now()}`
  };
}

async function simulateCheckCalendar(calendarId: string, dateRange: string): Promise<{ slots: string[] }> {
  await delay(700);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const slots = [
    `Tomorrow at 10:00 AM`,
    `Tomorrow at 2:00 PM`,
    `${getDayName(2)} at 11:00 AM`,
    `${getDayName(3)} at 3:00 PM`,
    `${getDayName(4)} at 9:00 AM`
  ];

  return { slots: slots.slice(0, 3 + Math.floor(Math.random() * 3)) };
}

async function simulateWebSearch(query: string, maxResults: number): Promise<{ results: { title: string; snippet: string; url: string }[] }> {
  await delay(800);

  // Generate contextual fake results based on query
  const results = [];
  const topics = query.toLowerCase().split(' ').filter(w => w.length > 3);

  for (let i = 0; i < Math.min(maxResults, 5); i++) {
    results.push({
      title: `${capitalize(topics[0] || 'Result')} - ${['Guide', 'Overview', 'Analysis', 'Research', 'Study'][i]}`,
      snippet: `Comprehensive information about ${query}. This source provides detailed insights and analysis on the topic...`,
      url: `https://example.com/${topics[0] || 'result'}/${i + 1}`
    });
  }

  return { results };
}

async function simulateSendSlack(channel: string, message: string): Promise<{ sent: boolean; ts: string }> {
  await delay(400);
  return {
    sent: true,
    ts: `${Date.now()}.000000`
  };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getDayName(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toLocaleDateString('en-US', { weekday: 'long' });
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Main workflow executor class
export class WorkflowExecutor {
  private workflow: Workflow;
  private context: ExecutionContext;
  private systemPrompt: string;

  constructor(workflow: Workflow, systemPrompt: string) {
    this.workflow = workflow;
    this.systemPrompt = systemPrompt;
    this.context = {
      variables: {},
      messages: [{ role: 'system', content: systemPrompt }],
      currentNodeId: null,
      status: 'running',
      actions: []
    };
  }

  getContext(): ExecutionContext {
    return this.context;
  }

  async start(): Promise<string> {
    const startNode = findStartNode(this.workflow);
    if (!startNode) {
      return "Error: No start node found in workflow.";
    }

    this.context.currentNodeId = startNode.id;
    return this.continueExecution();
  }

  async processUserInput(input: string): Promise<string> {
    this.context.messages.push({ role: 'user', content: input });
    this.context.variables['userInput'] = input;
    this.context.variables['lastResponse'] = input;

    if (this.context.status === 'waiting_input' && this.context.currentNodeId) {
      // Continue from the wait node
      return this.continueExecution(input);
    }

    // If not waiting, start from beginning or continue
    if (!this.context.currentNodeId) {
      return this.start();
    }

    return this.continueExecution(input);
  }

  private async continueExecution(userInput?: string): Promise<string> {
    const responses: string[] = [];
    let iterations = 0;
    const maxIterations = 20; // Prevent infinite loops

    while (this.context.currentNodeId && iterations < maxIterations) {
      iterations++;

      const currentNode = this.workflow.nodes.find(
        (n) => n.id === this.context.currentNodeId
      );

      if (!currentNode) {
        this.context.status = 'error';
        this.context.error = 'Node not found';
        break;
      }

      // Execute the current node
      const result = await executeNode(currentNode, this.context, userInput);
      userInput = undefined; // Only use input once

      // Record the action
      this.context.actions.push({
        nodeId: currentNode.id,
        nodeType: currentNode.type,
        label: currentNode.data.label,
        result: result.output,
        timestamp: new Date().toISOString()
      });

      // Add response if any
      if (result.response) {
        responses.push(result.response);
      }

      // Check if we need to wait for input
      if (result.waitForInput) {
        this.context.status = 'waiting_input';
        break;
      }

      // Find the next node
      if (result.nextNodeId === null) {
        // End of workflow
        this.context.status = 'completed';
        this.context.currentNodeId = null;
        break;
      }

      // For decision nodes, nextNodeId contains the handle to follow ('true' or 'false')
      let nextNodes: WorkflowNode[];
      if (currentNode.type === 'make_decision' && typeof result.nextNodeId === 'string') {
        nextNodes = findNextNodes(this.workflow, currentNode.id, result.nextNodeId);
      } else {
        nextNodes = findNextNodes(this.workflow, currentNode.id);
      }

      if (nextNodes.length === 0) {
        // No more nodes - end
        this.context.status = 'completed';
        this.context.currentNodeId = null;
        break;
      }

      // Move to the next node
      this.context.currentNodeId = nextNodes[0].id;
      this.context.status = 'running';
    }

    const response = responses.join('\n\n') || "Processing...";
    this.context.messages.push({ role: 'assistant', content: response });

    return response;
  }

  reset(): void {
    this.context = {
      variables: {},
      messages: [{ role: 'system', content: this.systemPrompt }],
      currentNodeId: null,
      status: 'running',
      actions: []
    };
  }
}
