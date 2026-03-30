pragma circom 2.1.6;

include "../node_modules/circomlib/circuits/poseidon.circom";
include "./merkle.circom";

// ============================================================
// Anonymous Voting Circuit with zk-SNARKs
// ============================================================
//
// This circuit proves that:
//   1. The voter knows a secret (nullifier + secret) that hashes 
//      to a leaf in the authorized voters Merkle tree.
//   2. A unique nullifierHash is derived so the same voter cannot
//      vote twice (double-vote prevention).
//   3. A voteCommitment binds the voter's choice to the proof.
//
// Privacy guarantees:
//   - The voter's identity (leaf index, nullifier, secret) stays private.
//   - Only the nullifierHash, voteCommitment, root, and voteOption 
//     are revealed publicly.
// ============================================================

template Vote(levels) {
    // ── Private Inputs ──────────────────────────────────────────
    signal input nullifier;            // Voter's secret nullifier
    signal input secret;               // Voter's secret key
    signal input pathElements[levels]; // Merkle proof siblings
    signal input pathIndices[levels];  // Merkle proof path (0/1)

    // ── Public Inputs ───────────────────────────────────────────
    signal input root;                 // Merkle root of eligible voters
    signal input voteOption;           // The vote choice (e.g., 0, 1, 2...)

    // ── Public Outputs ──────────────────────────────────────────
    signal output nullifierHash;       // Unique hash to prevent double-voting
    signal output voteCommitment;      // Commitment binding vote to identity

    // ── Step 1: Compute the identity commitment (leaf) ──────────
    // leaf = Poseidon(nullifier, secret)
    component identityHasher = Poseidon(2);
    identityHasher.inputs[0] <== nullifier;
    identityHasher.inputs[1] <== secret;
    signal identityCommitment;
    identityCommitment <== identityHasher.out;

    // ── Step 2: Verify Merkle tree membership ───────────────────
    // Proves that identityCommitment is a leaf in the tree with the given root
    component merkleProof = MerkleTreeChecker(levels);
    merkleProof.leaf <== identityCommitment;
    for (var i = 0; i < levels; i++) {
        merkleProof.pathElements[i] <== pathElements[i];
        merkleProof.pathIndices[i] <== pathIndices[i];
    }
    // Constrain: computed root must equal the public root
    root === merkleProof.root;

    // ── Step 3: Compute nullifier hash (double-vote prevention) ─
    // nullifierHash = Poseidon(nullifier, nullifier)
    // Using nullifier twice ensures it's deterministic per voter
    component nullifierHasher = Poseidon(2);
    nullifierHasher.inputs[0] <== nullifier;
    nullifierHasher.inputs[1] <== nullifier;
    nullifierHash <== nullifierHasher.out;

    // ── Step 4: Compute vote commitment ─────────────────────────
    // voteCommitment = Poseidon(nullifierHash, voteOption)
    // Binds the voter's identity to their vote choice
    component voteHasher = Poseidon(2);
    voteHasher.inputs[0] <== nullifierHash;
    voteHasher.inputs[1] <== voteOption;
    voteCommitment <== voteHasher.out;
}

// Instantiate with Merkle tree depth of 20 (supports ~1M voters)
component main {public [root, voteOption]} = Vote(20);
