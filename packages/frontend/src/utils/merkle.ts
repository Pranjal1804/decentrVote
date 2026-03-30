/**
 * ============================================================
 *  Merkle Tree Utilities (Frontend)
 * ============================================================
 *  
 *  Simple Poseidon-based Merkle tree for client-side use.
 *  Matches the Circom circuit's Merkle tree implementation.
 * ============================================================
 */

export interface MerkleTreeData {
    root: string;
    leaves: string[];
    depth: number;
}

export interface MerkleInclusionProof {
    pathElements: string[];
    pathIndices: number[];
    root: string;
    leaf: string;
    leafIndex: number;
}

/**
 * Simple hash function placeholder.
 * In production, use circomlibjs's buildPoseidon() for
 * matching hashes with the Circom circuit.
 */
function simpleHash(left: bigint, right: bigint): bigint {
    // This is a placeholder. For demo purposes, we use a simple
    // combination. Replace with Poseidon hash for production.
    const combined = left + right;
    return combined % BigInt("21888242871839275222246405745257275088548364400416034343698204186575808495617");
}

/**
 * Build a Merkle tree from an array of leaf values
 */
export function buildMerkleTree(leaves: string[], depth: number): MerkleTreeData {
    const totalLeaves = 2 ** depth;
    const paddedLeaves = new Array(totalLeaves).fill(BigInt(0));

    for (let i = 0; i < leaves.length; i++) {
        paddedLeaves[i] = BigInt(leaves[i]);
    }

    const tree: bigint[][] = [paddedLeaves];
    let currentLayer = paddedLeaves;

    for (let level = 0; level < depth; level++) {
        const nextLayer: bigint[] = [];
        for (let i = 0; i < currentLayer.length; i += 2) {
            nextLayer.push(simpleHash(currentLayer[i], currentLayer[i + 1]));
        }
        tree.push(nextLayer);
        currentLayer = nextLayer;
    }

    return {
        root: tree[depth][0].toString(),
        leaves: leaves,
        depth,
    };
}

/**
 * Generate a Merkle inclusion proof for a given leaf index
 */
export function generateMerkleProof(
    leaves: string[],
    leafIndex: number,
    depth: number
): MerkleInclusionProof {
    const totalLeaves = 2 ** depth;
    const paddedLeaves = new Array(totalLeaves).fill(BigInt(0));

    for (let i = 0; i < leaves.length; i++) {
        paddedLeaves[i] = BigInt(leaves[i]);
    }

    const tree: bigint[][] = [paddedLeaves];
    let currentLayer = paddedLeaves;

    for (let level = 0; level < depth; level++) {
        const nextLayer: bigint[] = [];
        for (let i = 0; i < currentLayer.length; i += 2) {
            nextLayer.push(simpleHash(currentLayer[i], currentLayer[i + 1]));
        }
        tree.push(nextLayer);
        currentLayer = nextLayer;
    }

    const pathElements: string[] = [];
    const pathIndices: number[] = [];
    let idx = leafIndex;

    for (let level = 0; level < depth; level++) {
        const siblingIdx = idx % 2 === 0 ? idx + 1 : idx - 1;
        pathElements.push(tree[level][siblingIdx].toString());
        pathIndices.push(idx % 2);
        idx = Math.floor(idx / 2);
    }

    return {
        pathElements,
        pathIndices,
        root: tree[depth][0].toString(),
        leaf: leaves[leafIndex],
        leafIndex,
    };
}
