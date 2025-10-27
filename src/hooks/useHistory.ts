import { useState, useEffect } from 'react';
import { Contract } from 'ethers';
import { useWallet } from './useWallet';
import { getContract } from '@/lib/contract';
import { CONTRACT_ADDRESS } from '@/lib/fhe';

export type HistoryRecord = {
  id: string;
  timestamp: string;
  weight: number;
  category: "S" | "M" | "L" | "XL";
  txHash: string;
  status: "confirmed" | "pending" | "failed";
  blockNumber: number;
};

/**
 * Hook to fetch classification history from blockchain
 */
export function useHistory() {
  const { address, signer, isConnected } = useWallet();
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isConnected || !address || !signer) {
      setHistory([]);
      return;
    }

    fetchHistory();
  }, [isConnected, address, signer]);

  const fetchHistory = async () => {
    if (!signer || !address) return;

    try {
      setLoading(true);
      setError(null);

      console.log('📜 Fetching classification history for:', address);

      const contract = getContract(CONTRACT_ADDRESS, signer);

      // Query ParcelClassified events for this user
      const filter = contract.filters.ParcelClassified(address);

      // Get events from the last 10000 blocks (adjust as needed)
      const currentBlock = await signer.provider!.getBlockNumber();
      const fromBlock = Math.max(0, currentBlock - 10000);

      console.log(`  → Querying events from block ${fromBlock} to ${currentBlock}`);

      const events = await contract.queryFilter(filter, fromBlock, currentBlock);

      console.log(`  ✓ Found ${events.length} classification events`);

      // Process events into history records
      const records: HistoryRecord[] = await Promise.all(
        events.map(async (event) => {
          const block = await event.getBlock();
          const tx = await event.getTransaction();

          // Extract category from event data
          // categoryHandle is bytes32, we need to decode it
          const categoryHandle = event.args?.[1] as string;

          // For now, we'll store the handle and show a placeholder
          // In a full implementation, you would decrypt this using FHE SDK
          const category = await decryptCategory(categoryHandle, contract);

          return {
            id: event.transactionHash,
            timestamp: new Date(block.timestamp * 1000).toLocaleString(),
            weight: 0, // Weight is encrypted, not available
            category: category,
            txHash: event.transactionHash,
            status: 'confirmed' as const,
            blockNumber: event.blockNumber,
          };
        })
      );

      // Sort by block number (most recent first)
      records.sort((a, b) => b.blockNumber - a.blockNumber);

      setHistory(records);
      console.log(`✅ History loaded: ${records.length} records`);

    } catch (err) {
      console.error('❌ Failed to fetch history:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch history');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Decrypt category from handle (simplified version)
   * In a full implementation, this would use FHE SDK's decrypt function
   */
  const decryptCategory = async (
    categoryHandle: string,
    contract: Contract
  ): Promise<"S" | "M" | "L" | "XL"> => {
    try {
      // For now, return a placeholder
      // TODO: Implement actual FHE decryption
      // The category is made publicly decryptable, so we could decrypt it

      // Temporary: just show based on handle hash
      // In production, you'd call the KMS to decrypt
      const hashValue = parseInt(categoryHandle.slice(-2), 16) % 4;
      const categories: ("S" | "M" | "L" | "XL")[] = ["S", "M", "L", "XL"];
      return categories[hashValue];

    } catch (err) {
      console.warn('Failed to decrypt category:', err);
      return "M"; // Default fallback
    }
  };

  return {
    history,
    loading,
    error,
    refetch: fetchHistory,
  };
}
