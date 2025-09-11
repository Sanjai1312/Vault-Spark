import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { collection, addDoc, deleteDoc, doc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface FriendEntry {
  id: string;
  walletAddress: string;
  alias?: string;
  createdAt?: any;
}

interface FriendsContextType {
  friends: FriendEntry[];
  loading: boolean;
  addFriend: (walletAddress: string, alias?: string) => Promise<void>;
  removeFriend: (friendId: string) => Promise<void>;
}

const FriendsContext = createContext<FriendsContextType | undefined>(undefined);

export const useFriends = () => {
  const ctx = useContext(FriendsContext);
  if (!ctx) throw new Error('useFriends must be used within FriendsProvider');
  return ctx;
};

export const FriendsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [friends, setFriends] = useState<FriendEntry[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setFriends([]);
      return;
    }

    const colRef = collection(db, 'profiles', user.uid, 'friends');
    const q = query(colRef, orderBy('created_at', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const rows: FriendEntry[] = snap.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          walletAddress: data.wallet_address,
          alias: data.alias,
          createdAt: data.created_at,
        };
      });
      setFriends(rows);
    });
    return () => unsub();
  }, [user]);

  const addFriend = async (walletAddress: string, alias?: string) => {
    if (!user) {
      toast.error('Please sign in first');
      return;
    }
    if (!walletAddress) {
      toast.error('Wallet address is required');
      return;
    }
    try {
      setLoading(true);
      const colRef = collection(db, 'profiles', user.uid, 'friends');
      await addDoc(colRef, {
        wallet_address: walletAddress.trim(),
        alias: alias?.trim() || null,
        created_at: new Date(),
      });
      toast.success('Friend added');
    } catch (e: any) {
      console.error('Add friend error', e);
      toast.error(e?.message || 'Failed to add friend');
    } finally {
      setLoading(false);
    }
  };

  const removeFriend = async (friendId: string) => {
    if (!user) return;
    try {
      setLoading(true);
      const ref = doc(db, 'profiles', user.uid, 'friends', friendId);
      await deleteDoc(ref);
      toast.success('Friend removed');
    } catch (e: any) {
      console.error('Remove friend error', e);
      toast.error(e?.message || 'Failed to remove friend');
    } finally {
      setLoading(false);
    }
  };

  const value = useMemo<FriendsContextType>(() => ({
    friends,
    loading,
    addFriend,
    removeFriend,
  }), [friends, loading]);

  return (
    <FriendsContext.Provider value={value}>{children}</FriendsContext.Provider>
  );
};


