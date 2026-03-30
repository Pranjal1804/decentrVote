/**
 * ============================================================
 *  ZK Proof Generation Utilities
 * ============================================================
 * 
 *  Client-side ZK proof generation using SnarkJS.
 *  Generates Groth16 proofs that can be verified on-chain.
 * ============================================================
 */

// @ts-ignore - snarkjs doesn't have proper TS types
import * as snarkjs from "snarkjs";

export interface VoterIdentity {
    nullifier: string;
    secret: string;
}

export interface MerkleProof {
    pathElements: string[];
    pathIndices: number[];
    root: string;
}

export interface ProofResult {
    proof: {
        pA: [string, string];
        pB: [[string, string], [string, string]];
        pC: [string, string];
    };
    publicSignals: string[];
    nullifierHash: string;
    voteCommitment: string;
}

/**
 * Generate a ZK proof for voting
 * 
 * @param identity - Voter's secret identity (nullifier + secret)
 * @param merkleProof - Merkle inclusion proof
 * @param voteOption - The vote choice (0, 1, 2, ...)
 * @param wasmPath - Path to the circuit WASM file
 * @param zkeyPath - Path to the proving key
 * @returns ProofResult with proof data and public signals
 */
export async function generateVoteProof(
    identity: VoterIdentity,
    merkleProof: MerkleProof,
    voteOption: number,
    wasmPath: string = "/circuits/vote_js/vote.wasm",
    zkeyPath: string = "/circuits/vote_final.zkey"
): Promise<ProofResult> {
    console.log("🔐 Generating ZK proof...");
    console.log("   Circuit WASM:", wasmPath);
    console.log("   Proving key:", zkeyPath);

    // Build circuit inputs
    const input = {
        // Private inputs
        nullifier: identity.nullifier,
        secret: identity.secret,
        pathElements: merkleProof.pathElements,
        pathIndices: merkleProof.pathIndices,
        // Public inputs
        root: merkleProof.root,
        voteOption: voteOption.toString(),
    };

    console.log("   Input prepared, generating proof...");

    try {
        // Generate the proof
        const { proof, publicSignals } = await snarkjs.groth16.fullProve(
            input,
            wasmPath,
            zkeyPath
        );

        console.log("   ✅ Proof generated successfully!");
        console.log("   Public signals:", publicSignals);

        // Format proof for Solidity verifier
        const solidityProof = {
            pA: [proof.pi_a[0], proof.pi_a[1]] as [string, string],
            pB: [
                [proof.pi_b[0][1], proof.pi_b[0][0]],
                [proof.pi_b[1][1], proof.pi_b[1][0]],
            ] as [[string, string], [string, string]],
            pC: [proof.pi_c[0], proof.pi_c[1]] as [string, string],
        };

        return {
            proof: solidityProof,
            publicSignals,
            nullifierHash: publicSignals[0],
            voteCommitment: publicSignals[1],
        };
    } catch (error) {
        console.error("❌ Proof generation failed:", error);
        throw new Error(`ZK proof generation failed: ${error}`);
    }
}

/**
 * Verify a proof locally (useful for debugging)
 */
export async function verifyProofLocally(
    proof: any,
    publicSignals: string[],
    vkeyPath: string = "/circuits/verification_key.json"
): Promise<boolean> {
    try {
        const vKey = await fetch(vkeyPath).then((r) => r.json());
        const isValid = await snarkjs.groth16.verify(vKey, publicSignals, proof);
        console.log("   Local verification:", isValid ? "✅ Valid" : "❌ Invalid");
        return isValid;
    } catch (error) {
        console.error("Local verification failed:", error);
        return false;
    }
}

/**
 * Generate a demo proof with placeholder data.
 * Used when circuit files aren't available yet.
 */
export function generateDemoProof(voteOption: number): ProofResult {
    const demoNullifierHash = BigInt(
        Math.floor(Math.random() * Number.MAX_SAFE_INTEGER)
    ).toString();
    const demoVoteCommitment = BigInt(
        Math.floor(Math.random() * Number.MAX_SAFE_INTEGER)
    ).toString();

    return {
        proof: {
            pA: ["1", "2"],
            pB: [
                ["1", "2"],
                ["3", "4"],
            ],
            pC: ["1", "2"],
        },
        publicSignals: [
            demoNullifierHash,
            demoVoteCommitment,
            "0", // root
            voteOption.toString(),
        ],
        nullifierHash: demoNullifierHash,
        voteCommitment: demoVoteCommitment,
    };
}
