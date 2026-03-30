# 🗳️ ZK-Voting — Anonymous Decentralized Voting System

> **Private, verifiable, on-chain voting powered by zk-SNARKs on Ethereum.**

A fully functional decentralized voting platform where users vote anonymously using Groth16 zk-SNARK proofs. The system ensures voter privacy through zero-knowledge proofs while preventing double-voting via nullifier hashes — all verified on the Ethereum blockchain.

---

## 📐 Architecture

```
┌──────────────────────────────────────────────────────┐
│                    Frontend (React/TS)                │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────┐  │
│  │ RainbowKit│  │ SnarkJS Proof │  │   Dashboard    │  │
│  │  Wallet   │  │  Generator   │  │   & Vote UI    │  │
│  └────┬─────┘  └──────┬───────┘  └───────┬────────┘  │
│       │               │                  │           │
└───────┼───────────────┼──────────────────┼───────────┘
        │               │                  │
        ▼               ▼                  ▼
┌──────────────────────────────────────────────────────┐
│              Ethereum Smart Contracts                │
│  ┌──────────────┐    ┌───────────────────────────┐   │
│  │ Verifier.sol │◄───│       Voting.sol           │   │
│  │  (Groth16)   │    │  • Merkle root storage     │   │
│  │              │    │  • Nullifier tracking       │   │
│  └──────────────┘    │  • Vote aggregation         │   │
│                      └───────────────────────────┘   │
└──────────────────────────────────────────────────────┘
        ▲
        │ Proof verification
        │
┌──────────────────────────────────────────────────────┐
│                ZK Circuits (Circom)                   │
│  ┌──────────────┐    ┌───────────────────────────┐   │
│  │ merkle.circom│◄───│       vote.circom          │   │
│  │  Poseidon    │    │  • Identity commitment     │   │
│  │  MerkleTree  │    │  • Membership proof        │   │
│  └──────────────┘    │  • Nullifier hash          │   │
│                      │  • Vote commitment          │   │
│                      └───────────────────────────┘   │
└──────────────────────────────────────────────────────┘
```

## 🔒 How Zero-Knowledge Voting Works

1. **Voter Registration** — Voters generate a secret identity (`nullifier + secret`). The identity commitment (`Poseidon(nullifier, secret)`) is added to a Merkle tree. The Merkle root is stored on-chain.

2. **Vote Casting** — When voting, the voter generates a ZK proof that:
   - ✅ Their identity commitment exists in the Merkle tree (voter eligibility)
   - ✅ A unique `nullifierHash` is derived (prevents double-voting)
   - ✅ The `voteCommitment` binds their choice to the proof
   - ❌ The voter's identity, Merkle path, or leaf index is **never revealed**

3. **On-Chain Verification** — The smart contract verifies the ZK proof using the Groth16 verifier, checks the nullifier hasn't been used, and records the vote.

---

## 📁 Monorepo Structure

```
cns_proj/
├── packages/
│   ├── circuits/                # 🔐 ZK Circuits (Circom)
│   │   ├── src/
│   │   │   ├── vote.circom      # Main voting circuit
│   │   │   └── merkle.circom    # Merkle tree proof
│   │   └── scripts/
│   │       ├── compile.sh       # Compile circuit
│   │       ├── setup.sh         # Trusted setup (Powers of Tau)
│   │       └── generate_input.js # Generate test inputs
│   │
│   ├── contracts/               # 📜 Smart Contracts (Solidity)
│   │   ├── contracts/
│   │   │   ├── Verifier.sol     # Groth16 verifier
│   │   │   └── Voting.sol       # Voting logic
│   │   ├── scripts/deploy.js    # Deployment script
│   │   ├── test/Voting.test.js  # Contract tests
│   │   └── hardhat.config.js
│   │
│   └── frontend/                # 🖥️ React/TypeScript UI
│       ├── src/
│       │   ├── App.tsx          # Main application
│       │   ├── components/      # UI components
│       │   ├── config/          # Wagmi/contract config
│       │   └── utils/           # ZK proof & Merkle utils
│       └── index.html
│
├── package.json                 # Monorepo root
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- **Circom** ≥ 2.1.6 ([Install Guide](https://docs.circom.io/getting-started/installation/))

### 1. Install Dependencies

```bash
cd cns_proj
npm install
```

### 2. Start Local Ethereum Node

```bash
# Terminal 1: Start Hardhat local node
npm run contracts:node
```

This starts a local Ethereum node at `http://127.0.0.1:8545` with pre-funded test accounts.

### 3. Compile & Deploy Contracts

