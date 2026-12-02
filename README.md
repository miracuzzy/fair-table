# Fair Table

Settle the argument. Open a table on a yes-or-no question, everyone backs a side, the pot sets the odds, and the winning side splits it. If nobody makes the call, everyone gets their money back.

By default Fair Table runs on **Solana devnet with play money only**. Nothing in it has real value. For adults 18+.

There is also an optional real-money mode (USDC on Solana mainnet). It is **off unless the person running the app turns it on**, it has small limits, and it comes with real risks. See [Real-money mode](#real-money-mode-off-by-default) before you enable it.

## How a table works

1. **Open a table.** Ask the question, choose when seats close, when it must be called, who makes the call, and the smallest pot that counts.
2. **Take a side.** Anyone with the link puts play dollars behind Yes or No while seats are open. The money on each side sets the odds.
3. **Start trading.** When seats close, the host starts the table. The pot becomes a live market, and anyone can still buy a slice of either side at the current price.
4. **Make the call.** After the deadline, the person making the call picks Yes or No. The pot settles and winners collect their share.
5. **No call, no loss.** If the table doesn't fill, isn't started in time, or nobody makes the call before the grace period ends, anyone can call it off and every stake is refunded.

Every action links to its public receipt on the explorer.

## Under the hood

- Tables are bet vaults on the open-source [pm-AMM](https://github.com/sparkfun-labs/pm-amm) program (`GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y`), using `@pm-amm/sdk`.
- Play dollars are the devnet mock USDC mint `3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ`, shown as dollars.
- The app is locked to devnet by default: the server and the browser both check the cluster's genesis hash before reading or sending anything. Real-money mode has its own lock to the mainnet genesis hash.
- There is no database. Every table this app opens has an id whose low 16 bits are `0xF7AB`, so it can find its own tables on chain. Seats and payouts are read from the program accounts and transaction history.
- On devnet the browser talks to Solana through the app's own `/api/rpc` route, which forwards a fixed list of methods to the server's RPC. That keeps any RPC key on the server. Set `NEXT_PUBLIC_RPC_URL` to skip the route.
- Trade quotes use the pm-AMM market helpers (exact swap math with the fee included) and a 1% slippage guard.
- Wallets: on devnet, a play wallet created in the browser (kept only in `localStorage`), or Phantom / Solflare through the Solana wallet adapter. In real-money mode, only a real wallet (Phantom, Solflare or another standard wallet) can be used.

Built with Next.js, TypeScript, Tailwind CSS and Motion.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. The play wallet can get $1,000 of play money from the wallet menu (once an hour). It also needs a little devnet SOL for network fees, from [faucet.solana.com](https://faucet.solana.com) or a funded wallet.

### Environment (all optional)

| Variable | What it does |
| --- | --- |
| `NEXT_PUBLIC_RPC_URL` | Devnet RPC for the browser. By default the browser uses the app's `/api/rpc` route instead. |
| `SOLANA_RPC_URL` | Devnet RPC for server reads. Defaults to a Helius devnet URL if `HELIUS_API_KEY` is set, then `NEXT_PUBLIC_RPC_URL`, then public devnet. |
| `HELIUS_API_KEY` | Server-only. Used to build the devnet RPC URL for server reads. Never sent to the browser. |
| `TOPUP_ENABLED` | Set to `1` to let new wallets request a small amount of devnet SOL for fees. Off by default. |
| `TOPUP_SECRET_KEY` | Base58 secret of a **devnet-only** wallet that pays those top-ups. Never commit it. |
| `TOPUP_AMOUNT_SOL` | SOL per top-up (default `0.02`). |
| `HIDDEN_TABLES` | Comma-separated table ids to leave out of the home list (old demo or test tables). Their links still work. |

Real-money mode (leave unset to keep it off):

| Variable | What it does |
| --- | --- |
| `MAINNET_ENABLED` | Set to `1` to turn real-money mode on. Off by default. |
| `MAINNET_RPC_URL` | Mainnet RPC for server reads. Required for the mode to turn on. Kept on the server. |
| `MAINNET_PUBLIC_RPC_URL` | Mainnet RPC the browser uses to send transactions. Visible to visitors, so use a key restricted to your domain. Defaults to `MAINNET_RPC_URL`. |
| `MAINNET_MAX_STAKE_USD` | Most one wallet can put into one table (default `5`). |
| `MAINNET_MAX_POT_USD` | Largest pot a table can reach (default `20`). |
| `MAINNET_MAX_TRADE_USD` | Largest single trade (default `5`). |
| `MAINNET_TEST_GENESIS_HASH` | Testing only: lets the mode run against a local validator cloned from mainnet. Never set it in a real deployment. |

## Real-money mode (off by default)

Real-money mode lets tables use real USDC (`EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`) on Solana mainnet, with the same pm-AMM program id. It only exists when the server sets `MAINNET_ENABLED=1` **and** `MAINNET_RPC_URL`. With either missing, the app is the devnet-only app: the browser never offers mainnet and the API refuses mainnet requests.

Please read this plainly:

- **It is unaudited.** Neither this app nor the pm-AMM program has had a security audit. A bug could lose funds.
- **Resolution is centralized.** One named person makes each call, and nothing on chain checks their answer. Only join tables run by someone you trust.
- **The limits are app-side, not on-chain.** By default a seat is capped at $5, a table pot at $20 and a single trade at $5. The app enforces these in the interface and again while building each transaction, after a fresh read of the table. The program itself does not enforce them, so someone using a different client could stake more on the same table.
- **No play money on mainnet.** There is no browser wallet, no faucet and no fee top-up in this mode.
- Before any real-money action, people see a plain-English warning (real money, a named person decides, you can lose your stake, 18+, check your local rules) and must tick every point.
- A network badge on every screen shows which mode is in use.
- **It has not been run with real funds.** It was tested end to end only against a local validator cloned from mainnet (same program and USDC mint, with test funds).

## License

MIT
