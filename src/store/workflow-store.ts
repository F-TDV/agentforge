import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WorkflowNode, WorkflowEdge, NodeType, Agent, ChatMessage } from '@/types';
import { generateId } from '@/lib/utils';

interface WorkflowState {
  // Agent info
  agentId: string | null;
  agentName: string;
  agentDescription: string;
  systemPrompt: string;
  isPublic: boolean;
  category: string;
  icon: string;

  // Workflow nodes and edges
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];

  // Selected node for editing
  selectedNodeId: string | null;

  // Chat preview
  chatMessages: ChatMessage[];
  isExecuting: boolean;

  // Actions
  setAgentInfo: (info: Partial<{
    agentId: string | null;
    agentName: string;
    agentDescription: string;
    systemPrompt: string;
    isPublic: boolean;
    category: string;
    icon: string;
  }>) => void;
  addNode: (type: NodeType, position: { x: number; y: number }) => string;
  updateNode: (id: string, data: Partial<WorkflowNode['data']>) => void;
  removeNode: (id: string) => void;
  setNodes: (nodes: WorkflowNode[]) => void;
  addEdge: (edge: Omit<WorkflowEdge, 'id'>) => void;
  removeEdge: (id: string) => void;
  setEdges: (edges: WorkflowEdge[]) => void;
  selectNode: (id: string | null) => void;
  addChatMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChat: () => void;
  setIsExecuting: (isExecuting: boolean) => void;
  loadAgent: (agent: Agent) => void;
  resetWorkflow: () => void;
}

const initialNodes: WorkflowNode[] = [
  {
    id: 'start-1',
    type: 'start',
    position: { x: 250, y: 50 },
    data: { label: 'Start', config: {} }
  }
];

export const useWorkflowStore = create<WorkflowState>()(
  persist(
    (set, get) => ({
      agentId: null,
      agentName: 'New Agent',
      agentDescription: '',
      systemPrompt: 'You are a helpful AI assistant.',
      isPublic: false,
      category: 'custom',
      icon: 'bot',
      nodes: initialNodes,
      edges: [],
      selectedNodeId: null,
      chatMessages: [],
      isExecuting: false,

      setAgentInfo: (info) => set((state) => ({ ...state, ...info })),

      addNode: (type, position) => {
        const id = `${type}-${generateId()}`;
        const newNode: WorkflowNode = {
          id,
          type,
          position,
          data: {
            label: type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
            config: {},
            description: ''
          }
        };
        set((state) => ({ nodes: [...state.nodes, newNode] }));
        return id;
      },

      updateNode: (id, data) => {
        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.id === id ? { ...node, data: { ...node.data, ...data } } : node
          )
        }));
      },

      removeNode: (id) => {
        set((state) => ({
          nodes: state.nodes.filter((node) => node.id !== id),
          edges: state.edges.filter((edge) => edge.source !== id && edge.target !== id),
          selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId
        }));
      },

      setNodes: (nodes) => set({ nodes }),

      addEdge: (edge) => {
        const id = `edge-${generateId()}`;
        set((state) => ({ edges: [...state.edges, { ...edge, id }] }));
      },

      removeEdge: (id) => {
        set((state) => ({ edges: state.edges.filter((edge) => edge.id !== id) }));
      },

      setEdges: (edges) => set({ edges }),

      selectNode: (id) => set({ selectedNodeId: id }),

      addChatMessage: (message) => {
        const newMessage: ChatMessage = {
          ...message,
          id: generateId(),
          timestamp: new Date().toISOString()
        };
        set((state) => ({ chatMessages: [...state.chatMessages, newMessage] }));
      },

      clearChat: () => set({ chatMessages: [] }),

      setIsExecuting: (isExecuting) => set({ isExecuting }),

      loadAgent: (agent) => {
        set({
          agentId: agent.id,
          agentName: agent.name,
          agentDescription: agent.description,
          systemPrompt: agent.systemPrompt,
          isPublic: agent.isPublic,
          category: agent.category,
          icon: agent.icon,
          nodes: agent.workflow.nodes,
          edges: agent.workflow.edges,
          selectedNodeId: null,
          chatMessages: []
        });
      },

      resetWorkflow: () => {
        set({
          agentId: null,
          agentName: 'New Agent',
          agentDescription: '',
          systemPrompt: 'You are a helpful AI assistant.',
          isPublic: false,
          category: 'custom',
          icon: 'bot',
          nodes: initialNodes,
          edges: [],
          selectedNodeId: null,
          chatMessages: [],
          isExecuting: false
        });
      }
    }),
    {
      name: 'agentforge-workflow',
      partialize: (state) => ({
        agentId: state.agentId,
        agentName: state.agentName,
        agentDescription: state.agentDescription,
        systemPrompt: state.systemPrompt,
        isPublic: state.isPublic,
        category: state.category,
        icon: state.icon,
        nodes: state.nodes,
        edges: state.edges
      })
    }
  )
);
