import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useTransactions } from '@/contexts/TransactionContext';
import { ArrowUpRight, ArrowDownLeft, ExternalLink } from 'lucide-react';

const TransactionHistory: React.FC = () => {
  const { transactions, loading } = useTransactions();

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
      <CardHeader>
        <CardTitle className="text-white">Transaction History</CardTitle>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="text-white/60 text-center py-4">No transactions yet</div>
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
                      To: {formatAddress(tx.to)}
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
