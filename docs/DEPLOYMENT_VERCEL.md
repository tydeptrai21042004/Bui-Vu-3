# Deployment Guide — Vercel + Sepolia + Alchemy

## 1. Create database on Vercel

Use Vercel Marketplace Storage and create a Postgres database, for example Neon. Connect it to the Vercel project so `POSTGRES_URL` is injected.

## 2. Create Alchemy Sepolia app

Create an Ethereum Sepolia app in Alchemy and copy the HTTPS RPC URL.

## 3. Get Sepolia ETH

Use the Alchemy Sepolia Faucet and request Sepolia ETH for the deployment wallet.

## 4. Deploy smart contract

```bash
npm run deploy:sepolia
```

Copy the printed contract address into:

```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
```

## 5. Deploy frontend/backend on Vercel

Push the repo to GitHub, import it into Vercel, then set these env vars:

```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_SEPOLIA_CHAIN_ID=11155111
POSTGRES_URL=...
JWT_SECRET=...
SETUP_SECRET=...
SEPOLIA_RPC_URL=...
```

## 6. Initialize DB in production

```bash
curl -X POST https://your-domain.vercel.app/api/db/init \
  -H "x-setup-secret: YOUR_SETUP_SECRET"
```

## 7. Demo links to include in report

- Vercel app link
- GitHub repository
- Sepolia contract address
- Sepolia Etherscan contract link
- Example transaction hash