```bash
# Terminal 2: Compile Solidity contracts
npm run contracts:compile

# Deploy to local node
npm run contracts:deploy
```

Note the deployed contract addresses and update `packages/frontend/src/config/contracts.ts`.

### 4. Start Frontend

```bash
# Terminal 3: Start React dev server
npm run frontend:dev
```

Visit `http://localhost:5173` to see the ZK-Voting dashboard!

---

## 🔐 ZK Circuit Setup (Optional — for real proofs)

### Compile the Circuit

```bash
# Requires circom installed
npm run circuits:compile
```

### Generate Test Inputs

```bash
cd packages/circuits
node scripts/generate_input.js
```

This generates:
- `build/input.json` — Circuit inputs for testing
- `build/voters.json` — Voter identities and Merkle root

### Run Trusted Setup (Powers of Tau)

```bash
npm run circuits:setup
```

This performs:
1. **Phase 1**: Powers of Tau ceremony (BN128, 2^20 constraints)
2. **Phase 2**: Groth16 circuit-specific setup
3. Exports `Verifier.sol` and `verification_key.json`

After setup, copy the generated verifier:
```bash
cp packages/circuits/keys/Verifier.sol packages/contracts/contracts/Verifier.sol
```

### Generate & Verify a Proof

```bash
cd packages/circuits

# Generate witness
node build/vote_js/generate_witness.js build/vote_js/vote.wasm build/input.json build/witness.wtns

# Generate proof
npx snarkjs groth16 prove keys/vote_final.zkey build/witness.wtns build/proof.json build/public.json

# Verify proof locally
npx snarkjs groth16 verify keys/verification_key.json build/public.json build/proof.json
```

---

## 🧪 Testing

### Smart Contract Tests

```bash
npm run contracts:test
```

```
  ZK-Voting System
    Poll Creation
      ✓ should create a poll successfully
      ✓ should reject poll with no options
      ✓ should reject poll with invalid time range
      ✓ should return correct poll details
    Vote Casting
      ✓ should cast vote with valid proof
      ✓ should prevent double-voting with same nullifier
      ✓ should reject vote for invalid option
      ✓ should correctly aggregate vote counts
    Poll Management
      ✓ should allow creator to pause a poll
      ✓ should prevent non-creator from changing poll status
      ✓ should prevent voting on paused poll
    Nullifier Tracking
      ✓ should correctly report nullifier usage
```

---

## 🔧 Technical Details

### ZK Circuit (vote.circom)

| Signal | Type | Description |
|--------|------|-------------|
| `nullifier` | Private Input | Voter's secret nullifier |
| `secret` | Private Input | Voter's secret key |
| `pathElements[20]` | Private Input | Merkle proof siblings |
| `pathIndices[20]` | Private Input | Merkle path direction |
| `root` | Public Input | Merkle root of voters |
| `voteOption` | Public Input | Vote choice (0, 1, 2...) |
| `nullifierHash` | Public Output | Hash to prevent double-voting |
| `voteCommitment` | Public Output | Binding of vote to identity |

### Smart Contract (Voting.sol)

| Function | Description |
|----------|-------------|
| `createPoll()` | Create a new anonymous poll with Merkle root |
| `castVote()` | Submit vote with ZK proof |
| `getResults()` | Get vote counts per option |
| `isNullifierUsed()` | Check if a nullifier has voted |
| `setPollStatus()` | Pause/end a poll (creator only) |

### Security Model

- **Privacy**: Voter identity is never revealed. Only the nullifier hash (irreversible) goes on-chain.
- **Double-Vote Prevention**: The circuit deterministically computes `nullifierHash = Poseidon(nullifier, nullifier)`. The contract rejects duplicate nullifier hashes.
- **Eligibility**: Only voters whose identity commitments are in the Merkle tree can generate valid proofs.
- **Integrity**: Groth16 proofs are verified on-chain by the Verifier contract.

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| ZK Circuits | Circom 2.1.6, Poseidon Hash, Groth16 |
| Smart Contracts | Solidity 0.8.24, Hardhat |
| Frontend | React 18, TypeScript, Vite |
| Wallet | RainbowKit, Wagmi, viem |
| Proof System | SnarkJS (client-side) |
| Network | Ethereum (Hardhat local / Sepolia testnet) |

---

## 🗺️ Roadmap

- [ ] PLONK support (universal trusted setup)
- [ ] Cross-chain voting bridges
- [ ] Semaphore integration for group membership
- [ ] IPFS storage for poll metadata
- [ ] Governance token gating
- [ ] Mobile-responsive PWA

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.
