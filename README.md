# Fair Table

Settle the argument. Open a table on a yes-or-no question, everyone backs a side, the pot sets the odds, and the winning side splits it. If nobody makes the call, everyone gets their money back.

Fair Table runs on **Solana devnet with play money only**. Nothing in it has real value. For adults 18+.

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
- The app is locked to devnet: the server and the browser both check the cluster's genesis hash before reading or sending anything.
- There is no database. Every table this app opens has an id whose low 16 bits are `0xF7AB`, so it can find its own tables on chain. Seats and payouts are read from the program accounts and transaction history.
- Trade quotes use the pm-AMM market helpers (exact swap math with the fee included) and a 1% slippage guard.
- Wallets: a play wallet created in the browser (kept only in `localStorage`), or Phantom / Solflare through the Solana wallet adapter.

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
| `NEXT_PUBLIC_RPC_URL` | Devnet RPC for the browser. Defaults to the public devnet endpoint. |
| `SOLANA_RPC_URL` | Devnet RPC for server reads. Defaults to `NEXT_PUBLIC_RPC_URL`, then public devnet. |
| `TOPUP_ENABLED` | Set to `1` to let new wallets request a small amount of devnet SOL for fees. Off by default. |
| `TOPUP_SECRET_KEY` | Base58 secret of a **devnet-only** wallet that pays those top-ups. Never commit it. |
| `TOPUP_AMOUNT_SOL` | SOL per top-up (default `0.02`). |

## License

MIT
