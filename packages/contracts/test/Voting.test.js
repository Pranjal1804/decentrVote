/**
 * ============================================================
 *  ZK-Voting: Smart Contract Tests
 * ============================================================
 */

const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ZK-Voting System", function () {
    let verifier, voting;
    let owner, voter1, voter2;
    let pollId;

    const SAMPLE_ROOT = "12345678901234567890123456789012345678901234567890123456789012345";

    beforeEach(async function () {
        [owner, voter1, voter2] = await ethers.getSigners();

        // Deploy Verifier
        const Verifier = await ethers.getContractFactory("Groth16Verifier");
        verifier = await Verifier.deploy();
        await verifier.waitForDeployment();

        // Deploy Voting
        const Voting = await ethers.getContractFactory("Voting");
        voting = await Voting.deploy(await verifier.getAddress());
        await voting.waitForDeployment();
    });

    describe("Poll Creation", function () {
        it("should create a poll successfully", async function () {
            const now = Math.floor(Date.now() / 1000);
            const endTime = now + 86400; // 24 hours

            const tx = await voting.createPoll(
                "Test Poll",
                "Test Description",
                ["Option A", "Option B", "Option C"],
                SAMPLE_ROOT,
                now,
                endTime
            );

            await expect(tx).to.emit(voting, "PollCreated");

            const pollCount = await voting.pollCount();
            expect(pollCount).to.equal(1);
        });

        it("should reject poll with no options", async function () {
            const now = Math.floor(Date.now() / 1000);
            await expect(
                voting.createPoll("No Opts", "Desc", [], SAMPLE_ROOT, now, now + 86400)
            ).to.be.revertedWithCustomError(voting, "NoOptions");
        });

        it("should reject poll with invalid time range", async function () {
            const now = Math.floor(Date.now() / 1000);
            await expect(
                voting.createPoll("Bad Time", "Desc", ["A"], SAMPLE_ROOT, now + 86400, now)
            ).to.be.revertedWithCustomError(voting, "InvalidTimeRange");
        });

        it("should return correct poll details", async function () {
            const now = Math.floor(Date.now() / 1000);
            await voting.createPoll(
                "Details Poll",
                "Check details",
                ["Yes", "No"],
                SAMPLE_ROOT,
                now,
                now + 86400
            );

            const details = await voting.getPollDetails(0);
            expect(details.title).to.equal("Details Poll");
            expect(details.options.length).to.equal(2);
            expect(details.options[0]).to.equal("Yes");
            expect(details.totalVotes).to.equal(0);
        });
    });

    describe("Vote Casting", function () {
        beforeEach(async function () {
            const now = Math.floor(Date.now() / 1000);
            await voting.createPoll(
                "Voting Test",
                "Test",
                ["Option A", "Option B"],
                SAMPLE_ROOT,
                now - 10, // started 10 seconds ago
                now + 86400
            );
            pollId = 0;
        });

        it("should cast vote with valid proof", async function () {
            // Template verifier returns true for all proofs
            const pA = [1, 2];
            const pB = [[1, 2], [3, 4]];
            const pC = [1, 2];
            const nullifierHash = 111;
            const voteCommitment = 222;
            const voteOption = 0;

            const tx = await voting.connect(voter1).castVote(
                pollId, pA, pB, pC,
                nullifierHash, voteCommitment, SAMPLE_ROOT, voteOption
            );

            await expect(tx)
                .to.emit(voting, "VoteCast")
                .withArgs(pollId, nullifierHash, voteCommitment, voteOption);
        });

        it("should prevent double-voting with same nullifier", async function () {
            const pA = [1, 2];
            const pB = [[1, 2], [3, 4]];
            const pC = [1, 2];
            const nullifierHash = 333;

            // First vote should succeed
            await voting.connect(voter1).castVote(
                pollId, pA, pB, pC,
                nullifierHash, 111, SAMPLE_ROOT, 0
            );

            // Second vote with same nullifier should fail
            await expect(
                voting.connect(voter2).castVote(
                    pollId, pA, pB, pC,
                    nullifierHash, 222, SAMPLE_ROOT, 1
                )
            ).to.be.revertedWithCustomError(voting, "NullifierAlreadyUsed");
        });

        it("should reject vote for invalid option", async function () {
            const pA = [1, 2];
            const pB = [[1, 2], [3, 4]];
            const pC = [1, 2];

            await expect(
                voting.connect(voter1).castVote(
                    pollId, pA, pB, pC,
                    444, 555, SAMPLE_ROOT, 5 // option 5 doesn't exist
                )
            ).to.be.revertedWithCustomError(voting, "InvalidVoteOption");
        });

        it("should correctly aggregate vote counts", async function () {
            const pA = [1, 2];
            const pB = [[1, 2], [3, 4]];
            const pC = [1, 2];

            // Cast 3 votes: 2 for option 0, 1 for option 1
            await voting.connect(voter1).castVote(pollId, pA, pB, pC, 100, 1, SAMPLE_ROOT, 0);
            await voting.connect(voter1).castVote(pollId, pA, pB, pC, 200, 2, SAMPLE_ROOT, 0);
            await voting.connect(voter2).castVote(pollId, pA, pB, pC, 300, 3, SAMPLE_ROOT, 1);

            const results = await voting.getResults(pollId);
            expect(results[0]).to.equal(2); // Option A
            expect(results[1]).to.equal(1); // Option B
        });
    });

    describe("Poll Management", function () {
        beforeEach(async function () {
            const now = Math.floor(Date.now() / 1000);
            await voting.createPoll(
                "Managed Poll", "Desc", ["A", "B"],
                SAMPLE_ROOT, now - 10, now + 86400
            );
        });

        it("should allow creator to pause a poll", async function () {
            await voting.setPollStatus(0, 1); // 1 = Paused
            const details = await voting.getPollDetails(0);
            expect(details.status).to.equal(1);
        });

        it("should prevent non-creator from changing poll status", async function () {
            await expect(
                voting.connect(voter1).setPollStatus(0, 2) // 2 = Ended
            ).to.be.revertedWithCustomError(voting, "OnlyPollCreator");
        });

        it("should prevent voting on paused poll", async function () {
            await voting.setPollStatus(0, 1); // Pause

            const pA = [1, 2];
            const pB = [[1, 2], [3, 4]];
            const pC = [1, 2];

            await expect(
                voting.connect(voter1).castVote(0, pA, pB, pC, 999, 888, SAMPLE_ROOT, 0)
            ).to.be.revertedWithCustomError(voting, "PollNotActive");
        });
    });

    describe("Nullifier Tracking", function () {
        it("should correctly report nullifier usage", async function () {
            const now = Math.floor(Date.now() / 1000);
            await voting.createPoll("Nullifier Test", "Desc", ["A"], SAMPLE_ROOT, now - 10, now + 86400);

            const nullHash = 777;
            expect(await voting.isNullifierUsed(0, nullHash)).to.be.false;

            await voting.castVote(0, [1, 2], [[1, 2], [3, 4]], [1, 2], nullHash, 1, SAMPLE_ROOT, 0);

            expect(await voting.isNullifierUsed(0, nullHash)).to.be.true;
        });
    });
});
