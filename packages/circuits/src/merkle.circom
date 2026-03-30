pragma circom 2.1.6;

include "../node_modules/circomlib/circuits/poseidon.circom";

// ============================================================
// Merkle Tree Inclusion Proof Circuit
// Uses Poseidon hash for efficient ZK-friendly hashing
// ============================================================

// Selects left/right inputs for Merkle hashing based on path index
template DualMux() {
    signal input in[2];
    signal input s;       // selector: 0 = no swap, 1 = swap

    signal output out[2];

    // s must be binary
    s * (1 - s) === 0;

    out[0] <== (in[1] - in[0]) * s + in[0];
    out[1] <== (in[0] - in[1]) * s + in[1];
}

// Verifies a Merkle proof of depth `levels`
// Inputs:
//   - leaf:         the leaf value to prove membership of
//   - pathElements: sibling hashes along the path
//   - pathIndices:  0/1 values indicating left/right at each level
// Output:
//   - root:         the computed Merkle root
template MerkleTreeChecker(levels) {
    signal input leaf;
    signal input pathElements[levels];
    signal input pathIndices[levels];

    signal output root;

    component hashers[levels];
    component mux[levels];

    signal hashes[levels + 1];
    hashes[0] <== leaf;

    for (var i = 0; i < levels; i++) {
        mux[i] = DualMux();
        mux[i].in[0] <== hashes[i];
        mux[i].in[1] <== pathElements[i];
        mux[i].s <== pathIndices[i];

        hashers[i] = Poseidon(2);
        hashers[i].inputs[0] <== mux[i].out[0];
        hashers[i].inputs[1] <== mux[i].out[1];

        hashes[i + 1] <== hashers[i].out;
    }

    root <== hashes[levels];
}
