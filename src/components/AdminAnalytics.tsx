
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { doc, getDoc, collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, Activity, DollarSign, TrendingUp, Shield } from 'lucide-react';

interface AnalyticsData {
  totalUsers: number;
  totalTransactions: number;
  totalVolume: number;
  connectedWallets: number;
  recentUsers: any[];
  transactionsByType: any[];
  volumeByDay: any[];
}

const AdminAnalytics = () => {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalUsers: 0,
    totalTransactions: 0,
    totalVolume: 0,
    connectedWallets: 0,
    recentUsers: [],
    transactionsByType: [],
    volumeByDay: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      checkAdminStatus();
    }
  }, [user]);

  useEffect(() => {
    if (isAdmin) {
      fetchAnalytics();
    }
  }, [isAdmin]);

  const checkAdminStatus = async () => {
    if (!user) return;
    
    try {
      const docRef = doc(db, 'user_roles', user.uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        setIsAdmin(data.role === 'admin');
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
    }
  };

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      // Fetch all profiles for user count
      const profilesQuery = query(collection(db, 'profiles'));
      const profilesSnapshot = await getDocs(profilesQuery);
      const totalUsers = profilesSnapshot.size;
      
      // Count connected wallets
      const connectedWallets = profilesSnapshot.docs.filter(doc => 
        doc.data().wallet_address
      ).length;
      
      // Fetch all transactions
      const transactionsQuery = query(collection(db, 'transactions'));
      const transactionsSnapshot = await getDocs(transactionsQuery);
      const totalTransactions = transactionsSnapshot.size;
      
      // Calculate volume from completed transactions
      const completedTransactions = transactionsSnapshot.docs.filter(doc => 
        doc.data().status === 'completed'
      );
      const totalVolume = completedTransactions.reduce((sum, doc) => {
        return sum + (doc.data().amount || 0);
      }, 0);
      
      // Get recent users
      const recentUsersQuery = query(
        collection(db, 'profiles'),
        orderBy('created_at', 'desc'),
        limit(10)
      );
      const recentUsersSnapshot = await getDocs(recentUsersQuery);
      const recentUsers = recentUsersSnapshot.docs.map(doc => ({
        username: doc.data().username,
        created_at: doc.data().created_at?.toDate(),
        wallet_address: doc.data().wallet_address
      }));
      
      // Calculate transaction types
      const typeCount: Record<string, number> = {};
      completedTransactions.forEach(doc => {
        const type = doc.data().transaction_type;
        typeCount[type] = (typeCount[type] || 0) + 1;
      });
      
      const transactionsByType = Object.entries(typeCount).map(([type, count]) => ({
        type,
        count
      }));
      
      // Calculate volume by day (last 7 days) - simplified for demo
      const volumeByDay = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        return {
          date: date.toLocaleDateString(),
          volume: Math.floor(Math.random() * 10000) // Mock data for demo
        };
      }).reverse();

      setAnalytics({
        totalUsers,
        totalTransactions,
        totalVolume,
        connectedWallets,
        recentUsers,
        transactionsByType,
        volumeByDay
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <Card className="bg-gradient-card backdrop-blur-sm border-white/10 p-8">
          <div className="text-center space-y-4">
            <Shield className="mx-auto h-16 w-16 text-red-400" />
            <h2 className="text-2xl font-bold text-white">Access Denied</h2>
            <p className="text-gray-400">You don't have admin privileges to view this page.</p>
          </div>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white">Loading analytics...</div>
      </div>
    );
  }

  const COLORS = ['#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-white">Admin Analytics</h2>
        <p className="text-gray-400">Platform insights and user metrics</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="bg-gradient-card backdrop-blur-sm border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Total Users</CardTitle>
            <Users className="h-4 w-4 text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{analytics.totalUsers}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card backdrop-blur-sm border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Total Transactions</CardTitle>
            <Activity className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{analytics.totalTransactions}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card backdrop-blur-sm border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Total Volume</CardTitle>
            <DollarSign className="h-4 w-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">${analytics.totalVolume.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card backdrop-blur-sm border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Connected Wallets</CardTitle>
            <TrendingUp className="h-4 w-4 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{analytics.connectedWallets}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-gradient-card backdrop-blur-sm border-white/10">
          <CardHeader>
            <CardTitle className="text-white">Volume by Day</CardTitle>
            <CardDescription className="text-gray-400">Trading volume over the last 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.volumeByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }} 
                />
                <Bar dataKey="volume" fill="#8B5CF6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card backdrop-blur-sm border-white/10">
          <CardHeader>
            <CardTitle className="text-white">Transactions by Type</CardTitle>
            <CardDescription className="text-gray-400">Distribution of transaction types</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.transactionsByType}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {analytics.transactionsByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Users */}
      <Card className="bg-gradient-card backdrop-blur-sm border-white/10">
        <CardHeader>
          <CardTitle className="text-white">Recent Users</CardTitle>
          <CardDescription className="text-gray-400">Latest user registrations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analytics.recentUsers.map((user, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-black/20 rounded-lg">
                <div>
                  <p className="text-white font-medium">{user.username || 'Anonymous'}</p>
                  <p className="text-gray-400 text-sm">
                    Joined {new Date(user.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <Badge variant={user.wallet_address ? "default" : "secondary"}>
                    {user.wallet_address ? "Wallet Connected" : "No Wallet"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminAnalytics;
