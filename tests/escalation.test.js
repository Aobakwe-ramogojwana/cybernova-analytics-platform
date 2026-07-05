import { detectEscalation, getEscalationTrigger, ESCALATION_KEYWORDS } from '../utils/escalation';

describe('Escalation Keyword Detection Unit Tests', () => {
  describe('Exact trigger phrase detection', () => {
    test('Exact trigger phrase: "speak to someone" triggers escalation', () => {
      expect(detectEscalation('speak to someone')).toBe(true);
    });

    test('Exact trigger phrase: "human agent" triggers escalation', () => {
      expect(detectEscalation('human agent')).toBe(true);
    });

    test('Exact trigger phrase: "I need help" triggers escalation', () => {
      expect(detectEscalation('I need help')).toBe(true);
    });

    test('Exact trigger phrase: "agent please" triggers escalation', () => {
      expect(detectEscalation('agent please')).toBe(true);
    });

    test('Exact trigger phrase: "connect me" triggers escalation', () => {
      expect(detectEscalation('connect me')).toBe(true);
    });
  });

  describe('Case-insensitive variants', () => {
    test('Case-insensitive match: "SPEAK TO SOMEONE" triggers escalation', () => {
      expect(detectEscalation('SPEAK TO SOMEONE')).toBe(true);
    });

    test('Case-insensitive match: "Human Agent" triggers escalation', () => {
      expect(detectEscalation('Human Agent')).toBe(true);
    });

    test('Case-insensitive match: "I NEED HELP" triggers escalation', () => {
      expect(detectEscalation('I NEED HELP')).toBe(true);
    });

    test('Case-insensitive match: "AGENT PLEASE" triggers escalation', () => {
      expect(detectEscalation('AGENT PLEASE')).toBe(true);
    });

    test('Case-insensitive match: "Connect Me" triggers escalation', () => {
      expect(detectEscalation('Connect Me')).toBe(true);
    });
  });

  describe('Phrase embedded in sentence', () => {
    test('Phrase embedded in sentence: "can I speak to someone please" triggers escalation', () => {
      expect(detectEscalation('can I speak to someone please')).toBe(true);
    });

    test('Phrase embedded in sentence: "I need help with my account" triggers escalation', () => {
      expect(detectEscalation('I need help with my account')).toBe(true);
    });

    test('Phrase embedded in sentence: "Can I connect me to an agent?" triggers escalation', () => {
      expect(detectEscalation('Can I connect me to an agent?')).toBe(true);
    });
  });

  describe('Non-trigger phrases', () => {
    test('Non-trigger phrase: "tell me about pricing" does not trigger escalation', () => {
      expect(detectEscalation('tell me about pricing')).toBe(false);
    });

    test('Non-trigger phrase: "what are your hours?" does not trigger escalation', () => {
      expect(detectEscalation('what are your hours?')).toBe(false);
    });

    test('Non-trigger phrase: "hello" does not trigger escalation', () => {
      expect(detectEscalation('hello')).toBe(false);
    });
  });

  describe('Edge cases', () => {
    test('Empty message returns false', () => {
      expect(detectEscalation('')).toBe(false);
      expect(detectEscalation(null)).toBe(false);
      expect(detectEscalation(undefined)).toBe(false);
    });

    test('Similar but non-matching phrase does not trigger', () => {
      expect(detectEscalation('I am speaking about someone else')).toBe(false);
    });
  });

  describe('getEscalationTrigger function', () => {
    test('Returns the matched keyword for "I want to speak to someone now"', () => {
      expect(getEscalationTrigger('I want to speak to someone now')).toBe('speak to someone');
    });

    test('Returns null for non-trigger phrase', () => {
      expect(getEscalationTrigger('tell me about pricing')).toBe(null);
    });
  });
});