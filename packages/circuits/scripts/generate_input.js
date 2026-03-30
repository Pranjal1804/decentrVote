/**
 * ============================================================
 * ZK-Voting: Input Generator & Merkle Tree Builder
 * ============================================================
 * 
 * This script:
 *   1. Generates voter identities (nullifier + secret)
 *   2. Builds a Merkle tree of identity commitments
 *   3. Generates witness inputs for a specific voter
 *   4. Exports the Merkle root for the smart contract
 * 
 * Uses Poseidon hash (matching the Circom circuit)
 */

const { buildPoseidon } = require("circomlibjs");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const TREE_DEPTH = 20;
const NUM_VOTERS = 5; // Demo: 5 authorized voters

// Generate a random field element (< BN128 prime)
function randomFieldElement() {
  const BN128_PRIME = BigInt("21888242871839275222246405745257275088548364400416034343698204186575808495617");
  let val;
  do {
    val = BigInt("0x" + crypto.randomBytes(32).toString("hex"));
  } while (val >= BN128_PRIME);
  return val;
}

async function main() {
  const poseidon = await buildPoseidon();
  const F = poseidon.F;

  console.log("🗳️  ZK-Voting Input Generator");
  console.log("==============================\n");

  // ── Step 1: Generate voter identities ─────────────────────
  console.log(`📋 Generating ${NUM_VOTERS} voter identities...\n`);
  
  const voters = [];
  for (let i = 0; i < NUM_VOTERS; i++) {
    const nullifier = randomFieldElement();
    const secret = randomFieldElement();
    const commitment = poseidon([nullifier, secret]);
    const commitmentBigInt = F.toObject(commitment);
    
    voters.push({
      index: i,
      nullifier: nullifier.toString(),
      secret: secret.toString(),
      commitment: commitmentBigInt.toString(),
    });
    
    console.log(`   Voter ${i}: commitment = ${commitmentBigInt.toString().slice(0, 20)}...`);
  }

  // ── Step 2: Build the Merkle tree ─────────────────────────
  console.log("\n🌳 Building Merkle tree...\n");
  
  // Initialize leaves (pad with zeros to fill 2^TREE_DEPTH)
  const totalLeaves = 2 ** TREE_DEPTH;
  const leaves = new Array(totalLeaves).fill(BigInt(0));
  
  for (let i = 0; i < voters.length; i++) {
    leaves[i] = BigInt(voters[i].commitment);
  }

  // Build tree layer by layer
  const tree = [leaves];
  let currentLayer = leaves;
  
  for (let level = 0; level < TREE_DEPTH; level++) {
    const nextLayer = [];
    for (let i = 0; i < currentLayer.length; i += 2) {
      const left = currentLayer[i];
      const right = currentLayer[i + 1];
      const hash = poseidon([left, right]);
      nextLayer.push(F.toObject(hash));
    }
    tree.push(nextLayer);
    currentLayer = nextLayer;
  }

  const merkleRoot = tree[TREE_DEPTH][0];
  console.log(`   Merkle Root: ${merkleRoot.toString().slice(0, 30)}...`);
  console.log(`   Tree Depth:  ${TREE_DEPTH}`);
  console.log(`   Total Leaves: ${totalLeaves} (${NUM_VOTERS} voters + padding)`);

  // ── Step 3: Generate proof for voter 0 ────────────────────
  const voterIndex = 0;
  const voter = voters[voterIndex];
  const voteOption = 1; // Voting for option 1

  console.log(`\n🔑 Generating Merkle proof for Voter ${voterIndex}...`);

  // Extract path elements and indices
  const pathElements = [];
  const pathIndices = [];
  let idx = voterIndex;

  for (let level = 0; level < TREE_DEPTH; level++) {
    const siblingIdx = idx % 2 === 0 ? idx + 1 : idx - 1;
    pathElements.push(tree[level][siblingIdx].toString());
    pathIndices.push(idx % 2);
    idx = Math.floor(idx / 2);
  }

  // Build circuit input
  const circuitInput = {
    // Private inputs
    nullifier: voter.nullifier,
    secret: voter.secret,
    pathElements: pathElements,
    pathIndices: pathIndices,
    // Public inputs
    root: merkleRoot.toString(),
    voteOption: voteOption.toString(),
  };

  // ── Step 4: Save outputs ──────────────────────────────────
  const outputDir = path.join(__dirname, "..", "build");
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Save circuit input
  const inputPath = path.join(outputDir, "input.json");
  fs.writeFileSync(inputPath, JSON.stringify(circuitInput, null, 2));
  console.log(`   ✅ Circuit input saved to: ${inputPath}`);

  // Save voter identities (for testing)
  const votersPath = path.join(outputDir, "voters.json");
  fs.writeFileSync(votersPath, JSON.stringify({
    voters: voters,
    merkleRoot: merkleRoot.toString(),
    treeDepth: TREE_DEPTH,
  }, null, 2));
  console.log(`   ✅ Voter data saved to: ${votersPath}`);

  // Compute expected nullifier hash for verification
  const nullifierHash = poseidon([BigInt(voter.nullifier), BigInt(voter.nullifier)]);
  const nullifierHashStr = F.toObject(nullifierHash).toString();
  
  console.log(`\n📊 Expected outputs:`);
  console.log(`   Nullifier Hash: ${nullifierHashStr.slice(0, 30)}...`);
  console.log(`   Vote Option:    ${voteOption}`);
  console.log(`   Merkle Root:    ${merkleRoot.toString().slice(0, 30)}...`);
  
  console.log("\n✅ Input generation complete!");
  console.log("   Next: Run 'bash scripts/compile.sh' then 'bash scripts/setup.sh'");
}

main().catch(console.error);
