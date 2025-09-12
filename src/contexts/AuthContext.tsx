import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut as firebaseSignOut, onAuthStateChanged, sendEmailVerification, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { auth, db, googleProvider } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  signUp: (email: string, password: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signInWithGoogle: () => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  connectWallet: () => Promise<void>;
  walletAddress: string | null;
  isConnected: boolean;
  sendVerificationEmail: () => Promise<void>;
  isEmailVerified: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    console.log('Setting up Firebase auth state listener...');
    
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log('Auth state changed:', user);
      setUser(user);
      setIsEmailVerified(user?.emailVerified || false);
      
      if (user) {
        console.log('User authenticated, fetching profile...');
        fetchUserProfile(user.uid);
      } else {
        setWalletAddress(null);
        setIsConnected(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchUserProfile = async (userId: string) => {
    console.log('Fetching user profile for:', userId);
    try {
      const docRef = doc(db, 'profiles', userId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        console.log('Profile data:', data);
        
        if (data?.wallet_address) {
          setWalletAddress(data.wallet_address);
          setIsConnected(true);
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const signUp = async (email: string, password: string) => {
    console.log('Attempting to sign up with email:', email);
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Create user profile in Firestore
      await setDoc(doc(db, 'profiles', user.uid), {
        user_id: user.uid,
        username: email,
        created_at: new Date(),
        updated_at: new Date()
      });
      
      // Create user role in Firestore
      await setDoc(doc(db, 'user_roles', user.uid), {
        user_id: user.uid,
        role: 'user',
        created_at: new Date()
      });

      // Send email verification
      await sendEmailVerification(user);
      
      console.log('Sign up successful!');
      toast({
        title: "Success",
        description: "Account created! Please check your email to verify your account.",
      });
      
      // Redirect to verification page
      window.location.href = '/verify';
      
      return { error: null };
    } catch (error: any) {
      console.error('Sign up error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
      return { error };
    }
  };

  const signIn = async (email: string, password: string) => {
    console.log('Attempting to sign in with email:', email);
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      console.log('Sign in successful!');
      
      // Check if email is verified
      if (!user.emailVerified) {
        toast({
          title: "Email Verification Required",
          description: "Please verify your email address to access the dashboard.",
        });
        // Redirect to verification page
        window.location.href = '/verify';
      }
      
      return { error: null };
    } catch (error: any) {
      console.error('Sign in error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
      return { error };
    }
  };

  const signInWithGoogle = async () => {
    console.log('Attempting to sign in with Google...');
    
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      console.log('Google sign in successful!');
      
      // Check if user profile exists, if not create it
      const userProfileRef = doc(db, 'profiles', user.uid);
      const userProfileSnap = await getDoc(userProfileRef);
      
      if (!userProfileSnap.exists()) {
        // Create user profile for new Google user
        await setDoc(userProfileRef, {
          user_id: user.uid,
          username: user.displayName || user.email,
          email: user.email,
          created_at: new Date(),
          updated_at: new Date(),
          provider: 'google'
        });
        
        // Create user role
        await setDoc(doc(db, 'user_roles', user.uid), {
          user_id: user.uid,
          role: 'user',
          created_at: new Date()
        });
      }
      
      // For Google users, email is automatically verified
      // But we still want to ensure verification for security
      if (!user.emailVerified) {
        await sendEmailVerification(user);
        toast({
          title: "Email Verification Sent",
          description: "Please verify your email address to access all features.",
        });
        window.location.href = '/verify';
      }
      
      return { error: null };
    } catch (error: any) {
      console.error('Google sign in error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to sign in with Google",
        variant: "destructive"
      });
      return { error };
    }
  };

  const signOut = async () => {
    console.log('Signing out...');
    await firebaseSignOut(auth);
    setWalletAddress(null);
    setIsConnected(false);
  };

  const sendVerificationEmail = async () => {
    if (!user) {
      toast({
        title: "Error",
        description: "Please sign in first",
        variant: "destructive"
      });
      return;
    }

    try {
      await sendEmailVerification(user);
      toast({
        title: "Success",
        description: "Verification email sent! Please check your inbox.",
      });
    } catch (error: any) {
      console.error('Error sending verification email:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to send verification email",
        variant: "destructive"
      });
    }
  };

  const connectWallet = async () => {
    console.log('Attempting to connect wallet...');
    try {
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts',
        });
        
        const address = accounts[0];
        console.log('Wallet connected:', address);
        setWalletAddress(address);
        setIsConnected(true);
        
        // Update user profile with wallet address
        if (user) {
          await updateDoc(doc(db, 'profiles', user.uid), {
            wallet_address: address,
            updated_at: new Date()
          });
        }
        
        toast({
          title: "Success",
          description: "Wallet connected successfully!",
        });
      } else {
        console.error('MetaMask not found');
        toast({
          title: "Error",
          description: "MetaMask is not installed",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error connecting wallet:', error);
      toast({
        title: "Error",
        description: "Failed to connect wallet",
        variant: "destructive"
      });
    }
  };

  const value = {
    user,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    connectWallet,
    walletAddress,
    isConnected,
    sendVerificationEmail,
    isEmailVerified
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
