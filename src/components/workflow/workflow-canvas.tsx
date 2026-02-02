'use client';

import React, { useCallback, useRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Connection,
  Node,
  Edge,
  NodeTypes,
  useReactFlow,
  ReactFlowProvider
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useWorkflowStore } from '@/store/workflow-store';
import { WorkflowNode as WorkflowNodeType, NodeType } from '@/types';
import { WorkflowNode } from './workflow-node';
import { NodePalette } from './node-palette';

const nodeTypes: NodeTypes = {
  start: WorkflowNode,
  end: WorkflowNode,
  send_email: WorkflowNode,
  check_calendar: WorkflowNode,
  search_web: WorkflowNode,
  send_slack: WorkflowNode,
  wait_response: WorkflowNode,
  make_decision: WorkflowNode
};

function WorkflowCanvasInner() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const {
    nodes,
    edges,
    setNodes,
    setEdges,
    addNode,
    addEdge,
    selectNode,
    selectedNodeId
  } = useWorkflowStore();

  const onNodesChange = useCallback(
    (changes: { id: string; type: string; position?: { x: number; y: number } }[]) => {
      const updatedNodes = nodes.map((node) => {
        const change = changes.find((c) => c.id === node.id);
        if (change && change.type === 'position' && change.position) {
          return { ...node, position: change.position };
        }
        return node;
      });
      setNodes(updatedNodes);
    },
    [nodes, setNodes]
  );

  const onEdgesChange = useCallback(
    (changes: { id: string; type: string }[]) => {
      const deletedIds = changes
        .filter((c) => c.type === 'remove')
        .map((c) => c.id);
      if (deletedIds.length > 0) {
        setEdges(edges.filter((e) => !deletedIds.includes(e.id)));
      }
    },
    [edges, setEdges]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (connection.source && connection.target) {
        addEdge({
          source: connection.source,
          target: connection.target,
          sourceHandle: connection.sourceHandle || undefined,
          targetHandle: connection.targetHandle || undefined
        });
      }
    },
    [addEdge]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      selectNode(node.id);
    },
    [selectNode]
  );

  const onPaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow') as NodeType;
      if (!type) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY
      });

      addNode(type, position);
    },
    [screenToFlowPosition, addNode]
  );

  // Convert our nodes/edges to ReactFlow format
  const flowNodes: Node[] = nodes.map((node) => ({
    id: node.id,
    type: node.type,
    position: node.position,
    data: { ...node.data, isSelected: node.id === selectedNodeId },
    draggable: true
  }));

  const flowEdges: Edge[] = edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    sourceHandle: edge.sourceHandle,
    targetHandle: edge.targetHandle,
    animated: true,
    style: { stroke: '#8b5cf6', strokeWidth: 2 }
  }));

  return (
    <div className="flex h-full">
      <NodePalette />
      <div ref={reactFlowWrapper} className="flex-1 h-full">
        <ReactFlow
          nodes={flowNodes}
          edges={flowEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          onDragOver={onDragOver}
          onDrop={onDrop}
          nodeTypes={nodeTypes}
          fitView
          className="bg-slate-50 dark:bg-slate-950"
          defaultEdgeOptions={{
            animated: true,
            style: { stroke: '#8b5cf6', strokeWidth: 2 }
          }}
        >
          <Background color="#e2e8f0" gap={20} size={1} />
          <Controls className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          <MiniMap
            nodeColor={(node) => {
              const colors: Record<string, string> = {
                start: '#22c55e',
                end: '#ef4444',
                send_email: '#3b82f6',
                check_calendar: '#8b5cf6',
                search_web: '#f59e0b',
                send_slack: '#ec4899',
                wait_response: '#06b6d4',
                make_decision: '#14b8a6'
              };
              return colors[node.type || ''] || '#64748b';
            }}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          />
        </ReactFlow>
      </div>
    </div>
  );
}

export function WorkflowCanvas() {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasInner />
    </ReactFlowProvider>
  );
}
