import React, { useState } from "react";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RainbowKitProvider, darkTheme } from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";

import { config } from "./config/wagmi";
import { Header } from "./components/Header";
import { Dashboard } from "./components/Dashboard";
import { VoteModal } from "./components/VoteModal";
import { CreatePoll } from "./components/CreatePoll";
import type { PollData } from "./components/PollCard";

const queryClient = new QueryClient();

// ── Demo Polls (replace with on-chain data in production) ───
const DEMO_POLLS: PollData[] = [
    {
        id: 0,
        title: "Community Governance Vote #1",
        description:
            "Vote on the next feature priority for the ZK-Voting platform. Your vote is completely anonymous thanks to zk-SNARKs!",
        options: [
            "Enhanced Privacy Features",
            "Cross-chain Voting",
            "Mobile App Development",
            "DAO Treasury Management",
        ],
        totalVotes: 142,
        status: "active",
        endTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        results: [48, 35, 31, 28],
    },
    {
        id: 1,
        title: "Protocol Upgrade Proposal",
        description:
            "Should we upgrade the ZK circuit from Groth16 to PLONK for improved trusted setup?",
        options: ["Yes — Upgrade to PLONK", "No — Keep Groth16", "Abstain"],
        totalVotes: 89,
        status: "active",
        endTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        results: [52, 28, 9],
    },
    {
        id: 2,
        title: "Treasury Allocation Q1 2026",
        description:
            "Decide how to allocate the DAO treasury for Q1 2026. All options have been reviewed by the core team.",
        options: [
            "60% Dev / 40% Marketing",
            "80% Dev / 20% Community",
            "50% Dev / 30% Audit / 20% Grants",
        ],
        totalVotes: 215,
        status: "ended",
        endTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        results: [67, 88, 60],
    },
];

function AppContent() {
    const [activeSection, setActiveSection] = useState<"dashboard" | "vote" | "create">("dashboard");
    const [votingPollId, setVotingPollId] = useState<number | null>(null);
    const [polls, setPolls] = useState<PollData[]>(DEMO_POLLS);

    const handleVote = (pollId: number) => {
        setVotingPollId(pollId);
    };

    const handleSubmitVote = (
        pollId: number,
        proof: any,
        nullifierHash: string,
        voteCommitment: string,
        voteOption: number
    ) => {
        console.log("📝 Vote submitted:", {
            pollId,
            proof,
            nullifierHash,
            voteCommitment,
            voteOption,
        });

        // In production, call the smart contract:
        // voting.castVote(pollId, proof.pA, proof.pB, proof.pC, nullifierHash, voteCommitment, root, voteOption)

        // Update local state for demo
        setPolls((prev) =>
            prev.map((p) => {
                if (p.id === pollId) {
                    const newResults = [...(p.results || p.options.map(() => 0))];
                    newResults[voteOption]++;
                    return { ...p, totalVotes: p.totalVotes + 1, results: newResults };
                }
                return p;
            })
        );
    };

    const handleCreatePoll = (
        title: string,
        description: string,
        options: string[],
        merkleRoot: string,
        durationHours: number
    ) => {
        const newPoll: PollData = {
            id: polls.length,
            title,
            description,
            options,
            totalVotes: 0,
            status: "active",
            endTime: new Date(Date.now() + durationHours * 60 * 60 * 1000),
            results: options.map(() => 0),
        };

        setPolls([newPoll, ...polls]);
        setActiveSection("dashboard");
        console.log("🗳️ Poll created with Merkle root:", merkleRoot);
    };

    const votingPoll = polls.find((p) => p.id === votingPollId);

    return (
        <div className="app">
            {/* Animated background */}
            <div className="bg-effects">
                <div className="bg-orb orb-1" />
                <div className="bg-orb orb-2" />
                <div className="bg-orb orb-3" />
                <div className="bg-grid" />
            </div>

            <Header activeSection={activeSection} onNavigate={setActiveSection} />

            <main className="main-content">
                {activeSection === "dashboard" && (
                    <Dashboard polls={polls} onVote={handleVote} />
                )}
                {activeSection === "vote" && (
                    <Dashboard polls={polls.filter((p) => p.status === "active")} onVote={handleVote} />
                )}
                {activeSection === "create" && (
                    <CreatePoll onCreatePoll={handleCreatePoll} />
                )}
            </main>

            {/* Vote Modal */}
            {votingPoll && (
                <VoteModal
                    poll={votingPoll}
                    onClose={() => setVotingPollId(null)}
                    onSubmitVote={handleSubmitVote}
                />
            )}

            {/* Footer */}
            <footer className="footer">
                <div className="footer-inner">
                    <p>
                        <span className="footer-logo">ZK-Voting</span> — Anonymous decentralized voting powered by zk-SNARKs
                    </p>
                    <div className="footer-links">
                        <span>Groth16</span>
                        <span>•</span>
                        <span>Poseidon Hash</span>
                        <span>•</span>
                        <span>Ethereum</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default function App() {
    return (
        <WagmiProvider config={config}>
            <QueryClientProvider client={queryClient}>
                <RainbowKitProvider
                    theme={darkTheme({
                        accentColor: "#7c3aed",
                        accentColorForeground: "white",
                        borderRadius: "medium",
                        fontStack: "system",
                    })}
                >
                    <AppContent />
                </RainbowKitProvider>
            </QueryClientProvider>
        </WagmiProvider>
    );
}
