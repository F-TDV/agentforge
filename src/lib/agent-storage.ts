'use client';

import { Agent } from '@/types';
import { EXAMPLE_AGENTS } from './example-agents';

const STORAGE_KEY = 'agentforge_agents';
const USER_AGENTS_KEY = 'agentforge_user_agents';

// Get all agents (example + user-created)
export function getAllAgents(): Agent[] {
  const userAgents = getUserAgents();
  return [...EXAMPLE_AGENTS, ...userAgents];
}

// Get user-created agents from localStorage
export function getUserAgents(): Agent[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(USER_AGENTS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (err) {
    console.error('Failed to load user agents:', err);
  }
  return [];
}

// Save a new agent
export function saveAgent(agent: Agent): Agent {
  if (typeof window === 'undefined') return agent;

  try {
    const userAgents = getUserAgents();

    // Check if updating existing agent
    const existingIndex = userAgents.findIndex(a => a.id === agent.id);
    if (existingIndex >= 0) {
      userAgents[existingIndex] = {
        ...agent,
        updatedAt: new Date().toISOString()
      };
    } else {
      userAgents.push(agent);
    }

    localStorage.setItem(USER_AGENTS_KEY, JSON.stringify(userAgents));
    return agent;
  } catch (err) {
    console.error('Failed to save agent:', err);
    return agent;
  }
}

// Delete an agent
export function deleteAgent(agentId: string): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const userAgents = getUserAgents();
    const filtered = userAgents.filter(a => a.id !== agentId);

    if (filtered.length !== userAgents.length) {
      localStorage.setItem(USER_AGENTS_KEY, JSON.stringify(filtered));
      return true;
    }
  } catch (err) {
    console.error('Failed to delete agent:', err);
  }
  return false;
}

// Get agent by ID (checks both example and user agents)
export function getAgentById(agentId: string): Agent | undefined {
  // Check example agents first
  const exampleAgent = EXAMPLE_AGENTS.find(a => a.id === agentId);
  if (exampleAgent) return exampleAgent;

  // Check user agents
  const userAgents = getUserAgents();
  return userAgents.find(a => a.id === agentId);
}

// Get agent by slug
export function getAgentBySlugFromStorage(slug: string): Agent | undefined {
  // Check example agents first
  const exampleAgent = EXAMPLE_AGENTS.find(a => a.slug === slug);
  if (exampleAgent) return exampleAgent;

  // Check user agents
  const userAgents = getUserAgents();
  return userAgents.find(a => a.slug === slug);
}

// Generate unique slug
export function generateUniqueSlug(name: string): string {
  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .substring(0, 50);

  const allAgents = getAllAgents();
  let slug = baseSlug;
  let counter = 1;

  while (allAgents.some(a => a.slug === slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug || `agent-${Date.now()}`;
}

// Get public agents for marketplace
export function getPublicAgents(): Agent[] {
  const allAgents = getAllAgents();
  return allAgents.filter(a => a.isPublic);
}

// Search agents
export function searchAgents(query: string, category?: string): Agent[] {
  const allAgents = getPublicAgents();
  const lowerQuery = query.toLowerCase();

  return allAgents.filter(agent => {
    const matchesQuery = !query ||
      agent.name.toLowerCase().includes(lowerQuery) ||
      agent.description.toLowerCase().includes(lowerQuery);

    const matchesCategory = !category ||
      category === 'all' ||
      agent.category === category;

    return matchesQuery && matchesCategory;
  });
}
