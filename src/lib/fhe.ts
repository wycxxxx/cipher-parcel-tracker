/**
 * FHE SDK Initialization and Utility Functions
 * Based on Zama FHE Complete Guide - Best Practices
 */

import {
  createInstance,
  initSDK,
  SepoliaConfig as SDKSepoliaConfig,
  type FhevmInstance
} from '@zama-fhe/relayer-sdk/web';
import { getAddress, hexlify } from 'ethers';

// Type alias for convenience
export type FheInstance = FhevmInstance;

// Sepolia 测试网配置
export const SEPOLIA_CONFIG = {
  chainId: 11155111,
  rpcUrl: "https://ethereum-sepolia-rpc.publicnode.com",
  chainName: "Sepolia",
  // Gateway Contract地址从环境变量读取
  gateway: import.meta.env.VITE_GATEWAY_ADDRESS || "",
} as const;

// Contract地址从环境变量读取
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "";

// SDK 实例缓存（单例模式）
let fheInstance: FhevmInstance | null = null;
let initPromise: Promise<FhevmInstance> | null = null;

/**
 * Initialize FHE SDK
 * 采用单例模式，避免重复Initialize
 * 根据指南: 只在需要时才Initialize，避免页面Loading时阻塞
 */
export async function initializeFHE(): Promise<FhevmInstance> {
  // 如果已经Initialize，直接返回
  if (fheInstance) {
    console.log('✓ FHE instance already initialized');
    return fheInstance;
  }

  // 如果正在Initialize，等待Initialize完成
  if (initPromise) {
    console.log('⏳ Waiting for FHE initialization...');
    return initPromise;
  }

  console.log('🚀 Starting FHE SDK initialization...');

  initPromise = (async () => {
    try {
      // Step 1: Initialize WASM 模块 (2-3MB, 需要2-5秒)
      console.log('  → Loading WASM module...');
      await initSDK();
      console.log('  ✓ WASM module loaded');

      // Step 2: Create FHE 实例（使用 Sepolia 配置）
      console.log('  → Creating FHE instance for Sepolia...');

      // 直接使用 SDK 提供的 SepoliaConfig
      const instance = await createInstance(SDKSepoliaConfig);

      console.log('  ✓ FHE instance created successfully');

      fheInstance = instance;
      return instance;
    } catch (error) {
      // InitializeFailed，清空 promise 以允许重试
      initPromise = null;
      console.error('❌ FHE initialization failed:', error);
      throw new Error(`Failed to initialize FHE SDK: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  })();

  return initPromise;
}

/**
 * Get当前 FHE 实例
 * 如果未Initialize，返回 null
 */
export function getFHEInstance(): FhevmInstance | null {
  return fheInstance;
}

/**
 * Encrypt单个 uint8 值（0-255）
 * 用于包裹重量Encrypt
 *
 * @param value - 要Encrypt的数值 (0-255)
 * @param contractAddress - Contract地址（必须是 checksum 格式）
 * @param userAddress - 用户地址
 * @returns Encrypt后的 handle 和 proof
 */
export async function encryptUint8(
  value: number,
  contractAddress: string,
  userAddress: string
): Promise<{ handle: string; proof: string }> {
  if (value < 0 || value > 255) {
    throw new Error(`Value must be between 0 and 255, got: ${value}`);
  }

  // Get或Initialize FHE 实例
  const fhe = await initializeFHE();

  // 确保地址是 checksum 格式（关键！）
  const contractAddr = getAddress(contractAddress) as `0x${string}`;

  console.log('🔐 Encrypting value:', value);
  console.log('  → Contract:', contractAddr);
  console.log('  → User:', userAddress);

  // CreateEncrypt输入
  const input = fhe.createEncryptedInput(contractAddr, userAddress);

  // 添加 uint8 值
  input.add8(value);

  // 执行Encrypt并生成零知识证明
  console.log('  → Generating encryption and ZK proof...');
  const { handles, inputProof } = await input.encrypt();

  console.log('  ✓ Encryption complete');
  console.log('  → Handle:', handles[0]);

  // 转换为十六进制字符串
  return {
    handle: hexlify(handles[0]),
    proof: hexlify(inputProof)
  };
}

/**
 * Encrypt多个值（批量Encrypt）
 * 根据指南: 多个参数必须用同一个 proof
 */
export async function encryptMultipleValues(
  values: Array<{ type: 'uint8' | 'uint16' | 'uint32' | 'uint64' | 'bool'; value: number | bigint | boolean }>,
  contractAddress: string,
  userAddress: string
): Promise<{ handles: string[]; proof: string }> {
  const fhe = await initializeFHE();
  const contractAddr = getAddress(contractAddress) as `0x${string}`;

  const input = fhe.createEncryptedInput(contractAddr, userAddress);

  // 按顺序添加所有值
  for (const { type, value } of values) {
    switch (type) {
      case 'uint8':
        input.add8(Number(value));
        break;
      case 'uint16':
        input.add16(Number(value));
        break;
      case 'uint32':
        input.add32(Number(value));
        break;
      case 'uint64':
        input.add64(BigInt(value));
        break;
      case 'bool':
        input.addBool(Boolean(value));
        break;
    }
  }

  const { handles, inputProof } = await input.encrypt();

  return {
    handles: handles.map(h => hexlify(h)),
    proof: hexlify(inputProof)
  };
}

/**
 * 验证地址格式
 */
export function validateAddress(address: string): boolean {
  try {
    getAddress(address);
    return true;
  } catch {
    return false;
  }
}

/**
 * 格式化交易哈希（显示前后部分）
 */
export function formatTxHash(hash: string, prefixLen = 10, suffixLen = 8): string {
  if (hash.length <= prefixLen + suffixLen) return hash;
  return `${hash.slice(0, prefixLen)}...${hash.slice(-suffixLen)}`;
}

/**
 * Classification映射
 */
export const CATEGORY_MAP = {
  0: 'S',
  1: 'M',
  2: 'L',
  3: 'XL',
} as const;

export const CATEGORY_RANGES = {
  S: '< 5 kg',
  M: '5 - 19 kg',
  L: '20 - 49 kg',
  XL: '≥ 50 kg',
} as const;

export type Category = keyof typeof CATEGORY_RANGES;

/**
 * 将数字Classification转换为字符串
 */
export function getCategoryLabel(categoryNum: number): Category {
  return CATEGORY_MAP[categoryNum as keyof typeof CATEGORY_MAP] || 'XL';
}

/**
 * GetClassification范围
 */
export function getCategoryRange(category: Category): string {
  return CATEGORY_RANGES[category];
}

/**
 * 根据重量预测Classification（用于UI显示）
 */
export function predictCategory(weight: number): Category {
  if (weight < 5) return 'S';
  if (weight < 20) return 'M';
  if (weight < 50) return 'L';
  return 'XL';
}
