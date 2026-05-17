# VoteChain Pro — Vercel Full-Stack Voting dApp

VoteChain Pro is a professional internal voting and proposal-management system built for the IE213 blockchain web project.

It uses:

- **Frontend:** Next.js App Router, professional responsive dashboard, deployable on Vercel.
- **Backend:** Vercel Functions through `src/app/api/**/route.ts`.
- **Database:** Vercel Marketplace Postgres/Neon via `POSTGRES_URL`.
- **Blockchain:** Ethereum Sepolia smart contract written in Solidity.
- **RPC:** Alchemy Sepolia RPC.
- **Tests:** Hardhat contract tests and Vitest utility tests.

The project stays under 50 source files while still including smart contract, backend API, database schema, tests, and documentation.

## Quick start

```bash
npm install
cp .env.example .env.local
```

Fill `.env.local`:

```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
POSTGRES_URL=postgres://...
JWT_SECRET=long-random-secret-at-least-32-chars
SETUP_SECRET=long-random-setup-secret
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
PRIVATE_KEY=your_test_wallet_private_key_without_0x
```

Initialize database:

```bash
npm run db:init
```

Run locally:

```bash
npm run dev
```

Compile and test contract:

```bash
npm run compile
npm run test:contract
```

Run TypeScript unit tests:

```bash
npm test
```

Deploy contract to Sepolia:

```bash
npm run deploy:sepolia
```

Deploy the web app on Vercel and add the same environment variables in the Vercel dashboard.

## Main demo flow

1. Open the Vercel URL.
2. Connect MetaMask.
3. Switch to Ethereum Sepolia.
4. Sign wallet login.
5. Admin creates a proposal.
6. User votes.
7. UI shows pending/success/failed transaction states.
8. Proposal result is read from the smart contract.
9. Backend saves proposal metadata and transaction history.
10. Analytics panel shows evidence for report optimization.

## Assignment checklist

- Frontend: yes, Next.js professional dashboard.
- Backend: yes, Vercel API route handlers.
- Database: yes, Postgres through Vercel Marketplace.
- Smart contract: yes, `VotingSystem.sol`.
- Testnet: Ethereum Sepolia.
- Wallet: MetaMask connect and signature login.
- Read contract: vote counts, has-voted state.
- Write contract: create proposal, vote, close proposal.
- Transaction status: waiting, pending, success, failed.
- Error handling: rejected tx, wrong network, gas/RPC/custom revert mapping.
- Tests: contract tests + utility tests.
- Documentation: see `docs/`.
