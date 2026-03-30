import React from "react";
import { PollCard, type PollData } from "./PollCard";

interface DashboardProps {
    polls: PollData[];
    onVote: (pollId: number) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ polls, onVote }) => {
    const activePolls = polls.filter((p) => p.status === "active");
    const endedPolls = polls.filter((p) => p.status === "ended");

    return (
        <div className="dashboard" id="dashboard">
            {/* Hero Stats */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon purple">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </div>
                    <div className="stat-info">
                        <span className="stat-value">{polls.length}</span>
                        <span className="stat-label">Total Polls</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon green">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 6v6l4 2" />
                        </svg>
                    </div>
                    <div className="stat-info">
                        <span className="stat-value">{activePolls.length}</span>
                        <span className="stat-label">Active Now</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon cyan">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
                        </svg>
                    </div>
                    <div className="stat-info">
                        <span className="stat-value">
                            {polls.reduce((sum, p) => sum + p.totalVotes, 0)}
                        </span>
                        <span className="stat-label">Total Votes</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon amber">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        </svg>
                    </div>
                    <div className="stat-info">
                        <span className="stat-value">zk-SNARKs</span>
                        <span className="stat-label">Privacy Level</span>
                    </div>
                </div>
            </div>

            {/* Protocol Info Banner */}
            <div className="protocol-banner">
                <div className="banner-content">
                    <div className="banner-icon">
                        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                            <circle cx="20" cy="20" r="18" stroke="url(#bannerGrad)" strokeWidth="1.5" opacity="0.4" />
                            <path d="M20 8L30 14V26L20 32L10 26V14L20 8Z" stroke="url(#bannerGrad)" strokeWidth="1.5" opacity="0.6" />
                            <path d="M20 14L26 17V23L20 26L14 23V17L20 14Z" fill="url(#bannerGrad)" opacity="0.3" />
                            <circle cx="20" cy="20" r="4" fill="url(#bannerGrad)" opacity="0.8" />
                            <defs>
                                <linearGradient id="bannerGrad" x1="2" y1="2" x2="38" y2="38">
                                    <stop stopColor="#a78bfa" />
                                    <stop offset="0.5" stopColor="#06b6d4" />
                                    <stop offset="1" stopColor="#34d399" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>
                    <div className="banner-text">
                        <h3>Zero-Knowledge Voting Protocol</h3>
                        <p>
                            Every vote is verified by a Groth16 zk-SNARK proof. Your identity stays private while
                            your vote is publicly verifiable. Powered by Poseidon hashes and Merkle tree membership proofs.
                        </p>
                    </div>
                    <div className="banner-features">
                        <span className="feature-tag">Anonymous</span>
                        <span className="feature-tag">Verifiable</span>
                        <span className="feature-tag">On-Chain</span>
                    </div>
                </div>
            </div>

            {/* Active Polls */}
            {activePolls.length > 0 && (
                <section className="polls-section">
                    <div className="section-header">
                        <h2>
                            <span className="section-dot active" />
                            Active Polls
                        </h2>
                        <span className="section-count">{activePolls.length} poll{activePolls.length !== 1 ? "s" : ""}</span>
                    </div>
                    <div className="polls-grid">
                        {activePolls.map((poll) => (
                            <PollCard key={poll.id} poll={poll} onVote={onVote} />
                        ))}
                    </div>
                </section>
            )}

            {/* Ended Polls */}
            {endedPolls.length > 0 && (
                <section className="polls-section">
                    <div className="section-header">
                        <h2>
                            <span className="section-dot ended" />
                            Completed Polls
                        </h2>
                        <span className="section-count">{endedPolls.length} poll{endedPolls.length !== 1 ? "s" : ""}</span>
                    </div>
                    <div className="polls-grid">
                        {endedPolls.map((poll) => (
                            <PollCard key={poll.id} poll={poll} onVote={onVote} />
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
};
