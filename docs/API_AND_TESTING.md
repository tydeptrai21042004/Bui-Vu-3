# API and Testing

## Run API locally

```bash
npm run dev
```

Health check:

```bash
curl http://localhost:3000/api/health
```

Initialize database:

```bash
curl -X POST http://localhost:3000/api/db/init -H "x-setup-secret: YOUR_SETUP_SECRET"
```

Add an optimization metric:

```bash
curl -X POST http://localhost:3000/api/analytics \
  -H "Content-Type: application/json" \
  -d '{"name":"Lighthouse Mobile","beforeValue":64,"afterValue":88,"unit":"score","note":"After lazy UI and reduced RPC refresh"}'
```

## Test contract

```bash
npm run test:contract
```

Covered cases:

- Owner is deployer
- Create proposal successfully
- Reject empty title
- Reject invalid options
- Reject invalid deadline
- Vote successfully
- Prevent double vote
- Reject expired vote
- Close after quorum
- Cancel proposal
- Update metadata URI

## Test TypeScript utilities

```bash
npm test
```

Covered cases:

- Proposal schema validation
- Slug and address formatting
- Wallet error mapping

## Manual frontend test cases

| Case | Expected result |
|---|---|
| Connect wallet | Account is displayed |
| Wrong network | App asks to switch Sepolia |
| Create proposal | MetaMask opens and tx is shown pending |
| Vote | Vote count updates after confirmation |
| Vote twice | User sees already-voted error |
| Close proposal | Status becomes closed |
| Reject transaction | UI shows rejected state |
