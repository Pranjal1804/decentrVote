import React from "react";

export interface PollData {
    id: number;
    title: string;
    description: string;
    options: string[];
    totalVotes: number;
    status: "active" | "paused" | "ended";
    endTime: Date;
    results?: number[];
}

interface PollCardProps {
    poll: PollData;
    onVote: (pollId: number) => void;
}

export const PollCard: React.FC<PollCardProps> = ({ poll, onVote }) => {
    const timeLeft = getTimeLeft(poll.endTime);
    const maxVotes = poll.results ? Math.max(...poll.results, 1) : 1;

    return (
        <div className={`poll-card ${poll.status}`} id={`poll-${poll.id}`}>
            <div className="poll-card-header">
                <div className="poll-status-row">
                    <span className={`poll-status-badge ${poll.status}`}>
                        <span className="status-dot" />
                        {poll.status === "active" ? "Live" : poll.status === "paused" ? "Paused" : "Ended"}
                    </span>
                    <span className="poll-id">#{poll.id}</span>
                </div>
                <h3 className="poll-title">{poll.title}</h3>
                <p className="poll-description">{poll.description}</p>
            </div>

            <div className="poll-card-body">
                <div className="poll-options">
                    {poll.options.map((option, idx) => {
                        const votes = poll.results?.[idx] || 0;
                        const percentage = poll.totalVotes > 0 ? (votes / poll.totalVotes) * 100 : 0;

                        return (
                            <div key={idx} className="poll-option-row">
                                <div className="option-info">
                                    <span className="option-name">{option}</span>
                                    <span className="option-votes">
                                        {votes} vote{votes !== 1 ? "s" : ""} ({percentage.toFixed(1)}%)
                                    </span>
                                </div>
                                <div className="option-bar-bg">
                                    <div
                                        className="option-bar-fill"
                                        style={{
                                            width: `${percentage}%`,
                                            background: `linear-gradient(90deg, 
                        hsl(${260 - idx * 30}, 70%, 60%), 
                        hsl(${230 - idx * 30}, 80%, 55%))`,
                                        }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="poll-card-footer">
                <div className="poll-meta">
                    <div className="meta-item">
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" opacity="0.6">
                            <path d="M8 3.5a.5.5 0 00-1 0V9a.5.5 0 00.252.434l3.5 2a.5.5 0 00.496-.868L8 8.71V3.5z" />
                            <path d="M8 16A8 8 0 108 0a8 8 0 000 16zm7-8A7 7 0 111 8a7 7 0 0114 0z" />
                        </svg>
                        <span>{timeLeft}</span>
                    </div>
                    <div className="meta-item">
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" opacity="0.6">
                            <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1H7zm4-6a3 3 0 100-6 3 3 0 000 6z" />
                            <path fillRule="evenodd" d="M5.216 14A2.238 2.238 0 015 13c0-1.355.68-2.75 1.936-3.72A6.325 6.325 0 005 9c-4 0-5 3-5 4s1 1 1 1h4.216z" />
                            <path d="M4.5 8a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
                        </svg>
                        <span>{poll.totalVotes} votes</span>
                    </div>
                </div>

                {poll.status === "active" && (
                    <button
                        className="vote-btn"
                        onClick={() => onVote(poll.id)}
                        id={`vote-btn-${poll.id}`}
                    >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M12.736 3.97a.733.733 0 011.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 01-1.065.02L3.217 8.384a.757.757 0 010-1.06.733.733 0 011.047 0l3.052 3.093 5.4-6.425a.247.247 0 01.02-.022z" />
                        </svg>
                        Cast Vote
                    </button>
                )}
            </div>
        </div>
    );
};

function getTimeLeft(endTime: Date): string {
    const now = new Date();
    const diff = endTime.getTime() - now.getTime();

    if (diff <= 0) return "Ended";

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h left`;
    if (hours > 0) return `${hours}h ${minutes}m left`;
    return `${minutes}m left`;
}
