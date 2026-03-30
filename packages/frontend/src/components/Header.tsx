import React from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";

interface HeaderProps {
    activeSection: "dashboard" | "vote" | "create";
    onNavigate: (section: "dashboard" | "vote" | "create") => void;
}

export const Header: React.FC<HeaderProps> = ({ activeSection, onNavigate }) => {
    return (
        <header className="header">
            <div className="header-inner">
                <div className="header-brand">
                    <div className="logo">
                        <div className="logo-icon">
                            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                                <path d="M14 2L26 8V20L14 26L2 20V8L14 2Z" stroke="url(#logoGrad)" strokeWidth="2" fill="none" />
                                <path d="M14 8L20 11V17L14 20L8 17V11L14 8Z" fill="url(#logoGrad)" opacity="0.6" />
                                <circle cx="14" cy="14" r="3" fill="url(#logoGrad)" />
                                <defs>
                                    <linearGradient id="logoGrad" x1="2" y1="2" x2="26" y2="26">
                                        <stop stopColor="#a78bfa" />
                                        <stop offset="1" stopColor="#06b6d4" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </div>
                        <span className="brand-text">ZK-Voting</span>
                        <span className="brand-badge">zk-SNARKs</span>
                    </div>
                </div>

                <nav className="header-nav">
                    <button
                        className={`nav-btn ${activeSection === "dashboard" ? "active" : ""}`}
                        onClick={() => onNavigate("dashboard")}
                    >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M1 2.5A1.5 1.5 0 012.5 1h3A1.5 1.5 0 017 2.5v3A1.5 1.5 0 015.5 7h-3A1.5 1.5 0 011 5.5v-3zM1 10.5A1.5 1.5 0 012.5 9h3A1.5 1.5 0 017 10.5v3A1.5 1.5 0 015.5 15h-3A1.5 1.5 0 011 13.5v-3zM9 2.5A1.5 1.5 0 0110.5 1h3A1.5 1.5 0 0115 2.5v3A1.5 1.5 0 0113.5 7h-3A1.5 1.5 0 019 5.5v-3zM9 10.5A1.5 1.5 0 0110.5 9h3a1.5 1.5 0 011.5 1.5v3a1.5 1.5 0 01-1.5 1.5h-3A1.5 1.5 0 019 13.5v-3z" />
                        </svg>
                        Dashboard
                    </button>
                    <button
                        className={`nav-btn ${activeSection === "vote" ? "active" : ""}`}
                        onClick={() => onNavigate("vote")}
                    >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 1a.5.5 0 01.5.5v5.793l2.854-2.853a.5.5 0 11.707.707l-3.708 3.708a.498.498 0 01-.706 0L3.94 5.147a.5.5 0 11.707-.707L7.5 7.293V1.5A.5.5 0 018 1zM2.5 10a.5.5 0 01.5.5v2a.5.5 0 00.5.5h9a.5.5 0 00.5-.5v-2a.5.5 0 011 0v2A1.5 1.5 0 0112.5 14h-9A1.5 1.5 0 012 12.5v-2a.5.5 0 01.5-.5z" />
                        </svg>
                        Cast Vote
                    </button>
                    <button
                        className={`nav-btn ${activeSection === "create" ? "active" : ""}`}
                        onClick={() => onNavigate("create")}
                    >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 2a.5.5 0 01.5.5v5h5a.5.5 0 010 1h-5v5a.5.5 0 01-1 0v-5h-5a.5.5 0 010-1h5v-5A.5.5 0 018 2z" />
                        </svg>
                        Create Poll
                    </button>
                </nav>

                <div className="header-actions">
                    <ConnectButton
                        showBalance={false}
                        chainStatus="icon"
                        accountStatus="avatar"
                    />
                </div>
            </div>
        </header>
    );
};
