// Escalation keyword detection utility

export const ESCALATION_KEYWORDS = [
  'speak to someone',
  'human agent',
  'I need help',
  'agent please',
  'connect me'
];

export const detectEscalation = (message) => {
  if (!message || typeof message !== 'string') return false;

  const lowerMessage = message.toLowerCase().trim();

  for (const keyword of ESCALATION_KEYWORDS) {
    if (lowerMessage.includes(keyword.toLowerCase())) {
      return true;
    }
  }

  return false;
};

export const getEscalationTrigger = (message) => {
  if (!message || typeof message !== 'string') return null;

  const lowerMessage = message.toLowerCase().trim();

  for (const keyword of ESCALATION_KEYWORDS) {
    if (lowerMessage.includes(keyword.toLowerCase())) {
      return keyword;
    }
  }

  return null;
};