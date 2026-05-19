import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  limit, 
  Timestamp, 
  serverTimestamp,
  deleteDoc,
  doc
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from './AuthContext';

export type HistoryType = 'nova' | 'tutor' | 'upload' | 'quiz';

export interface HistoryEntry {
  id: string;
  userId: string;
  type: HistoryType;
  title: string;
  data: any;
  timestamp: any;
}

interface HistoryContextType {
  history: HistoryEntry[];
  loading: boolean;
  addHistory: (type: HistoryType, title: string, data: any) => Promise<string | undefined>;
  getHistoryByType: (type: HistoryType) => HistoryEntry[];
  deleteEntry: (id: string) => Promise<void>;
}

const HistoryContext = createContext<HistoryContextType | undefined>(undefined);

export function HistoryProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setHistory([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'history'),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const entries = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as HistoryEntry[];
      setHistory(entries);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'history');
    });

    return () => unsubscribe();
  }, [user]);

  const addHistory = async (type: HistoryType, title: string, data: any) => {
    if (!user) return;
    try {
      const docRef = await addDoc(collection(db, 'history'), {
        userId: user.uid,
        type,
        title,
        data,
        timestamp: serverTimestamp()
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'history');
    }
  };

  const deleteEntry = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'history', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `history/${id}`);
    }
  };

  const getHistoryByType = (type: HistoryType) => {
    return history.filter(entry => entry.type === type);
  };

  return (
    <HistoryContext.Provider value={{ history, loading, addHistory, getHistoryByType, deleteEntry }}>
      {children}
    </HistoryContext.Provider>
  );
}

export const useHistory = () => {
  const context = useContext(HistoryContext);
  if (context === undefined) {
    throw new Error('useHistory must be used within a HistoryProvider');
  }
  return context;
};
