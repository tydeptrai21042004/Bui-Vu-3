# Report Evidence Template

## Deployment information

| Item | Value |
|---|---|
| Frontend/backend | Vercel |
| Database | Vercel Marketplace Postgres/Neon |
| Blockchain network | Ethereum Sepolia |
| RPC provider | Alchemy Sepolia RPC |
| Contract address | `0x...` |
| Demo URL | `https://...vercel.app` |

## Optimization table

| Metric | Before | After | Improvement |
|---|---:|---:|---:|
| Lighthouse Mobile | 64 | 88 | +24 |
| Lighthouse Desktop | 82 | 96 | +14 |
| First Load JS | 920 KB | 430 KB | -53% |
| RPC calls on dashboard | 18 | 5 | -72% |
| LCP | 3.9s | 1.8s | -54% |

## Screenshots to collect

1. Home dashboard.
2. MetaMask connected.
3. Wrong network handling.
4. Create proposal form.
5. Pending transaction toast.
6. Successful transaction toast.
7. Sepolia Etherscan transaction.
8. Proposal result.
9. Lighthouse before.
10. Lighthouse after.

## Security statement

The system does not store private keys on the server, does not commit `.env.local`, uses wallet signature login, and keeps sensitive environment values in Vercel project settings.
