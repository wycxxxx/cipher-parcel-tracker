# FHE Parcel Classification System

A fully homomorphic encryption (FHE) based parcel classification system using Zama's fhEVM technology.

## Overview

This project implements a privacy-preserving parcel weight classification system where:
- Weight data is encrypted on the client-side
- Classification happens in encrypted state on-chain
- Only classification results (S/M/L/XL) are revealed, never the actual weight

## Features

- **FHE-based Encryption**: Client-side encryption using Zama's relayer SDK
- **Smart Contract**: Deployed on Sepolia testnet
- **Zero-Knowledge Proofs**: Validates encrypted data without revealing content
- **Real-time Monitoring**: Discovery page shows global classification events
- **History Tracking**: Personal classification history from blockchain
- **MetaMask Integration**: Seamless Web3 wallet connection

## Tech Stack

### Frontend
- React 18.3 + TypeScript 5.8
- Vite 5.4
- shadcn/ui components
- TailwindCSS

### Blockchain
- Solidity 0.8.24
- Hardhat 2.22
- Ethers.js v6
- Zama FHE SDK 0.2.0

### Deployment
- Vercel (Frontend)
- Sepolia Testnet (Smart Contract)

## Smart Contract

**Contract Address**: `0x12cEDE7b9adb335A1b5b3042144BB24B85223006`
**Network**: Sepolia Testnet
**Explorer**: [View on Etherscan](https://sepolia.etherscan.io/address/0x12cEDE7b9adb335A1b5b3042144BB24B85223006)

## Classification Categories

| Category | Weight Range |
|----------|-------------|
| S        | < 5 kg      |
| M        | 5-19 kg     |
| L        | 20-49 kg    |
| XL       | ≥ 50 kg     |

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Configuration

Create a `.env` file:

```env
VITE_CONTRACT_ADDRESS=0x12cEDE7b9adb335A1b5b3042144BB24B85223006
VITE_SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
VITE_SEPOLIA_CHAIN_ID=11155111
```

## Usage

1. **Connect Wallet**: Click "Connect Wallet" and approve MetaMask connection
2. **Classify**: Navigate to Classifier page, enter weight, submit
3. **View History**: Check your past classifications on History page
4. **Explore Network**: View global events on Discovery page

## Smart Contract Development

```bash
cd hardhat

# Install dependencies
npm install

# Compile contracts
npx hardhat compile

# Deploy to Sepolia
npx hardhat run scripts/deploy.ts --network sepolia
```

## Architecture

### Client Flow
```
User Input → FHE Encryption → ZK Proof Generation → Transaction Submit
→ Smart Contract Classification → Result Display
```

### Privacy Guarantees
- Weight values never leave client in plaintext
- On-chain computation in encrypted state
- Only classification result is publicly decryptable
- ACL (Access Control List) manages permissions

## Key Files

- `src/lib/fhe.ts` - FHE SDK integration
- `src/lib/contract.ts` - Smart contract interactions
- `src/hooks/useHistory.ts` - Blockchain history queries
- `src/hooks/useDiscovery.ts` - Global event monitoring
- `contracts/index.sol` - FHE smart contract

## Browser Requirements

- Modern browser with WebAssembly support
- SharedArrayBuffer support (requires CORP/COEP headers)
- MetaMask extension

## Performance

- **FHE Initialization**: ~2-5 seconds (first load)
- **Encryption Time**: ~1-2 seconds
- **Transaction Confirmation**: ~10-30 seconds (Sepolia)
- **WASM Size**: 5.2 MB (cached after first load)

## Security

- Client-side encryption
- Zero-knowledge proofs
- ACL permission management
- No weight data exposure
- Vercel deployment with security headers

## License

MIT

## Links

- **Live Demo**: [Vercel Deployment](https://cipher-parcel-tracker-main-1cv0mz09w-wycxxx777s-projects.vercel.app)
- **Smart Contract**: [Sepolia Etherscan](https://sepolia.etherscan.io/address/0x12cEDE7b9adb335A1b5b3042144BB24B85223006)
- **Zama Documentation**: [fhEVM Docs](https://docs.zama.ai/fhevm)

## Acknowledgments

Built with Zama's FHE technology for private smart contracts.
