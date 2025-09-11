
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import ContractInfo from "@/components/ContractInfo";
import CurrencyExchange from "@/components/CurrencyExchange";
import BorrowLend from "@/components/BorrowLend";
import ProfileSection from "@/components/ProfileSection";
import AdminAnalytics from "@/components/AdminAnalytics";
import DashboardHeader from "@/components/DashboardHeader";
import AIInsights from "@/components/AIInsights";
import WalletActions from "@/components/WalletActions";
import TransactionHistory from "@/components/TransactionHistory";
import EmailVerificationBanner from "@/components/EmailVerificationBanner";
import EmailVerificationGuard from "@/components/EmailVerificationGuard";
import NFTRewards from "@/components/NFTRewards";
import { useAuth } from "@/contexts/AuthContext";
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { LogOut, User, BarChart3 } from "lucide-react";

const Index = () => {
  const [activeTab, setActiveTab] = useState("nft-rewards");
  const [isAdmin, setIsAdmin] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/auth");
    } else {
      checkAdminStatus();
    }
  }, [user, navigate]);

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

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  return (
    <EmailVerificationGuard>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="container mx-auto px-4 py-4">
          {/* Header with sign out - compact layout */}
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <DashboardHeader />
            </div>
            <Button
              onClick={handleSignOut}
              variant="ghost"
              size="sm"
              className="text-white/80 hover:text-white hover:bg-white/10 ml-4"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
          
          {/* AI Insights Section */}
          <AIInsights />
          
          <div className="mt-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className={`grid w-full ${isAdmin ? 'grid-cols-5' : 'grid-cols-4'} bg-black/20 backdrop-blur-sm border border-white/10`}>
                <TabsTrigger 
                  value="nft-rewards" 
                  className="data-[state=active]:bg-gradient-defi data-[state=active]:text-white text-gray-300 transition-all duration-300"
                >
                  🎁 NFT Rewards
                </TabsTrigger>
                <TabsTrigger 
                  value="exchange" 
                  className="data-[state=active]:bg-gradient-defi data-[state=active]:text-white text-gray-300 transition-all duration-300"
                >
                  💱 Exchange
                </TabsTrigger>
                <TabsTrigger 
                  value="borrow-lend" 
                  className="data-[state=active]:bg-gradient-defi data-[state=active]:text-white text-gray-300 transition-all duration-300"
                >
                  🏦 Borrow/Lend
                </TabsTrigger>
                <TabsTrigger 
                  value="profile" 
                  className="data-[state=active]:bg-gradient-defi data-[state=active]:text-white text-gray-300 transition-all duration-300"
                >
                  <User className="h-4 w-4 mr-1" />
                  Profile
                </TabsTrigger>
                {isAdmin && (
                  <TabsTrigger 
                    value="analytics" 
                    className="data-[state=active]:bg-gradient-defi data-[state=active]:text-white text-gray-300 transition-all duration-300"
                  >
                    <BarChart3 className="h-4 w-4 mr-1" />
                    Analytics
                  </TabsTrigger>
                )}
              </TabsList>
              
              <TabsContent value="nft-rewards" className="mt-6 animate-fade-in">
                <NFTRewards />
              </TabsContent>
              
              <TabsContent value="exchange" className="mt-6 animate-fade-in">
                <CurrencyExchange />
              </TabsContent>
              
              <TabsContent value="borrow-lend" className="mt-6 animate-fade-in">
                <BorrowLend />
              </TabsContent>
              
              <TabsContent value="profile" className="mt-6 animate-fade-in">
                <div className="space-y-6">
                  <ProfileSection />
                  <WalletActions />
                  <TransactionHistory />
                  <ContractInfo />
                </div>
              </TabsContent>
              
              {isAdmin && (
                <TabsContent value="analytics" className="mt-6 animate-fade-in">
                  <AdminAnalytics />
                </TabsContent>
              )}
            </Tabs>
          </div>
        </div>
      </div>
    </EmailVerificationGuard>
  );
};

export default Index;
