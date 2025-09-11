import { useCallback, useState } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { useTransactions } from '@/contexts/TransactionContext';
import { toast } from 'sonner';
import Web3 from 'web3';

const ERC20_ABI = [
  {
    "constant": false,
    "inputs": [
      { "name": "_to", "type": "address" },
      { "name": "_value", "type": "uint256" }
    ],
    "name": "transfer",
    "outputs": [ { "name": "", "type": "bool" } ],
    "type": "function"
  },
  {
    "constant": true,
    "inputs": [ { "name": "", "type": "address" } ],
    "name": "balanceOf",
    "outputs": [ { "name": "", "type": "uint256" } ],
    "type": "function"
  },
  {
    "constant": true,
    "inputs": [],
    "name": "decimals",
    "outputs": [ { "name": "", "type": "uint8" } ],
    "type": "function"
  }
];

export const useTokenTransfer = () => {
  const { web3, account } = useWeb3();
  const { addTransaction } = useTransactions();
  const [loading, setLoading] = useState(false);

  const sendNative = useCallback(async (to: string, amountEther: string) => {
    if (!web3 || !account) {
      toast.error('Connect wallet first');
      return;
    }
    try {
      setLoading(true);
      const value = web3.utils.toWei(amountEther, 'ether');
      const tx = await web3.eth.sendTransaction({ from: account, to, value, gas: '21000' });
      toast.success(`Sent native tokens: ${tx.transactionHash}`);
      
      // Add to transaction history
      console.log('Adding transaction to history:', {
        from: account,
        to,
        amount: amountEther,
        token: 'BDAG',
        txHash: tx.transactionHash,
        status: 'completed',
        type: 'send',
      });
      await addTransaction({
        from: account,
        to,
        amount: amountEther,
        token: 'BDAG',
        txHash: tx.transactionHash,
        status: 'completed',
        type: 'send',
      });
      
      return tx;
    } catch (e: any) {
      console.error('sendNative error', e);
      toast.error(e?.message || 'Failed to send');
    } finally {
      setLoading(false);
    }
  }, [web3, account]);

  const sendERC20 = useCallback(async (tokenAddress: string, to: string, amount: string) => {
    if (!web3 || !account) {
      toast.error('Connect wallet first');
      return;
    }
    try {
      setLoading(true);
      const contract = new (web3 as Web3).eth.Contract(ERC20_ABI as any, tokenAddress);
      const decimals = await contract.methods.decimals().call();
      const value = (web3 as Web3).utils.toBN((web3 as Web3).utils.toWei(amount, 'ether'))
        .div((web3 as Web3).utils.toBN(10).pow((web3 as Web3).utils.toBN(18 - Number(decimals))));
      const tx = await contract.methods.transfer(to, value).send({ from: account, gas: '100000' });
      toast.success(`Sent tokens: ${tx.transactionHash}`);
      
      // Add to transaction history
      await addTransaction({
        from: account,
        to,
        amount,
        token: tokenAddress, // Use address as token identifier for ERC20
        tokenAddress,
        txHash: tx.transactionHash,
        status: 'completed',
        type: 'send',
      });
      
      return tx;
    } catch (e: any) {
      console.error('sendERC20 error', e);
      toast.error(e?.message || 'Failed to send token');
    } finally {
      setLoading(false);
    }
  }, [web3, account]);

  return { sendNative, sendERC20, loading };
};


