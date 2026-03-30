/**
 * ============================================================
 *  ZK-Voting: Deployment Script (Hardhat)
 * ============================================================
 *  
 *  Deploys:
 *    1. Groth16Verifier contract
 *    2. Voting contract (linked to verifier)
 *    3. Creates a sample poll for testing
 * ============================================================
 */

const hre = require("hardhat");

async function main() {
    const [deployer] = await hre.ethers.getSigners();

    console.log("🚀 ZK-Voting Deployment");
    console.log("========================\n");
    console.log(`  Deployer:  ${deployer.address}`);
    console.log(`  Network:   ${hre.network.name}`);
    console.log(`  Chain ID:  ${(await hre.ethers.provider.getNetwork()).chainId}`);

    const balance = await hre.ethers.provider.getBalance(deployer.address);
    console.log(`  Balance:   ${hre.ethers.formatEther(balance)} ETH\n`);

    // ── Deploy Verifier ───────────────────────────────────────
    console.log("📦 Deploying Groth16Verifier...");
    const Verifier = await hre.ethers.getContractFactory("Groth16Verifier");
    const verifier = await Verifier.deploy();
    await verifier.waitForDeployment();
    const verifierAddr = await verifier.getAddress();
    console.log(`   ✅ Verifier deployed at: ${verifierAddr}\n`);

    // ── Deploy Voting Contract ────────────────────────────────
    console.log("📦 Deploying Voting contract...");
    const Voting = await hre.ethers.getContractFactory("Voting");
    const voting = await Voting.deploy(verifierAddr);
    await voting.waitForDeployment();
    const votingAddr = await voting.getAddress();
    console.log(`   ✅ Voting deployed at:   ${votingAddr}\n`);

    // ── Create Sample Poll ────────────────────────────────────
    console.log("🗳️  Creating sample poll...");

    // Sample Merkle root (replace with real one from generate_input.js)
    const sampleMerkleRoot = "12345678901234567890123456789012345678901234567890123456789012345";

    const now = Math.floor(Date.now() / 1000);
    const oneWeek = 7 * 24 * 60 * 60;

    const tx = await voting.createPoll(
        "Community Governance Vote #1",
        "Vote on the next feature priority for the ZK-Voting platform. Your vote is completely anonymous thanks to zk-SNARKs!",
        ["Enhanced Privacy Features", "Cross-chain Voting", "Mobile App Development", "DAO Treasury Management"],
        sampleMerkleRoot,
        now,
        now + oneWeek
    );
    await tx.wait();

    console.log("   ✅ Sample poll created (ID: 0)\n");

    // ── Summary ───────────────────────────────────────────────
    console.log("═══════════════════════════════════════════");
    console.log("  Deployment Summary");
    console.log("═══════════════════════════════════════════");
    console.log(`  Groth16Verifier: ${verifierAddr}`);
    console.log(`  Voting:          ${votingAddr}`);
    console.log(`  Sample Poll ID:  0`);
    console.log("═══════════════════════════════════════════\n");
    console.log("  Save these addresses in your frontend config!");
    console.log("  Edit: packages/frontend/src/config/contracts.ts\n");

    return { verifierAddr, votingAddr };
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
