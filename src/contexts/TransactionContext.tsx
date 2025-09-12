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
  addSampleTransactions: () => Promise<void>;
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
    console.log('Transaction context effect - user:', user?.uid, 'account:', account);
    
    if (!user) {
      console.log('No user, clearing transactions');
      setTransactions([]);
      setLoading(false);
      return;
    }

    // If no wallet connected, still show transactions but with a note
    if (!account) {
      console.log('No wallet connected, but user exists');
      setLoading(false);
      return;
    }

    setLoading(true);
    const colRef = collection(db, 'transactions');
    
    console.log('Setting up transaction listeners for account:', account);
    
    // Query for both sent and received transactions
    const sentQuery = query(
      colRef,
      where('from', '==', account),
      orderBy('timestamp', 'desc')
    );
    
    const receivedQuery = query(
      colRef,
      where('to', '==', account),
      orderBy('timestamp', 'desc')
    );

    let sentTxs: Transaction[] = [];
    let receivedTxs: Transaction[] = [];
    let loadedCount = 0;

    const processResults = () => {
      if (loadedCount === 2) {
        // Combine and sort all transactions
        const allTxs = [...sentTxs, ...receivedTxs].sort((a, b) => {
          const aTime = a.timestamp?.toDate?.() || new Date(a.timestamp);
          const bTime = b.timestamp?.toDate?.() || new Date(b.timestamp);
          return bTime.getTime() - aTime.getTime();
        });
        console.log('All transactions processed:', allTxs.length, 'total');
        setTransactions(allTxs);
        setLoading(false);
      }
    };

    const unsubSent = onSnapshot(sentQuery, (snap) => {
      console.log('Sent transactions snapshot:', snap.docs.length, 'docs');
      sentTxs = snap.docs.map((d) => {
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
      loadedCount++;
      processResults();
    }, (error) => {
      console.error('Sent transactions listener error:', error);
      loadedCount++;
      processResults();
    });

    const unsubReceived = onSnapshot(receivedQuery, (snap) => {
      console.log('Received transactions snapshot:', snap.docs.length, 'docs');
      receivedTxs = snap.docs.map((d) => {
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
          type: 'receive' as const,
        };
      });
      loadedCount++;
      processResults();
    }, (error) => {
      console.error('Received transactions listener error:', error);
      loadedCount++;
      processResults();
    });

    return () => {
      console.log('Cleaning up transaction listeners');
      unsubSent();
      unsubReceived();
    };
  }, [user, account]);

  const addTransaction = async (tx: Omit<Transaction, 'id' | 'timestamp'>) => {
    if (!user || !account) return;
    try {
      setLoading(true);
      const colRef = collection(db, 'transactions');
      const docData = {
        ...tx,
        timestamp: new Date(),
      };
      console.log('Saving transaction to Firestore:', docData);
      const docRef = await addDoc(colRef, docData);
      console.log('Transaction saved with ID:', docRef.id);
    } catch (e: any) {
      console.error('Add transaction error', e);
    } finally {
      setLoading(false);
    }
  };

  // Function to add sample transactions for testing
  const addSampleTransactions = async () => {
    if (!user || !account) return;
    
    const sampleTxs = [
      {
        from: account,
        to: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        amount: '1.5',
        token: '0x0000000000000000000000000000000000000000',
        status: 'completed' as const,
        type: 'send' as const,
      },
      {
        from: '0x8ba1f109551bD432803012645Hac136c',
        to: account,
        amount: '0.8',
        token: '0x00000000000000000000000000000000000000B1',
        status: 'completed' as const,
        type: 'receive' as const,
      },
      {
        from: account,
        to: '0x1234567890123456789012345678901234567890',
        amount: '2.0',
        token: '0x3333333333333333333333333333333333333333',
        status: 'pending' as const,
        type: 'send' as const,
      }
    ];

    for (const tx of sampleTxs) {
      await addTransaction(tx);
    }
  };

  const value = useMemo<TransactionContextType>(() => ({
    transactions,
    loading,
    addTransaction,
    addSampleTransactions,
  }), [transactions, loading]);

  return (
    <TransactionContext.Provider value={value}>{children}</TransactionContext.Provider>
  );
};
