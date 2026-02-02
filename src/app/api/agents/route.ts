import { NextRequest, NextResponse } from 'next/server';
import { Agent } from '@/types';
import { generateSlug } from '@/lib/utils';

// In-memory store for demo (in production, use Supabase)
const agentStore = new Map<string, Agent>();

// GET - List all agents or get by ID
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const slug = searchParams.get('slug');
  const userId = searchParams.get('userId');

  if (id) {
    const agent = agentStore.get(id);
    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }
    return NextResponse.json(agent);
  }

  if (slug) {
    const agent = Array.from(agentStore.values()).find(a => a.slug === slug);
    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }
    return NextResponse.json(agent);
  }

  // List agents
  let agents = Array.from(agentStore.values());

  if (userId) {
    agents = agents.filter(a => a.userId === userId);
  }

  // Sort by updated date
  agents.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return NextResponse.json(agents);
}

// POST - Create new agent
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      description,
      workflow,
      systemPrompt,
      userId,
      isPublic,
      icon,
      category
    } = body;

    if (!name || !workflow || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: name, workflow, userId' },
        { status: 400 }
      );
    }

    const id = `agent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const slug = generateSlug(name);
    const now = new Date().toISOString();

    const agent: Agent = {
      id,
      name,
      description: description || '',
      workflow,
      systemPrompt: systemPrompt || 'You are a helpful AI assistant.',
      userId,
      isPublic: isPublic || false,
      slug,
      icon: icon || 'bot',
      category: category || 'custom',
      usageCount: 0,
      createdAt: now,
      updatedAt: now
    };

    agentStore.set(id, agent);

    return NextResponse.json(agent, { status: 201 });
  } catch (error) {
    console.error('Create agent error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update existing agent
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Missing required field: id' },
        { status: 400 }
      );
    }

    const agent = agentStore.get(id);
    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    const updatedAgent: Agent = {
      ...agent,
      ...updates,
      id: agent.id, // Prevent ID change
      createdAt: agent.createdAt, // Prevent creation date change
      updatedAt: new Date().toISOString()
    };

    // Update slug if name changed
    if (updates.name && updates.name !== agent.name) {
      updatedAgent.slug = generateSlug(updates.name);
    }

    agentStore.set(id, updatedAgent);

    return NextResponse.json(updatedAgent);
  } catch (error) {
    console.error('Update agent error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete agent
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json(
      { error: 'Missing required parameter: id' },
      { status: 400 }
    );
  }

  const agent = agentStore.get(id);
  if (!agent) {
    return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
  }

  agentStore.delete(id);

  return NextResponse.json({ success: true });
}
