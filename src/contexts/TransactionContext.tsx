import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { collection, addDoc, onSnapshot, query, orderBy, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { useWeb3 } from '@/contexts/Web3Context';

export interface Transaction {
  id: string;
  from: string;
  to: string;
  amount: string;
  token: string;
  tokenAddress?: string;
  txHash?: string;
  status: 'pending' | 'completed' | 'failed';
  timestamp: any;
  type: 'send' | 'receive';
}

interface TransactionContextType {
  transactions: Transaction[];
  loading: boolean;
  addTransaction: (tx: Omit<Transaction, 'id' | 'timestamp'>) => Promise<void>;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export const useTransactions = () => {
  const ctx = useContext(TransactionContext);
  if (!ctx) throw new Error('useTransactions must be used within TransactionProvider');
  return ctx;
};

export const TransactionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { account } = useWeb3();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || !account) {
      setTransactions([]);
      return;
    }

    const colRef = collection(db, 'transactions');
    const q = query(
      colRef,
      where('from', '==', account),
      orderBy('timestamp', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      const txs: Transaction[] = snap.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          from: data.from,
          to: data.to,
          amount: data.amount,
          token: data.token,
          tokenAddress: data.tokenAddress,
          txHash: data.txHash,
          status: data.status || 'pending',
          timestamp: data.timestamp,
          type: 'send' as const,
        };
      });
      setTransactions(txs);
    });
    return () => unsub();
  }, [user, account]);

  const addTransaction = async (tx: Omit<Transaction, 'id' | 'timestamp'>) => {
    if (!user || !account) return;
    try {
      setLoading(true);
      const colRef = collection(db, 'transactions');
      await addDoc(colRef, {
        ...tx,
        timestamp: new Date(),
      });
    } catch (e: any) {
      console.error('Add transaction error', e);
    } finally {
      setLoading(false);
    }
  };

  const value = useMemo<TransactionContextType>(() => ({
    transactions,
    loading,
    addTransaction,
  }), [transactions, loading]);

  return (
    <TransactionContext.Provider value={value}>{children}</TransactionContext.Provider>
  );
};
