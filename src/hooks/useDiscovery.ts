import { useState, useEffect } from 'react';
import { Contract } from 'ethers';
import { useWallet } from './useWallet';
import { getContract } from '@/lib/contract';
import { CONTRACT_ADDRESS } from '@/lib/fhe';

export type ClassificationEvent = {
  id: string;
  timestamp: string;
  category: "S" | "M" | "L" | "XL";
  address: string;
  blockNumber: number;
};

export type CategoryStats = {
  S: number;
  M: number;
  L: number;
  XL: number;
};

/**
 * Hook to fetch global classification events and statistics
 */
export function useDiscovery() {
  const { signer, isConnected } = useWallet();
  const [events, setEvents] = useState<ClassificationEvent[]>([]);
  const [stats, setStats] = useState<CategoryStats>({ S: 0, M: 0, L: 0, XL: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isConnected || !signer) {
      setEvents([]);
      setStats({ S: 0, M: 0, L: 0, XL: 0 });
      return;
    }

    fetchEvents();

    // Set up real-time event listener
    const contract = getContract(CONTRACT_ADDRESS, signer);
    const filter = contract.filters.ParcelClassified();

    const handleNewEvent = (sender: string, categoryHandle: string, event: any) => {
      console.log('🔔 New classification event:', { sender, categoryHandle });

      // Add new event to the list
      const newEvent: ClassificationEvent = {
        id: event.transactionHash,
        timestamp: 'Just now',
        category: 'M', // Placeholder
        address: formatAddress(sender),
        blockNumber: event.blockNumber,
      };

      setEvents(prev => [newEvent, ...prev].slice(0, 20)); // Keep only latest 20

      // Update stats
      setStats(prev => ({
        ...prev,
        M: prev.M + 1, // Placeholder
      }));
    };

    contract.on(filter, handleNewEvent);

    // Cleanup
    return () => {
      contract.off(filter, handleNewEvent);
    };
  }, [isConnected, signer]);

  const fetchEvents = async () => {
    if (!signer) return;

    try {
      setLoading(true);
      setError(null);

      console.log('📡 Fetching global classification events...');

      const contract = getContract(CONTRACT_ADDRESS, signer);

      // Query all ParcelClassified events (no address filter = global)
      const filter = contract.filters.ParcelClassified();

      // Get events from the last 5000 blocks (for performance)
      const currentBlock = await signer.provider!.getBlockNumber();
      const fromBlock = Math.max(0, currentBlock - 5000);

      console.log(`  → Querying events from block ${fromBlock} to ${currentBlock}`);

      const rawEvents = await contract.queryFilter(filter, fromBlock, currentBlock);

      console.log(`  ✓ Found ${rawEvents.length} total classification events`);

      // Process events
      const processedEvents: ClassificationEvent[] = [];
      const categoryCounts: CategoryStats = { S: 0, M: 0, L: 0, XL: 0 };

      for (const event of rawEvents) {
        try {
          const sender = event.args?.[0] as string;
          const categoryHandle = event.args?.[1] as string;

          // Decrypt category (simplified)
          const category = await decryptCategory(categoryHandle, contract);

          // Get block timestamp
          const block = await event.getBlock();
          const timestamp = formatTimestamp(block.timestamp);

          processedEvents.push({
            id: event.transactionHash,
            timestamp,
            category,
            address: formatAddress(sender),
            blockNumber: event.blockNumber,
          });

          // Update category counts
          categoryCounts[category]++;

        } catch (err) {
          console.warn('Failed to process event:', err);
        }
      }

      // Sort by block number (most recent first)
      processedEvents.sort((a, b) => b.blockNumber - a.blockNumber);

      // Keep only the latest 20 events for display
      setEvents(processedEvents.slice(0, 20));
      setStats(categoryCounts);

      console.log(`✅ Loaded ${processedEvents.length} events`);
      console.log('📊 Statistics:', categoryCounts);

    } catch (err) {
      console.error('❌ Failed to fetch discovery data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Decrypt category from handle (simplified version)
   */
  const decryptCategory = async (
    categoryHandle: string,
    contract: Contract
  ): Promise<"S" | "M" | "L" | "XL"> => {
    try {
      // Temporary: hash-based simulation
      // TODO: Implement actual FHE decryption
      const hashValue = parseInt(categoryHandle.slice(-2), 16) % 4;
      const categories: ("S" | "M" | "L" | "XL")[] = ["S", "M", "L", "XL"];
      return categories[hashValue];
    } catch (err) {
      console.warn('Failed to decrypt category:', err);
      return "M"; // Default fallback
    }
  };

  /**
   * Format blockchain address for display
   */
  const formatAddress = (address: string): string => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  /**
   * Format timestamp for display
   */
  const formatTimestamp = (blockTimestamp: number): string => {
    const now = Date.now() / 1000;
    const diff = now - blockTimestamp;

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} mins ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    return `${Math.floor(diff / 86400)} days ago`;
  };

  return {
    events,
    stats,
    loading,
    error,
    refetch: fetchEvents,
  };
}
