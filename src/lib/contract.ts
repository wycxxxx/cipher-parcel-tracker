/**
 * Smart Contract Interaction Utilities
 * Handles all interactions with EncryptedParcelTariff contract
 */

import { Contract, BrowserProvider, JsonRpcSigner, ethers } from 'ethers';

// Contract ABI - Based on contracts/index.sol
const CONTRACT_ABI = [
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "sender",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "categoryHandle",
        "type": "bytes32"
      }
    ],
    "name": "ParcelClassified",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "externalEuint8",
        "name": "weightExt",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "proof",
        "type": "bytes"
      }
    ],
    "name": "classifyWeight",
    "outputs": [
      {
        "internalType": "euint8",
        "name": "categoryCt",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

export type TransactionStep = "idle" | "encrypting" | "generating-proof" | "submitting" | "confirming" | "complete";

export interface ClassificationResult {
  txHash: string;
  categoryHandle: string;
  category?: number;
  gasUsed?: string;
  blockNumber?: number;
}

/**
 * GetContract实例
 */
export function getContract(
  contractAddress: string,
  signerOrProvider: JsonRpcSigner | BrowserProvider
): Contract {
  return new Contract(contractAddress, CONTRACT_ABI, signerOrProvider);
}

/**
 * 调用Contract的 classifyWeight 函数
 *
 * @param contract - Contract实例
 * @param encryptedWeight - Encrypt的重量 handle
 * @param proof - 零知识证明
 * @returns 交易回执和Classification结果
 */
export async function classifyWeight(
  contract: Contract,
  encryptedWeight: string,
  proof: string
): Promise<ClassificationResult> {
  console.log('📤 Submitting classification transaction...');
  console.log('  → Encrypted Weight:', encryptedWeight);
  console.log('  → Proof length:', proof.length);

  try {
    // 发送交易
    const tx = await contract.classifyWeight(encryptedWeight, proof);
    console.log('  ✓ Transaction sent:', tx.hash);
    console.log('  → Waiting for confirmation...');

    // 等待交易确认
    const receipt = await tx.wait();
    console.log('  ✓ Transaction confirmed');
    console.log('  → Block number:', receipt.blockNumber);
    console.log('  → Gas used:', receipt.gasUsed.toString());

    // 解析Event日志
    const event = receipt.logs.find((log: any) => {
      try {
        const parsed = contract.interface.parseLog(log);
        return parsed?.name === 'ParcelClassified';
      } catch {
        return false;
      }
    });

    let categoryHandle = '';
    if (event) {
      const parsed = contract.interface.parseLog(event);
      categoryHandle = parsed?.args?.categoryHandle || '';
      console.log('  → Category Handle:', categoryHandle);
    }

    return {
      txHash: receipt.hash,
      categoryHandle,
      gasUsed: receipt.gasUsed.toString(),
      blockNumber: receipt.blockNumber,
    };
  } catch (error) {
    console.error('❌ Transaction failed:', error);
    if (error instanceof Error) {
      // 解析常见Error
      if (error.message.includes('user rejected')) {
        throw new Error('Transaction rejected by user');
      } else if (error.message.includes('insufficient funds')) {
        throw new Error('Insufficient funds for gas');
      } else if (error.message.includes('Invalid proof')) {
        throw new Error('Invalid encryption proof - please try again');
      }
    }
    throw error;
  }
}

/**
 * 估算 Gas 费用
 */
export async function estimateClassifyGas(
  contract: Contract,
  encryptedWeight: string,
  proof: string
): Promise<bigint> {
  try {
    const gasEstimate = await contract.classifyWeight.estimateGas(encryptedWeight, proof);
    // 添加 20% 缓冲
    return (gasEstimate * 120n) / 100n;
  } catch (error) {
    console.warn('Failed to estimate gas, using default:', error);
    // 默认 Gas limit (根据指南，FHE 操作通常需要 80k-200k)
    return 250000n;
  }
}

/**
 * Get当前 Gas 价格
 */
export async function getGasPrice(provider: BrowserProvider): Promise<string> {
  try {
    const feeData = await provider.getFeeData();
    const gasPrice = feeData.gasPrice || 0n;
    return ethers.formatUnits(gasPrice, 'gwei');
  } catch {
    return '0';
  }
}

/**
 * Listen ParcelClassified Event
 */
export function watchClassificationEvents(
  contract: Contract,
  callback: (sender: string, categoryHandle: string) => void
) {
  const filter = contract.filters.ParcelClassified();

  contract.on(filter, (sender: string, categoryHandle: string) => {
    console.log('📬 New classification event:', { sender, categoryHandle });
    callback(sender, categoryHandle);
  });

  // 返回清理函数
  return () => {
    contract.off(filter, callback);
  };
}

/**
 * Get交易回执
 */
export async function getTransactionReceipt(
  provider: BrowserProvider,
  txHash: string
) {
  try {
    return await provider.getTransactionReceipt(txHash);
  } catch (error) {
    console.error('Failed to get transaction receipt:', error);
    return null;
  }
}

/**
 * 等待交易确认（带超时）
 */
export async function waitForTransaction(
  provider: BrowserProvider,
  txHash: string,
  confirmations = 1,
  timeout = 120000 // 2 分钟
): Promise<any> {
  return Promise.race([
    provider.waitForTransaction(txHash, confirmations),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Transaction timeout')), timeout)
    ),
  ]);
}
