/**
 * Contract addresses and ABIs
 * Update these after deploying contracts with: npm run contracts:deploy
 */

// ── Contract Addresses (update after deploy) ────────────────
export const CONTRACTS = {
    verifier: "0x5FbDB2315678afecb367f032d93F642f64180aa3" as `0x${string}`,
    voting: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512" as `0x${string}`,
};

// ── Voting Contract ABI ─────────────────────────────────────
export const VOTING_ABI = [
    {
        inputs: [{ name: "_verifier", type: "address" }],
        stateMutability: "nonpayable",
        type: "constructor",
    },
    // Events
    {
        anonymous: false,
        inputs: [
            { indexed: true, name: "pollId", type: "uint256" },
            { indexed: false, name: "title", type: "string" },
            { indexed: false, name: "merkleRoot", type: "uint256" },
            { indexed: false, name: "startTime", type: "uint256" },
            { indexed: false, name: "endTime", type: "uint256" },
            { indexed: false, name: "creator", type: "address" },
        ],
        name: "PollCreated",
        type: "event",
    },
    {
        anonymous: false,
        inputs: [
            { indexed: true, name: "pollId", type: "uint256" },
            { indexed: true, name: "nullifierHash", type: "uint256" },
            { indexed: false, name: "voteCommitment", type: "uint256" },
            { indexed: false, name: "voteOption", type: "uint256" },
        ],
        name: "VoteCast",
        type: "event",
    },
    // Read functions
    {
        inputs: [],
        name: "pollCount",
        outputs: [{ name: "", type: "uint256" }],
        stateMutability: "view",
        type: "function",
    },
    {
        inputs: [{ name: "_pollId", type: "uint256" }],
        name: "getPollDetails",
        outputs: [
            { name: "title", type: "string" },
            { name: "description", type: "string" },
            { name: "options", type: "string[]" },
            { name: "merkleRoot", type: "uint256" },
            { name: "startTime", type: "uint256" },
            { name: "endTime", type: "uint256" },
            { name: "status", type: "uint8" },
            { name: "creator", type: "address" },
            { name: "totalVotes", type: "uint256" },
        ],
        stateMutability: "view",
        type: "function",
    },
    {
        inputs: [{ name: "_pollId", type: "uint256" }],
        name: "getResults",
        outputs: [{ name: "", type: "uint256[]" }],
        stateMutability: "view",
        type: "function",
    },
    {
        inputs: [{ name: "_pollId", type: "uint256" }],
        name: "getPollOptions",
        outputs: [{ name: "", type: "string[]" }],
        stateMutability: "view",
        type: "function",
    },
    {
        inputs: [
            { name: "_pollId", type: "uint256" },
            { name: "_nullifierHash", type: "uint256" },
        ],
        name: "isNullifierUsed",
        outputs: [{ name: "", type: "bool" }],
        stateMutability: "view",
        type: "function",
    },
    // Write functions
    {
        inputs: [
            { name: "_title", type: "string" },
            { name: "_description", type: "string" },
            { name: "_options", type: "string[]" },
            { name: "_merkleRoot", type: "uint256" },
            { name: "_startTime", type: "uint256" },
            { name: "_endTime", type: "uint256" },
        ],
        name: "createPoll",
        outputs: [{ name: "pollId", type: "uint256" }],
        stateMutability: "nonpayable",
        type: "function",
    },
    {
        inputs: [
            { name: "_pollId", type: "uint256" },
            { name: "_pA", type: "uint256[2]" },
            { name: "_pB", type: "uint256[2][2]" },
            { name: "_pC", type: "uint256[2]" },
            { name: "_nullifierHash", type: "uint256" },
            { name: "_voteCommitment", type: "uint256" },
            { name: "_root", type: "uint256" },
            { name: "_voteOption", type: "uint256" },
        ],
        name: "castVote",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
    },
] as const;
