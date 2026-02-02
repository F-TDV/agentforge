// AI Service - handles actual AI responses when no specific workflow action matches

export interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AIResponse {
  content: string;
  finishReason: string;
}

// Simple AI response generation based on context
// This can be replaced with actual OpenAI/Anthropic API calls
export async function generateAIResponse(
  messages: AIMessage[],
  agentContext: {
    name: string;
    description: string;
    systemPrompt: string;
    capabilities: string[];
  }
): Promise<AIResponse> {
  // Simulate some processing time
  await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 700));

  const lastUserMessage = messages.filter(m => m.role === 'user').pop()?.content || '';
  const lowerMessage = lastUserMessage.toLowerCase();

  // Generate contextual responses based on agent type and user input
  let response = '';

  // Greeting detection
  if (lowerMessage.match(/^(hi|hello|hey|greetings|good morning|good afternoon|good evening)/)) {
    response = `Hello! I'm ${agentContext.name}. ${agentContext.description}\n\nHow can I help you today?`;
  }
  // Help request
  else if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
    response = `I'm ${agentContext.name} and I can help you with:\n\n${agentContext.capabilities.map(c => `• ${c}`).join('\n')}\n\nJust tell me what you need!`;
  }
  // Thank you
  else if (lowerMessage.match(/(thank|thanks|appreciate|great job|awesome|perfect)/)) {
    const responses = [
      "You're welcome! Is there anything else I can help with?",
      "Happy to help! Let me know if you need anything else.",
      "Glad I could assist! Feel free to ask if you have more questions.",
      "My pleasure! I'm here if you need anything else."
    ];
    response = responses[Math.floor(Math.random() * responses.length)];
  }
  // Goodbye
  else if (lowerMessage.match(/(bye|goodbye|see you|talk later|that's all)/)) {
    response = "Goodbye! Feel free to come back anytime you need assistance. Have a great day! 👋";
  }
  // Capability-based responses
  else if (agentContext.capabilities.some(c => lowerMessage.includes(c.toLowerCase().split(' ')[0]))) {
    response = `I understand you're asking about something related to my capabilities. Let me help you with that.\n\nBased on your request "${lastUserMessage}", I'll process this through my workflow. Please provide any additional details needed.`;
  }
  // Generic helpful response
  else {
    const templates = [
      `I understand you're asking about "${lastUserMessage.substring(0, 50)}...". Let me help you with that.`,
      `Thanks for your message! I'll do my best to assist with your request.`,
      `I'm processing your request. Here's what I can do to help:`,
    ];
    response = templates[Math.floor(Math.random() * templates.length)];

    if (agentContext.capabilities.length > 0) {
      response += `\n\nAs ${agentContext.name}, I specialize in:\n${agentContext.capabilities.slice(0, 3).map(c => `• ${c}`).join('\n')}`;
    }
  }

  return {
    content: response,
    finishReason: 'stop'
  };
}

// Integration-ready function for real AI APIs
export async function generateWithOpenAI(
  messages: AIMessage[],
  apiKey: string,
  model: string = 'gpt-4o-mini'
): Promise<AIResponse> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 1000,
      temperature: 0.7
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  return {
    content: data.choices[0].message.content,
    finishReason: data.choices[0].finish_reason
  };
}

export async function generateWithAnthropic(
  messages: AIMessage[],
  apiKey: string,
  model: string = 'claude-3-haiku-20240307'
): Promise<AIResponse> {
  // Extract system message
  const systemMessage = messages.find(m => m.role === 'system')?.content || '';
  const conversationMessages = messages.filter(m => m.role !== 'system');

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model,
      max_tokens: 1000,
      system: systemMessage,
      messages: conversationMessages.map(m => ({
        role: m.role,
        content: m.content
      }))
    })
  });

  if (!response.ok) {
    throw new Error(`Anthropic API error: ${response.status}`);
  }

  const data = await response.json();
  return {
    content: data.content[0].text,
    finishReason: data.stop_reason
  };
}
