# Project Documentation

## Topic

**VoteChain Pro — Internal Voting and Proposal Management using Ethereum Sepolia**

## Actors

| Actor | Role |
|---|---|
| Admin | Creates, closes, cancels, and updates proposal metadata |
| Voter | Connects wallet and votes once per proposal |
| Viewer | Reads transparent proposal results |

## Architecture

```text
Browser / Next.js Frontend on Vercel
    |-- MetaMask -> Ethereum Sepolia -> VotingSystem.sol
    |-- Vercel Functions -> Postgres database from Vercel Marketplace
```

## On-chain data

- Proposal title
- Category
- Options
- Deadline
- Quorum
- Vote counts
- Voted-wallet mapping
- Proposal status

## Off-chain data

- Long description
- UI metadata
- Transaction history
- RPC metrics
- Lighthouse/optimization metrics

## Smart contract functions

| Function | Purpose |
|---|---|
| `createProposal` | Admin creates proposal on-chain |
| `vote` | Voter casts one vote |
| `closeProposal` | Admin closes after deadline or quorum |
| `cancelProposal` | Admin cancels active proposal |
| `updateMetadataURI` | Admin updates metadata reference |
| `getProposal` | Read proposal summary |
| `getOptions` | Read option labels |
| `getVoteCounts` | Read current vote counts |
| `hasVoted` | Prevent double voting |
| `getWinner` | Compute winner and tie state |

## API functions

| Route | Method | Purpose |
|---|---|---|
| `/api/health` | GET | Health check |
| `/api/db/init` | POST | Initialize database |
| `/api/auth/nonce` | POST | Create login nonce |
| `/api/auth/verify` | POST | Verify wallet signature |
| `/api/auth/me` | GET | Current session |
| `/api/auth/logout` | POST | Clear session |
| `/api/proposals` | GET/POST | List/create proposal metadata |
| `/api/proposals/[id]` | GET/PATCH | Get/update one proposal |
| `/api/transactions` | GET/POST | Transaction timeline |
| `/api/analytics` | GET/POST | RPC and optimization metrics |

## Error handling required for demo

- No MetaMask installed
- Wrong network
- User rejects transaction
- Not enough Sepolia ETH
- Already voted
- Proposal expired
- Proposal closed/cancelled
- RPC temporarily unavailable

## Optimization evidence

The report should include a before/after table for:

- Lighthouse Mobile
- Lighthouse Desktop
- First Load JS
- LCP
- RPC calls on dashboard
- RPC calls after caching
