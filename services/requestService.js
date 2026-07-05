import { db } from '../config/firebase';
import firebase from 'firebase/app';

const REQUESTS_COL = 'service_requests';

export const submitServiceRequest = async (requestData) => {
  try {
    const docRef = await db
      .collection(REQUESTS_COL)
      .add({
        ...requestData,
        status: 'new',
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    return docRef.id;
  } catch (error) {
    console.error('Error submitting service request:', error);
    throw error;
  }
};
