import React, { useState } from "react";

interface CreatePollProps {
    onCreatePoll: (title: string, description: string, options: string[], merkleRoot: string, durationHours: number) => void;
}

export const CreatePoll: React.FC<CreatePollProps> = ({ onCreatePoll }) => {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [options, setOptions] = useState(["", ""]);
    const [merkleRoot, setMerkleRoot] = useState("");
    const [duration, setDuration] = useState(24);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const addOption = () => {
        if (options.length < 10) {
            setOptions([...options, ""]);
        }
    };

    const removeOption = (idx: number) => {
        if (options.length > 2) {
            setOptions(options.filter((_, i) => i !== idx));
        }
    };

    const updateOption = (idx: number, value: string) => {
        const newOptions = [...options];
        newOptions[idx] = value;
        setOptions(newOptions);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const validOptions = options.filter((o) => o.trim() !== "");
        if (validOptions.length < 2) {
            alert("Please add at least 2 options");
            setIsSubmitting(false);
            return;
        }

        onCreatePoll(title, description, validOptions, merkleRoot, duration);
        setIsSubmitting(false);
    };

    return (
        <div className="create-poll" id="create-poll">
            <div className="create-poll-header">
                <div className="modal-icon">
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                        <rect x="4" y="4" width="32" height="32" rx="8" stroke="url(#createGrad)" strokeWidth="2" opacity="0.3" />
                        <path d="M20 12V28M12 20H28" stroke="url(#createGrad)" strokeWidth="2.5" strokeLinecap="round" />
                        <defs>
                            <linearGradient id="createGrad" x1="4" y1="4" x2="36" y2="36">
                                <stop stopColor="#a78bfa" />
                                <stop offset="1" stopColor="#06b6d4" />
                            </linearGradient>
                        </defs>
                    </svg>
                </div>
                <h2>Create New Poll</h2>
                <p className="modal-subtitle">
                    Set up an anonymous vote secured by zk-SNARKs. Only registered voters in the Merkle tree can participate.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="create-poll-form">
                <div className="form-group">
                    <label>Poll Title</label>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="e.g., Community Governance Proposal #42"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        id="input-poll-title"
                    />
                </div>

                <div className="form-group">
                    <label>Description</label>
                    <textarea
                        className="form-input form-textarea"
                        placeholder="Describe what voters are deciding on..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                        required
                        id="input-poll-description"
                    />
                </div>

                <div className="form-group">
                    <label>Vote Options</label>
                    <div className="options-builder">
                        {options.map((option, idx) => (
                            <div key={idx} className="option-input-row">
                                <span className="option-number">{idx + 1}</span>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder={`Option ${idx + 1}`}
                                    value={option}
                                    onChange={(e) => updateOption(idx, e.target.value)}
                                    id={`input-option-${idx}`}
                                />
                                {options.length > 2 && (
                                    <button
                                        type="button"
                                        className="remove-option-btn"
                                        onClick={() => removeOption(idx)}
                                    >
                                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                            <path d="M4.646 4.646a.5.5 0 01.708 0L8 7.293l2.646-2.647a.5.5 0 01.708.708L8.707 8l2.647 2.646a.5.5 0 01-.708.708L8 8.707l-2.646 2.647a.5.5 0 01-.708-.708L7.293 8 4.646 5.354a.5.5 0 010-.708z" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        ))}
                        {options.length < 10 && (
                            <button type="button" className="add-option-btn" onClick={addOption}>
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                                    <path d="M8 2a.5.5 0 01.5.5v5h5a.5.5 0 010 1h-5v5a.5.5 0 01-1 0v-5h-5a.5.5 0 010-1h5v-5A.5.5 0 018 2z" />
                                </svg>
                                Add Option
                            </button>
                        )}
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Merkle Root</label>
                        <input
                            type="text"
                            className="form-input mono"
                            placeholder="Paste the Merkle root of authorized voters..."
                            value={merkleRoot}
                            onChange={(e) => setMerkleRoot(e.target.value)}
                            required
                            id="input-merkle-root"
                        />
                        <span className="form-hint">
                            Generate this using: <code>npm run circuits:generate:input</code>
                        </span>
                    </div>
                    <div className="form-group duration-group">
                        <label>Duration (hours)</label>
                        <input
                            type="number"
                            className="form-input"
                            min={1}
                            max={720}
                            value={duration}
                            onChange={(e) => setDuration(parseInt(e.target.value))}
                            id="input-duration"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    className="primary-btn full-width"
                    disabled={isSubmitting}
                    id="create-poll-submit"
                >
                    {isSubmitting ? (
                        <>
                            <span className="btn-spinner" />
                            Creating Poll...
                        </>
                    ) : (
                        <>
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M8 2a.5.5 0 01.5.5v5h5a.5.5 0 010 1h-5v5a.5.5 0 01-1 0v-5h-5a.5.5 0 010-1h5v-5A.5.5 0 018 2z" />
                            </svg>
                            Create Poll
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};
