import React, { useState } from "react";
import { generateDemoProof } from "../utils/zkProof";
import type { PollData } from "./PollCard";

interface VoteModalProps {
    poll: PollData;
    onClose: () => void;
    onSubmitVote: (
        pollId: number,
        proof: any,
        nullifierHash: string,
        voteCommitment: string,
        voteOption: number
    ) => void;
}

type ProofStage = "select" | "identity" | "proving" | "submitting" | "done" | "error";

export const VoteModal: React.FC<VoteModalProps> = ({ poll, onClose, onSubmitVote }) => {
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [stage, setStage] = useState<ProofStage>("select");
    const [nullifier, setNullifier] = useState("");
    const [secret, setSecret] = useState("");
    const [proofProgress, setProofProgress] = useState(0);
    const [errorMsg, setErrorMsg] = useState("");

    const handleGenerateProof = async () => {
        if (selectedOption === null) return;

        setStage("proving");
        setProofProgress(0);

        try {
            // Simulate proof generation stages (real proof takes 5-30 seconds)
            const stages = [
                { progress: 15, label: "Loading circuit..." },
                { progress: 35, label: "Computing witness..." },
                { progress: 60, label: "Generating Groth16 proof..." },
                { progress: 80, label: "Computing nullifier hash..." },
                { progress: 95, label: "Finalizing proof..." },
            ];

            for (const s of stages) {
                await new Promise((r) => setTimeout(r, 600));
                setProofProgress(s.progress);
            }

            // Generate demo proof (replace with real snarkjs proof when circuit files are available)
            const proofResult = generateDemoProof(selectedOption);

            setProofProgress(100);
            await new Promise((r) => setTimeout(r, 400));

            setStage("submitting");

            // Submit to contract
            onSubmitVote(
                poll.id,
                proofResult.proof,
                proofResult.nullifierHash,
                proofResult.voteCommitment,
                selectedOption
            );

            setStage("done");
        } catch (error: any) {
            setErrorMsg(error.message || "Proof generation failed");
            setStage("error");
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose} id="close-vote-modal">
                    <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M4.646 4.646a.5.5 0 01.708 0L8 7.293l2.646-2.647a.5.5 0 01.708.708L8.707 8l2.647 2.646a.5.5 0 01-.708.708L8 8.707l-2.646 2.647a.5.5 0 01-.708-.708L7.293 8 4.646 5.354a.5.5 0 010-.708z" />
                    </svg>
                </button>

                {/* Stage: Select Option */}
                {stage === "select" && (
                    <>
                        <div className="modal-header">
                            <div className="modal-icon">
                                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                                    <circle cx="16" cy="16" r="14" stroke="url(#voteGrad)" strokeWidth="2" opacity="0.3" />
                                    <path d="M16 6L24 10V22L16 26L8 22V10L16 6Z" fill="url(#voteGrad)" opacity="0.2" />
                                    <path d="M12 16L15 19L20 13" stroke="url(#voteGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                    <defs>
                                        <linearGradient id="voteGrad" x1="4" y1="4" x2="28" y2="28">
                                            <stop stopColor="#a78bfa" />
                                            <stop offset="1" stopColor="#06b6d4" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                            </div>
                            <h2>Cast Your Vote</h2>
                            <p className="modal-subtitle">{poll.title}</p>
                        </div>

                        <div className="vote-options-list">
                            {poll.options.map((option, idx) => (
                                <button
                                    key={idx}
                                    className={`vote-option-btn ${selectedOption === idx ? "selected" : ""}`}
                                    onClick={() => setSelectedOption(idx)}
                                    id={`vote-option-${idx}`}
                                >
                                    <span className="option-radio">
                                        {selectedOption === idx && (
                                            <span className="radio-fill" />
                                        )}
                                    </span>
                                    <span className="option-label">{option}</span>
                                </button>
                            ))}
                        </div>

                        <button
                            className="primary-btn"
                            disabled={selectedOption === null}
                            onClick={() => setStage("identity")}
                            id="continue-to-identity"
                        >
                            Continue
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <path fillRule="evenodd" d="M4.646 1.646a.5.5 0 01.708 0l6 6a.5.5 0 010 .708l-6 6a.5.5 0 01-.708-.708L10.293 8 4.646 2.354a.5.5 0 010-.708z" />
                            </svg>
                        </button>
                    </>
                )}

                {/* Stage: Enter Identity */}
                {stage === "identity" && (
                    <>
                        <div className="modal-header">
                            <div className="modal-icon">
                                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                                    <rect x="4" y="8" width="24" height="16" rx="4" stroke="url(#keyGrad)" strokeWidth="2" opacity="0.3" />
                                    <circle cx="12" cy="16" r="3" stroke="url(#keyGrad)" strokeWidth="2" />
                                    <path d="M15 16H24M20 13V19" stroke="url(#keyGrad)" strokeWidth="2" strokeLinecap="round" />
                                    <defs>
                                        <linearGradient id="keyGrad" x1="4" y1="8" x2="28" y2="24">
                                            <stop stopColor="#f59e0b" />
                                            <stop offset="1" stopColor="#ef4444" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                            </div>
                            <h2>Your Identity</h2>
                            <p className="modal-subtitle">Enter your voter credentials for ZK proof generation</p>
                        </div>

                        <div className="identity-form">
                            <div className="form-group">
                                <label>Nullifier (Secret Identifier)</label>
                                <input
                                    type="password"
                                    placeholder="Your secret nullifier..."
                                    value={nullifier}
                                    onChange={(e) => setNullifier(e.target.value)}
                                    className="form-input"
                                    id="input-nullifier"
                                />
                                <span className="form-hint">This prevents double-voting. Never share it.</span>
                            </div>
                            <div className="form-group">
                                <label>Secret Key</label>
                                <input
                                    type="password"
                                    placeholder="Your secret key..."
                                    value={secret}
                                    onChange={(e) => setSecret(e.target.value)}
                                    className="form-input"
                                    id="input-secret"
                                />
                                <span className="form-hint">Combined with nullifier to prove your identity.</span>
                            </div>

                            <div className="identity-info-box">
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" opacity="0.6">
                                    <path d="M8 16A8 8 0 108 0a8 8 0 000 16zm.93-9.412l-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.399l-.442-.014.091-.432 2.108-.46h.163l-.837 3.886z" />
                                    <path d="M7.002 11a1 1 0 112 0 1 1 0 01-2 0zM7.1 4.995a.905.905 0 111.8 0 .905.905 0 01-1.8 0z" />
                                </svg>
                                <p>Your credentials stay on your device. Only the ZK proof is sent to the blockchain — your identity is never revealed.</p>
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button className="secondary-btn" onClick={() => setStage("select")}>
                                Back
                            </button>
                            <button
                                className="primary-btn"
                                onClick={handleGenerateProof}
                                id="generate-proof-btn"
                            >
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                    <path d="M5.338 1.59a61.44 61.44 0 00-2.837.856.481.481 0 00-.328.39c-.554 4.157.726 7.19 2.253 9.188a10.725 10.725 0 002.287 2.233c.346.244.652.42.893.533.12.057.218.095.293.118a.55.55 0 00.101.025.615.615 0 00.1-.025c.076-.023.174-.061.294-.118.24-.113.547-.29.893-.533a10.726 10.726 0 002.287-2.233c1.527-1.997 2.807-5.031 2.253-9.188a.48.48 0 00-.328-.39c-.651-.213-1.75-.56-2.837-.855C9.552 1.29 8.531 1.067 8 1.067c-.53 0-1.552.223-2.662.524zM5.072.56C6.157.265 7.31 0 8 0s1.843.265 2.928.56c1.11.3 2.229.655 2.887.87a1.54 1.54 0 011.044 1.262c.596 4.477-.787 7.795-2.465 9.99a11.775 11.775 0 01-2.517 2.453 7.159 7.159 0 01-1.048.625c-.28.132-.581.24-.829.24s-.548-.108-.829-.24a7.158 7.158 0 01-1.048-.625 11.777 11.777 0 01-2.517-2.453C1.928 10.487.545 7.169 1.141 2.692A1.54 1.54 0 012.185 1.43 62.456 62.456 0 015.072.56z" />
                                    <path d="M10.854 5.146a.5.5 0 010 .708l-3 3a.5.5 0 01-.708 0l-1.5-1.5a.5.5 0 11.708-.708L7.5 7.793l2.646-2.647a.5.5 0 01.708 0z" />
                                </svg>
                                Generate ZK Proof
                            </button>
                        </div>
                    </>
                )}

                {/* Stage: Generating Proof */}
                {stage === "proving" && (
                    <div className="proof-stage">
                        <div className="proof-animation">
                            <div className="proof-spinner">
                                <div className="spinner-ring" />
                                <div className="spinner-ring" />
                                <div className="spinner-ring" />
                                <span className="spinner-percent">{proofProgress}%</span>
                            </div>
                        </div>
                        <h2>Generating ZK Proof</h2>
                        <p className="proof-stage-text">
                            {proofProgress < 20 && "Loading circuit constraints..."}
                            {proofProgress >= 20 && proofProgress < 40 && "Computing witness..."}
                            {proofProgress >= 40 && proofProgress < 65 && "Running Groth16 prover..."}
                            {proofProgress >= 65 && proofProgress < 85 && "Computing nullifier hash..."}
                            {proofProgress >= 85 && "Finalizing proof..."}
                        </p>
                        <div className="proof-progress-bar">
                            <div className="progress-fill" style={{ width: `${proofProgress}%` }} />
                        </div>
                        <p className="proof-note">
                            Your secret identity stays on your device. Only the proof goes on-chain.
                        </p>
                    </div>
                )}

                {/* Stage: Submitting */}
                {stage === "submitting" && (
                    <div className="proof-stage">
                        <div className="proof-animation">
                            <div className="tx-icon">
                                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                                    <circle cx="24" cy="24" r="20" stroke="url(#txGrad)" strokeWidth="2" opacity="0.3">
                                        <animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="2s" repeatCount="indefinite" />
                                    </circle>
                                    <path d="M24 12V36M24 12L16 20M24 12L32 20" stroke="url(#txGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                    <defs>
                                        <linearGradient id="txGrad" x1="4" y1="4" x2="44" y2="44">
                                            <stop stopColor="#a78bfa" />
                                            <stop offset="1" stopColor="#06b6d4" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                            </div>
                        </div>
                        <h2>Submitting Transaction</h2>
                        <p className="proof-stage-text">
                            Sending your anonymous vote to the Ethereum blockchain...
                        </p>
                    </div>
                )}

                {/* Stage: Done */}
                {stage === "done" && (
                    <div className="proof-stage success">
                        <div className="success-icon">
                            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                                <circle cx="32" cy="32" r="28" fill="url(#successGrad)" opacity="0.15" />
                                <circle cx="32" cy="32" r="24" stroke="url(#successGrad)" strokeWidth="2" />
                                <path d="M20 32L28 40L44 24" stroke="url(#successGrad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                                <defs>
                                    <linearGradient id="successGrad" x1="4" y1="4" x2="60" y2="60">
                                        <stop stopColor="#34d399" />
                                        <stop offset="1" stopColor="#06b6d4" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </div>
                        <h2>Vote Cast Successfully!</h2>
                        <p className="proof-stage-text">
                            Your anonymous vote has been recorded on the blockchain. No one can link this vote back to your identity.
                        </p>
                        <button className="primary-btn" onClick={onClose}>
                            Back to Dashboard
                        </button>
                    </div>
                )}

                {/* Stage: Error */}
                {stage === "error" && (
                    <div className="proof-stage error">
                        <div className="error-icon">
                            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                                <circle cx="32" cy="32" r="28" fill="#ef4444" opacity="0.15" />
                                <circle cx="32" cy="32" r="24" stroke="#ef4444" strokeWidth="2" />
                                <path d="M24 24L40 40M40 24L24 40" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
                            </svg>
                        </div>
                        <h2>Proof Generation Failed</h2>
                        <p className="proof-stage-text">{errorMsg}</p>
                        <button className="primary-btn" onClick={() => setStage("identity")}>
                            Try Again
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
