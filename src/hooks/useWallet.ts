/**
 * WalletConnect Hook
 * 处理 MetaMask Connect和网络切换
 */

import { useState, useEffect, useCallback } from 'react';
import { BrowserProvider, JsonRpcSigner } from 'ethers';
import { SEPOLIA_CONFIG } from '@/lib/fhe';

interface UseWalletReturn {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  chainId: number | null;
  isCorrectNetwork: boolean;
  provider: BrowserProvider | null;
  signer: JsonRpcSigner | null;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  switchToSepolia: () => Promise<void>;
}

declare global {
  interface Window {
    ethereum?: any;
  }
}

/**
 * useWallet Hook
 * 管理 MetaMask WalletConnect
 */
export function useWallet(): UseWalletReturn {
  const [address, setAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [chainId, setChainId] = useState<number | null>(null);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isConnected = !!address;
  const isCorrectNetwork = chainId === SEPOLIA_CONFIG.chainId;

  // Initialize provider
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const browserProvider = new BrowserProvider(window.ethereum);
      setProvider(browserProvider);
    }
  }, []);

  // Listen账户变化
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        // 用户断开Connect
        setAddress(null);
        setSigner(null);
        console.log('🔌 Wallet disconnected');
      } else {
        setAddress(accounts[0]);
        console.log('👛 Account changed:', accounts[0]);
      }
    };

    const handleChainChanged = (chainIdHex: string) => {
      const newChainId = parseInt(chainIdHex, 16);
      setChainId(newChainId);
      console.log('🔗 Chain changed:', newChainId);

      // 刷新页面以确保State一致（MetaMask 推荐做法）
      window.location.reload();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum?.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum?.removeListener('chainChanged', handleChainChanged);
    };
  }, []);

  // 检查当前ConnectState
  useEffect(() => {
    const checkConnection = async () => {
      if (!provider) return;

      try {
        const accounts = await provider.listAccounts();
        if (accounts.length > 0) {
          const account = accounts[0];
          setAddress(account.address);

          const network = await provider.getNetwork();
          setChainId(Number(network.chainId));

          const signer = await provider.getSigner();
          setSigner(signer);
        }
      } catch (err) {
        console.error('Failed to check connection:', err);
      }
    };

    checkConnection();
  }, [provider]);

  // ConnectWallet
  const connect = useCallback(async () => {
    if (!provider) {
      setError('MetaMask is not installed');
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      // 请求账户访问
      const accounts = await provider.send('eth_requestAccounts', []);

      if (accounts.length === 0) {
        throw new Error('No accounts found');
      }

      setAddress(accounts[0]);

      // Get signer
      const signer = await provider.getSigner();
      setSigner(signer);

      // Get网络
      const network = await provider.getNetwork();
      setChainId(Number(network.chainId));

      console.log('✓ Wallet connected:', accounts[0]);
      console.log('✓ Network:', network.chainId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to connect wallet';
      setError(errorMessage);
      console.error('❌ Wallet connection error:', err);
      throw err;
    } finally {
      setIsConnecting(false);
    }
  }, [provider]);

  // 断开Connect
  const disconnect = useCallback(() => {
    setAddress(null);
    setSigner(null);
    console.log('🔌 Wallet disconnected');
  }, []);

  // 切换到 Sepolia 网络
  const switchToSepolia = useCallback(async () => {
    if (!window.ethereum) {
      setError('MetaMask is not installed');
      return;
    }

    try {
      // 尝试切换网络
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${SEPOLIA_CONFIG.chainId.toString(16)}` }],
      });

      console.log('✓ Switched to Sepolia');
    } catch (err: any) {
      // 如果网络不存在，尝试添加
      if (err.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: `0x${SEPOLIA_CONFIG.chainId.toString(16)}`,
                chainName: SEPOLIA_CONFIG.chainName,
                rpcUrls: [SEPOLIA_CONFIG.rpcUrl],
                nativeCurrency: {
                  name: 'Sepolia ETH',
                  symbol: 'ETH',
                  decimals: 18,
                },
                blockExplorerUrls: ['https://sepolia.etherscan.io'],
              },
            ],
          });
          console.log('✓ Added and switched to Sepolia');
        } catch (addError) {
          console.error('❌ Failed to add Sepolia network:', addError);
          throw addError;
        }
      } else {
        console.error('❌ Failed to switch network:', err);
        throw err;
      }
    }
  }, []);

  return {
    address,
    isConnected,
    isConnecting,
    chainId,
    isCorrectNetwork,
    provider,
    signer,
    error,
    connect,
    disconnect,
    switchToSepolia,
  };
}
