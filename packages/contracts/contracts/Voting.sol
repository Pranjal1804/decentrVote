// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./Verifier.sol";

/**
 * ============================================================
 *  ZK-Voting: Anonymous Voting Smart Contract
 * ============================================================
 *
 *  This contract manages anonymous polls using zk-SNARK proofs:
 *    - Stores the Merkle root of authorized voters
 *    - Tracks used nullifier hashes to prevent double-voting
 *    - Verifies ZK proofs before accepting votes
 *    - Aggregates vote counts per option
 *
 *  Privacy: Voter identity is never revealed on-chain. Only the
 *  nullifier hash (which cannot be reversed to find the voter)
 *  and the vote commitment are stored.
 * ============================================================
 */
contract Voting {
    // ── Types ───────────────────────────────────────────────
    
    enum PollStatus {
        Active,
        Paused,
        Ended
    }

    struct Poll {
        string title;
        string description;
        string[] options;
        uint256 merkleRoot;
        uint256 startTime;
        uint256 endTime;
        PollStatus status;
        address creator;
        uint256 totalVotes;
    }

    struct VoteRecord {
        uint256 nullifierHash;
        uint256 voteCommitment;
        uint256 voteOption;
        uint256 timestamp;
    }

    // ── State ───────────────────────────────────────────────
    
    Groth16Verifier public immutable verifier;
    
    uint256 public pollCount;
    mapping(uint256 => Poll) public polls;
    
    // pollId => nullifierHash => bool (has this nullifier been used?)
    mapping(uint256 => mapping(uint256 => bool)) public nullifierUsed;
    
    // pollId => optionIndex => voteCount
    mapping(uint256 => mapping(uint256 => uint256)) public voteCounts;
    
    // pollId => VoteRecord[]
    mapping(uint256 => VoteRecord[]) public voteRecords;

    // ── Events ──────────────────────────────────────────────
    
    event PollCreated(
        uint256 indexed pollId,
        string title,
        uint256 merkleRoot,
        uint256 startTime,
        uint256 endTime,
        address creator
    );

    event VoteCast(
        uint256 indexed pollId,
        uint256 indexed nullifierHash,
        uint256 voteCommitment,
        uint256 voteOption
    );

    event PollStatusChanged(
        uint256 indexed pollId,
        PollStatus newStatus
    );

    // ── Errors ──────────────────────────────────────────────
    
    error PollDoesNotExist(uint256 pollId);
    error PollNotActive(uint256 pollId);
    error PollHasEnded(uint256 pollId);
    error PollNotStarted(uint256 pollId);
    error InvalidVoteOption(uint256 option, uint256 maxOptions);
    error NullifierAlreadyUsed(uint256 nullifierHash);
    error InvalidZKProof();
    error InvalidTimeRange();
    error OnlyPollCreator();
    error NoOptions();

    // ── Constructor ─────────────────────────────────────────
    
    constructor(address _verifier) {
        verifier = Groth16Verifier(_verifier);
    }

    // ── Poll Management ─────────────────────────────────────

    /**
     * @notice Creates a new anonymous poll
     * @param _title Poll title
     * @param _description Poll description
     * @param _options Array of option names
     * @param _merkleRoot Merkle root of authorized voters
     * @param _startTime Unix timestamp when voting opens
     * @param _endTime Unix timestamp when voting closes
     */
    function createPoll(
        string calldata _title,
        string calldata _description,
        string[] calldata _options,
        uint256 _merkleRoot,
        uint256 _startTime,
        uint256 _endTime
    ) external returns (uint256 pollId) {
        if (_options.length == 0) revert NoOptions();
        if (_endTime <= _startTime) revert InvalidTimeRange();

        pollId = pollCount++;
        
        Poll storage poll = polls[pollId];
        poll.title = _title;
        poll.description = _description;
        poll.merkleRoot = _merkleRoot;
        poll.startTime = _startTime;
        poll.endTime = _endTime;
        poll.status = PollStatus.Active;
        poll.creator = msg.sender;
        poll.totalVotes = 0;

        for (uint i = 0; i < _options.length; i++) {
            poll.options.push(_options[i]);
        }

        emit PollCreated(pollId, _title, _merkleRoot, _startTime, _endTime, msg.sender);
    }

    /**
     * @notice Cast an anonymous vote with a ZK proof
     * @param _pollId The poll to vote on
     * @param _pA Proof point A (G1)
     * @param _pB Proof point B (G2)
     * @param _pC Proof point C (G1)
     * @param _nullifierHash Public: unique hash preventing double-votes
     * @param _voteCommitment Public: commitment binding vote to identity
     * @param _root Public: Merkle root the proof was generated against
     * @param _voteOption Public: the chosen vote option index
     */
    function castVote(
        uint256 _pollId,
        uint256[2] calldata _pA,
        uint256[2][2] calldata _pB,
        uint256[2] calldata _pC,
        uint256 _nullifierHash,
        uint256 _voteCommitment,
        uint256 _root,
        uint256 _voteOption
    ) external {
        // ── Validate poll state ─────────────────────────────
        if (_pollId >= pollCount) revert PollDoesNotExist(_pollId);
        
        Poll storage poll = polls[_pollId];
        if (poll.status != PollStatus.Active) revert PollNotActive(_pollId);
        if (block.timestamp < poll.startTime) revert PollNotStarted(_pollId);
        if (block.timestamp > poll.endTime) revert PollHasEnded(_pollId);
        if (_voteOption >= poll.options.length) revert InvalidVoteOption(_voteOption, poll.options.length);

        // ── Verify Merkle root matches ──────────────────────
        require(_root == poll.merkleRoot, "Root mismatch");

        // ── Check double-voting ─────────────────────────────
        if (nullifierUsed[_pollId][_nullifierHash]) {
            revert NullifierAlreadyUsed(_nullifierHash);
        }

        // ── Verify the ZK proof ─────────────────────────────
        // Public signals: [nullifierHash, voteCommitment, root, voteOption]
        uint256[4] memory pubSignals = [
            _nullifierHash,
            _voteCommitment,
            _root,
            _voteOption
        ];

        bool proofValid = verifier.verifyProof(_pA, _pB, _pC, pubSignals);
        if (!proofValid) revert InvalidZKProof();

        // ── Record the vote ─────────────────────────────────
        nullifierUsed[_pollId][_nullifierHash] = true;
        voteCounts[_pollId][_voteOption]++;
        poll.totalVotes++;

        voteRecords[_pollId].push(VoteRecord({
            nullifierHash: _nullifierHash,
            voteCommitment: _voteCommitment,
            voteOption: _voteOption,
            timestamp: block.timestamp
        }));

        emit VoteCast(_pollId, _nullifierHash, _voteCommitment, _voteOption);
    }

    // ── Admin Functions ─────────────────────────────────────

    /**
     * @notice Pause or end a poll (creator only)
     */
    function setPollStatus(uint256 _pollId, PollStatus _status) external {
        if (_pollId >= pollCount) revert PollDoesNotExist(_pollId);
        if (msg.sender != polls[_pollId].creator) revert OnlyPollCreator();
        
        polls[_pollId].status = _status;
        emit PollStatusChanged(_pollId, _status);
    }

    // ── View Functions ──────────────────────────────────────

    /**
     * @notice Get the full details of a poll
     */
    function getPollDetails(uint256 _pollId) external view returns (
        string memory title,
        string memory description,
        string[] memory options,
        uint256 merkleRoot,
        uint256 startTime,
        uint256 endTime,
        PollStatus status,
        address creator,
        uint256 totalVotes
    ) {
        if (_pollId >= pollCount) revert PollDoesNotExist(_pollId);
        Poll storage poll = polls[_pollId];
        return (
            poll.title,
            poll.description,
            poll.options,
            poll.merkleRoot,
            poll.startTime,
            poll.endTime,
            poll.status,
            poll.creator,
            poll.totalVotes
        );
    }

    /**
     * @notice Get vote counts for all options in a poll
     */
    function getResults(uint256 _pollId) external view returns (uint256[] memory) {
        if (_pollId >= pollCount) revert PollDoesNotExist(_pollId);
        Poll storage poll = polls[_pollId];
        
        uint256[] memory results = new uint256[](poll.options.length);
        for (uint i = 0; i < poll.options.length; i++) {
            results[i] = voteCounts[_pollId][i];
        }
        return results;
    }

    /**
     * @notice Get option names for a poll
     */
    function getPollOptions(uint256 _pollId) external view returns (string[] memory) {
        if (_pollId >= pollCount) revert PollDoesNotExist(_pollId);
        return polls[_pollId].options;
    }

    /**
     * @notice Check if a nullifier has been used in a poll
     */
    function isNullifierUsed(uint256 _pollId, uint256 _nullifierHash) external view returns (bool) {
        return nullifierUsed[_pollId][_nullifierHash];
    }

    /**
     * @notice Get total number of vote records for a poll
     */
    function getVoteCount(uint256 _pollId) external view returns (uint256) {
        return voteRecords[_pollId].length;
    }
}
