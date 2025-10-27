/**
 * FHE SDK React Hook
 * 提供 FHE Encrypt功能的 React 集成
 */

import { useState, useEffect, useCallback } from 'react';
import { initializeFHE, getFHEInstance, encryptUint8, type FheInstance } from '@/lib/fhe';

interface UseFHEReturn {
  fhe: FheInstance | null;
  isInitialized: boolean;
  isInitializing: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  encryptWeight: (weight: number, contractAddress: string, userAddress: string) => Promise<{ handle: string; proof: string }>;
}

/**
 * useFHE Hook
 * 延迟Initialize策略：不在组件挂载时自动Initialize，避免阻塞页面Loading
 */
export function useFHE(): UseFHEReturn {
  const [fhe, setFhe] = useState<FheInstance | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 检查是否已有实例
  useEffect(() => {
    const existingInstance = getFHEInstance();
    if (existingInstance) {
      setFhe(existingInstance);
      setIsInitialized(true);
    }
  }, []);

  // Initialize函数
  const initialize = useCallback(async () => {
    if (isInitialized || isInitializing) {
      return;
    }

    setIsInitializing(true);
    setError(null);

    try {
      const instance = await initializeFHE();
      setFhe(instance);
      setIsInitialized(true);
      console.log('✓ FHE hook initialized');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to initialize FHE';
      setError(errorMessage);
      console.error('❌ FHE initialization error:', err);
      throw err;
    } finally {
      setIsInitializing(false);
    }
  }, [isInitialized, isInitializing]);

  // Encrypt重量的便捷方法
  const encryptWeight = useCallback(
    async (weight: number, contractAddress: string, userAddress: string) => {
      // 确保 SDK 已Initialize
      if (!fhe) {
        await initialize();
      }

      return encryptUint8(weight, contractAddress, userAddress);
    },
    [fhe, initialize]
  );

  return {
    fhe,
    isInitialized,
    isInitializing,
    error,
    initialize,
    encryptWeight,
  };
}
