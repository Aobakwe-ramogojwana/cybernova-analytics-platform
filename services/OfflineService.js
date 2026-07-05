import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

class OfflineService {
  static async saveRequestLocally(requestData) {
    try {
      const existingRequests = await this.getPendingRequests();
      const updatedRequests = [...existingRequests, {
        ...requestData,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        status: 'pending'
      }];
      
      await AsyncStorage.setItem('pendingServiceRequests', JSON.stringify(updatedRequests));
      return true;
    } catch (error) {
      console.error('Failed to save request locally:', error);
      return false;
    }
  }

  static async getPendingRequests() {
    try {
      const requests = await AsyncStorage.getItem('pendingServiceRequests');
      return requests ? JSON.parse(requests) : [];
    } catch (error) {
      console.error('Failed to get pending requests:', error);
      return [];
    }
  }

  static async clearProcessedRequest(requestId) {
    try {
      const requests = await this.getPendingRequests();
      const filtered = requests.filter(req => req.id !== requestId);
      await AsyncStorage.setItem('pendingServiceRequests', JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Failed to clear processed request:', error);
      return false;
    }
  }

  static async saveChatMessageLocally(messageData) {
    try {
      const existingMessages = await this.getPendingMessages();
      const updatedMessages = [...existingMessages, {
        ...messageData,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        status: 'pending'
      }];
      
      await AsyncStorage.setItem('pendingChatMessages', JSON.stringify(updatedMessages));
      return true;
    } catch (error) {
      console.error('Failed to save chat message locally:', error);
      return false;
    }
  }

  static async getPendingMessages() {
    try {
      const messages = await AsyncStorage.getItem('pendingChatMessages');
      return messages ? JSON.parse(messages) : [];
    } catch (error) {
      console.error('Failed to get pending messages:', error);
      return [];
    }
  }

  static async clearProcessedMessage(messageId) {
    try {
      const messages = await this.getPendingMessages();
      const filtered = messages.filter(msg => msg.id !== messageId);
      await AsyncStorage.setItem('pendingChatMessages', JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Failed to clear processed message:', error);
      return false;
    }
  }

  static async syncWhenOnline() {
    // This would be called when network connectivity is restored
    // Implementation would depend on your backend sync strategy
    console.log('Syncing offline data when online...');
    // For now, we'll just clear the queues as a placeholder
    // In a real implementation, you'd send data to your backend
    try {
      await AsyncStorage.removeItem('pendingServiceRequests');
      await AsyncStorage.removeItem('pendingChatMessages');
      return true;
    } catch (error) {
      console.error('Failed to sync offline data:', error);
      return false;
    }
  }

  static async isOnline() {
    try {
      const state = await NetInfo.fetch();
      return state.isConnected === true && state.isInternetReachable === true;
    } catch (error) {
      console.error('Failed to check network connectivity:', error);
      // Fallback to browser online state
      return typeof navigator !== 'undefined' ? navigator.onLine !== false : true;
    }
  }

  static addOnlineListener(callback) {
    return NetInfo.addEventListener(state => {
      const isOnline = state.isConnected === true && state.isInternetReachable === true;
      callback(isOnline);
    });
  }
}

export default OfflineService;