import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

// Collection references
const CONVERSATIONS_COL = 'conversations';
const MESSAGES_COL = 'messages';

// Create a new conversation session
export const createConversation = async (userId, serviceType) => {
  const docRef = await addDoc(collection(db, CONVERSATIONS_COL), {
    userId,
    serviceType,
    status: 'active', // 'active', 'escalated', 'closed'
    escalatedAt: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  return docRef.id;
};

// Add message to conversation
export const sendMessage = async (conversationId, sender, text) => {
  const msgRef = await addDoc(collection(db, CONVERSATIONS_COL, conversationId, MESSAGES_COL), {
    conversationId,
    sender, // 'user' | 'bot' | 'human'
    text,
    timestamp: serverTimestamp()
  });
  return msgRef.id;
};

// Subscribe to conversation messages (real-time listener)
export const subscribeToConversation = (conversationId, callback) => {
  const q = query(
    collection(db, CONVERSATIONS_COL, conversationId, MESSAGES_COL),
    orderBy('timestamp', 'asc')
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      // Convert server timestamp to local time string
      time: doc.data().timestamp?.toDate?.()?.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      }) || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }));
    callback(messages);
  });

  return unsubscribe;
};

// Mark conversation as escalated
export const escalateConversation = async (conversationId) => {
  // In a real app, this would trigger notifications to human agents
  // For demo, we just update status
  const conversationRef = doc(db, CONVERSATIONS_COL, conversationId);
  await setDoc(conversationRef, {
    status: 'escalated',
    escalatedAt: serverTimestamp()
  }, { merge: true });
};

// Get user's conversation history
export const getUserConversations = async (userId) => {
  const q = query(
    collection(db, CONVERSATIONS_COL),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  
  // Implementation would use getDocs() for one-time fetch
  // For prototype, we'll keep it simple
  return [];
};

// Hook for easy chat integration in React components
export function useChat(conversationId) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (!conversationId) return;
    
    const unsubscribe = subscribeToConversation(conversationId, (msgs) => {
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [conversationId]);

  const sendUserMessage = async (text) => {
    if (!user || !conversationId) return;
    
    await sendMessage(conversationId, 'user', text);
    // Bot response will come from your API endpoint
  };

  const sendBotMessage = async (text) => {
    if (!conversationId) return;
    await sendMessage(conversationId, 'bot', text);
  };

  const escalate = async () => {
    await escalateConversation(conversationId);
  };

  return {
    messages,
    sendUserMessage,
    sendBotMessage,
    escalate
  };
}
