import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFriends } from '@/contexts/FriendsContext';
import { useTokenTransfer } from '@/hooks/useTokenTransfer';
import { useWeb3 } from '@/contexts/Web3Context';
import WalletConnect from '@/components/WalletConnect';
import QRCode from 'qrcode';

const tokenPresets = [
  { symbol: 'BDAG', address: '' },
  { symbol: 'BTC', address: '0x00000000000000000000000000000000000000B1' },
  { symbol: 'ETH', address: '0x3333333333333333333333333333333333333333' },
  { symbol: 'USDT', address: '0x1111111111111111111111111111111111111111' },
  { symbol: 'USDC', address: '0x2222222222222222222222222222222222222222' },
  { symbol: 'SOL', address: '0x00000000000000000000000000000000000000S0' },
];

const WalletActions: React.FC = () => {
  const { friends, addFriend, removeFriend, loading } = useFriends();
  const { sendNative, sendERC20, loading: sending } = useTokenTransfer();
  const { account, isConnected } = useWeb3();

  // Add Friend state
  const [friendAddress, setFriendAddress] = useState('');
  const [friendAlias, setFriendAlias] = useState('');

  // Send state
  const [toAddress, setToAddress] = useState('');
  const [friendSelected, setFriendSelected] = useState('');
  const [amount, setAmount] = useState('');
  const [preset, setPreset] = useState('BDAG');

  // Receive state
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    const makeQR = async () => {
      if (!account) { setQrDataUrl(''); return; }
      const url = await QRCode.toDataURL(account, { margin: 1, width: 200 });
      setQrDataUrl(url);
    };
    makeQR();
  }, [account]);

  const friendOptions = useMemo(() => friends.map(f => ({ id: f.id, value: f.walletAddress, label: f.alias || f.walletAddress })), [friends]);

  useEffect(() => {
    if (!friendSelected) return;
    const f = friendOptions.find(x => x.id === friendSelected || x.value === friendSelected);
    if (f) setToAddress(f.value);
  }, [friendSelected]);

  const onAddFriend = async () => {
    await addFriend(friendAddress, friendAlias);
    setFriendAddress('');
    setFriendAlias('');
  };

  const onSend = async () => {
    if (!isConnected || !toAddress || !amount) return;
    const addr = tokenPresets.find(p => p.symbol === preset)?.address || '';
    if (addr) {
      await sendERC20(addr, toAddress, amount);
    } else {
      await sendNative(toAddress, amount);
    }
    setAmount('');
  };

  return (
    <Card className="bg-gradient-card backdrop-blur-sm border-white/10">
      <CardHeader>
        <CardTitle className="text-white">Wallet Actions</CardTitle>
      </CardHeader>
      <CardContent>
        {!isConnected && (
          <div className="mb-4">
            <WalletConnect />
          </div>
        )}
        <Tabs defaultValue="add" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-black/20">
            <TabsTrigger value="add" className="text-white data-[state=active]:bg-gradient-defi">Add Friend</TabsTrigger>
            <TabsTrigger value="send" className="text-white data-[state=active]:bg-gradient-defi">Send</TabsTrigger>
            <TabsTrigger value="receive" className="text-white data-[state=active]:bg-gradient-defi">Receive</TabsTrigger>
          </TabsList>

          <TabsContent value="add" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2 space-y-2">
                <Label className="text-xs text-white/80">Friend wallet address</Label>
                <Input placeholder="0x..." value={friendAddress} onChange={(e) => setFriendAddress(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-white/80">Alias (optional)</Label>
                <Input placeholder="e.g. Alice" value={friendAlias} onChange={(e) => setFriendAlias(e.target.value)} />
              </div>
            </div>
            <div className="mt-3">
              <Button onClick={onAddFriend} disabled={loading || !friendAddress}>Add Friend</Button>
            </div>
            <div className="mt-6 grid sm:grid-cols-2 gap-2">
              {friends.map(f => (
                <div key={f.id} className="flex items-center justify-between p-3 bg-black/20 rounded">
                  <div>
                    <div className="text-sm text-white font-medium">{f.alias || f.walletAddress}</div>
                    <div className="text-xs text-white/60">{f.walletAddress}</div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => removeFriend(f.id)}>Remove</Button>
                </div>
              ))}
              {friends.length === 0 && <div className="text-white/60 text-sm">No friends yet.</div>}
            </div>
          </TabsContent>

          <TabsContent value="send" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-xs text-white/80">Recipient address</Label>
                <Input placeholder="0x..." value={toAddress} onChange={(e) => setToAddress(e.target.value)} />
                <div className="mt-2">
                  <Label className="text-xs text-white/80">Or pick a friend</Label>
                  <Select value={friendSelected} onValueChange={setFriendSelected}>
                    <SelectTrigger className="bg-black/20 border-white/10 text-white mt-1">
                      <SelectValue placeholder="Select friend" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-white/10">
                      {friendOptions.map(opt => (
                        <SelectItem key={opt.id} value={opt.id} className="text-white focus:bg-white/10">{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-white/80">Amount</Label>
                <Input placeholder="e.g. 0.1" value={amount} onChange={(e) => setAmount(e.target.value)} />
                <div className="mt-2">
                  <Label className="text-xs text-white/80">Token</Label>
                  <Select value={preset} onValueChange={setPreset}>
                    <SelectTrigger className="bg-black/20 border-white/10 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-white/10">
                      {tokenPresets.map(p => (
                        <SelectItem key={p.symbol} value={p.symbol} className="text-white focus:bg-white/10">{p.symbol}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <div className="mt-3">
              <Button onClick={onSend} disabled={sending || !isConnected || !toAddress || !amount}>Send</Button>
            </div>
          </TabsContent>

          <TabsContent value="receive" className="mt-4">
            <div className="flex items-center gap-6">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="wallet-qr" className="w-44 h-44 rounded bg-white" />
              ) : (
                <div className="w-44 h-44 rounded bg-white/10 flex items-center justify-center text-white/60 text-sm">
                  {isConnected ? 'Generating QR...' : 'Connect wallet'}
                </div>
              )}
              <div className="space-y-2">
                <div className="text-white text-sm">Your address</div>
                <div className="text-white/80 text-sm font-mono">{account ? `${account.slice(0,6)}...${account.slice(-4)}` : '—'}</div>
                <Button size="sm" variant="outline" onClick={async () => account && await navigator.clipboard.writeText(account)} disabled={!account}>Copy</Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default WalletActions;


