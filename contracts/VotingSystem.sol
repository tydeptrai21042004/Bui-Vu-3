// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title VoteChain internal proposal voting contract
/// @notice Stores the minimum transparent state on Ethereum Sepolia while long descriptions live off-chain.
contract VotingSystem {
    enum ProposalStatus {
        Active,
        Closed,
        Cancelled
    }

    struct Proposal {
        string title;
        string metadataURI;
        string category;
        address creator;
        uint64 startTime;
        uint64 endTime;
        uint64 quorum;
        ProposalStatus status;
        uint256 totalVotes;
    }

    address public owner;
    Proposal[] private proposals;

    mapping(uint256 => string[]) private proposalOptions;
    mapping(uint256 => uint256[]) private optionVotes;
    mapping(uint256 => mapping(address => bool)) private voted;

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event ProposalCreated(
        uint256 indexed proposalId,
        string title,
        string category,
        address indexed creator,
        uint64 endTime,
        uint64 quorum
    );
    event VoteCast(uint256 indexed proposalId, address indexed voter, uint256 indexed optionIndex, uint256 newVoteCount);
    event ProposalClosed(uint256 indexed proposalId, uint256 winningOption, uint256 winningVotes, bool tie);
    event ProposalCancelled(uint256 indexed proposalId, string reason);
    event MetadataUpdated(uint256 indexed proposalId, string metadataURI);

    error NotOwner();
    error EmptyTitle();
    error InvalidOptions();
    error InvalidDeadline();
    error ProposalNotFound();
    error ProposalNotActive();
    error ProposalExpired();
    error ProposalNotExpired();
    error InvalidOption();
    error AlreadyVoted();
    error ZeroAddress();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor() {
        owner = msg.sender;
        emit OwnershipTransferred(address(0), msg.sender);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    function createProposal(
        string calldata title,
        string calldata metadataURI,
        string calldata category,
        string[] calldata options,
        uint64 endTime,
        uint64 quorum
    ) external onlyOwner returns (uint256 proposalId) {
        if (bytes(title).length == 0) revert EmptyTitle();
        if (options.length < 2 || options.length > 8) revert InvalidOptions();
        if (endTime <= block.timestamp) revert InvalidDeadline();

        proposalId = proposals.length;
        proposals.push(
            Proposal({
                title: title,
                metadataURI: metadataURI,
                category: category,
                creator: msg.sender,
                startTime: uint64(block.timestamp),
                endTime: endTime,
                quorum: quorum,
                status: ProposalStatus.Active,
                totalVotes: 0
            })
        );

        for (uint256 i = 0; i < options.length; i++) {
            if (bytes(options[i]).length == 0) revert InvalidOptions();
            proposalOptions[proposalId].push(options[i]);
            optionVotes[proposalId].push(0);
        }

        emit ProposalCreated(proposalId, title, category, msg.sender, endTime, quorum);
    }

    function vote(uint256 proposalId, uint256 optionIndex) external {
        Proposal storage proposal = _proposal(proposalId);
        if (proposal.status != ProposalStatus.Active) revert ProposalNotActive();
        if (block.timestamp > proposal.endTime) revert ProposalExpired();
        if (optionIndex >= proposalOptions[proposalId].length) revert InvalidOption();
        if (voted[proposalId][msg.sender]) revert AlreadyVoted();

        voted[proposalId][msg.sender] = true;
        proposal.totalVotes += 1;
        optionVotes[proposalId][optionIndex] += 1;

        emit VoteCast(proposalId, msg.sender, optionIndex, optionVotes[proposalId][optionIndex]);
    }

    function closeProposal(uint256 proposalId) external onlyOwner {
        Proposal storage proposal = _proposal(proposalId);
        if (proposal.status != ProposalStatus.Active) revert ProposalNotActive();
        if (block.timestamp <= proposal.endTime && proposal.totalVotes < proposal.quorum) revert ProposalNotExpired();
        proposal.status = ProposalStatus.Closed;
        (uint256 winningOption, uint256 winningVotes, bool tie) = getWinner(proposalId);
        emit ProposalClosed(proposalId, winningOption, winningVotes, tie);
    }

    function cancelProposal(uint256 proposalId, string calldata reason) external onlyOwner {
        Proposal storage proposal = _proposal(proposalId);
        if (proposal.status != ProposalStatus.Active) revert ProposalNotActive();
        proposal.status = ProposalStatus.Cancelled;
        emit ProposalCancelled(proposalId, reason);
    }

    function updateMetadataURI(uint256 proposalId, string calldata metadataURI) external onlyOwner {
        Proposal storage proposal = _proposal(proposalId);
        proposal.metadataURI = metadataURI;
        emit MetadataUpdated(proposalId, metadataURI);
    }

    function getProposalCount() external view returns (uint256) {
        return proposals.length;
    }

    function getProposal(uint256 proposalId)
        external
        view
        returns (
            string memory title,
            string memory metadataURI,
            string memory category,
            address creator,
            uint64 startTime,
            uint64 endTime,
            uint64 quorum,
            ProposalStatus status,
            uint256 totalVotes
        )
    {
        Proposal storage proposal = _proposal(proposalId);
        return (
            proposal.title,
            proposal.metadataURI,
            proposal.category,
            proposal.creator,
            proposal.startTime,
            proposal.endTime,
            proposal.quorum,
            proposal.status,
            proposal.totalVotes
        );
    }

    function getOptions(uint256 proposalId) external view returns (string[] memory) {
        _proposal(proposalId);
        return proposalOptions[proposalId];
    }

    function getVoteCounts(uint256 proposalId) external view returns (uint256[] memory) {
        _proposal(proposalId);
        return optionVotes[proposalId];
    }

    function hasVoted(uint256 proposalId, address voter) external view returns (bool) {
        _proposal(proposalId);
        return voted[proposalId][voter];
    }

    function isOpen(uint256 proposalId) external view returns (bool) {
        Proposal storage proposal = _proposal(proposalId);
        return proposal.status == ProposalStatus.Active && block.timestamp <= proposal.endTime;
    }

    function getWinner(uint256 proposalId) public view returns (uint256 winningOption, uint256 winningVotes, bool tie) {
        _proposal(proposalId);
        uint256[] storage counts = optionVotes[proposalId];
        for (uint256 i = 0; i < counts.length; i++) {
            if (counts[i] > winningVotes) {
                winningVotes = counts[i];
                winningOption = i;
                tie = false;
            } else if (counts[i] == winningVotes && counts[i] != 0 && i != winningOption) {
                tie = true;
            }
        }
    }

    function _proposal(uint256 proposalId) private view returns (Proposal storage proposal) {
        if (proposalId >= proposals.length) revert ProposalNotFound();
        proposal = proposals[proposalId];
    }
}
