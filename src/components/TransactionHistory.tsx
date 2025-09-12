import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTransactions } from '@/contexts/TransactionContext';
import { useAuth } from '@/contexts/AuthContext';
import { useWeb3 } from '@/contexts/Web3Context';
import { ArrowUpRight, ArrowDownLeft, ExternalLink, Plus } from 'lucide-react';

const TransactionHistory: React.FC = () => {
  const { transactions, loading, addSampleTransactions } = useTransactions();
  const { user } = useAuth();
  const { account } = useWeb3();

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getTokenSymbol = (token: string) => {
    const presets: Record<string, string> = {
      '0x0000000000000000000000000000000000000000': 'BDAG',
      '0x00000000000000000000000000000000000000B1': 'BTC',
      '0x3333333333333333333333333333333333333333': 'ETH',
      '0x1111111111111111111111111111111111111111': 'USDT',
      '0x2222222222222222222222222222222222222222': 'USDC',
      '0x00000000000000000000000000000000000000S0': 'SOL',
    };
    return presets[token] || 'TOKEN';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'pending': return 'bg-yellow-500';
      case 'failed': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <Card className="bg-gradient-card backdrop-blur-sm border-white/10">
        <CardHeader>
          <CardTitle className="text-white">Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-white/60 text-center py-4">Loading transactions...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-card backdrop-blur-sm border-white/10">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-white">Transaction History</CardTitle>
        {transactions.length === 0 && (
          <Button
            onClick={addSampleTransactions}
            size="sm"
            variant="outline"
            className="border-white/20 text-white hover:bg-white/10"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Sample Data
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {!user ? (
          <div className="text-center py-8">
            <div className="text-white/60 mb-4">Please sign in to view transactions</div>
            <div className="text-white/40 text-sm">
              Sign in to your account to see your transaction history
            </div>
          </div>
        ) : !account ? (
          <div className="text-center py-8">
            <div className="text-white/60 mb-4">Connect your wallet</div>
            <div className="text-white/40 text-sm">
              Connect your wallet to view and create transactions
            </div>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-white/60 mb-4">No transactions yet</div>
            <div className="text-white/40 text-sm mb-4">
              Connect your wallet and make some transactions to see them here
            </div>
            <div className="text-white/30 text-xs">
              Debug: User: {user?.uid}, Account: {account}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-3 bg-black/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/10 rounded-full">
                    {tx.type === 'send' ? (
                      <ArrowUpRight className="w-4 h-4 text-red-400" />
                    ) : (
                      <ArrowDownLeft className="w-4 h-4 text-green-400" />
                    )}
                  </div>
                  <div>
                    <div className="text-white font-medium">
                      {tx.type === 'send' ? 'Sent' : 'Received'} {getTokenSymbol(tx.token)}
                    </div>
                    <div className="text-white/60 text-sm">
                      {tx.type === 'send' ? 'To:' : 'From:'} {formatAddress(tx.type === 'send' ? tx.to : tx.from)}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white font-medium">{tx.amount} {getTokenSymbol(tx.token)}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={`${getStatusColor(tx.status)} text-white text-xs`}>
                      {tx.status}
                    </Badge>
                    {tx.txHash && (
                      <a
                        href={`https://primordial.bdagscan.com/tx/${tx.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white/60 hover:text-white"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TransactionHistory;
