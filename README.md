# Arcadia

Arcadia is a forecasting game. Pick a market, make a call, and see how you stack up against another player. You can challenge a friend to a duel even if you each want to trade a different market.

[Arcadia home](https://arcadia.uno) · [Open the app](https://play.arcadia.uno/app) · [Browse markets](https://play.arcadia.uno/markets)

## Play

- **Practice** without a wallet in the guest arena.
- **Play for XP** with Phantom or Solflare. Sign a message to connect your wallet, then make free-play calls or join a duel.
- **Trade on devnet** in a PREDICT PM-AMM market. Get test mUSDC from the faucet, review the quote, and sign the trade in your wallet. Winning tokens can be redeemed after the market settles.

The crypto terminals cover SOL, BTC, ETH, JUP, JTO, and PYTH. Free-play rounds use confirmed Kraken candles. Arcadia-managed PREDICT markets can settle automatically from the closing candle. Markets created by other operators follow their published settlement rules.

See finalized swaps, fees, and redemptions in the [PREDICT analytics dashboard](https://play.arcadia.uno/integrations/predict). The dashboard includes devnet test activity.

## Run it locally

Use Node.js 22.13 or newer.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The app is at `/app`, guest practice is at `/predictions`, and the original Celo quiz arcade is at `/arcade`. Forecasting uses local SQLite by default. Copy `.env.example` to `.env.local` when you need to configure a backend, a hosted database, or an operator wallet.

## Deploy

Arcadia runs as one Next.js app on Vercel. The landing page uses `arcadia.uno`, and the app hostname is `play.arcadia.uno`. Connect the subdomain through Cloudflare DNS and verify HTTPS before setting `ARCADIA_PLAY_HOST_ENABLED=1` in the production environment. This sends existing app links on the apex to the matching path on the app host.

- Use `ARCADIA_DATABASE_URL` for PostgreSQL or link a private Vercel Blob store for hosted forecasting data.
- Use `ARCADIA_ADMIN_WALLETS` for operator public keys. Automatic PREDICT settlement uses a funded devnet authority in `ARCADIA_PREDICT_SETTLEMENT_KEY`.
- Set the server-only `CRON_SECRET` for the Vercel settlement schedule. An external worker can call `POST /v1/internal/settlement` with `ARCADIA_SETTLEMENT_SECRET`.
- Set `BACKEND_URL` when the Celo quiz arcade should proxy `/api/*` to its separate backend.

## In the repo

- `app/forecasting/` contains the markets, arena, and player screens.
- `app/v1/` contains forecasting, wallet sign-in, and the [OpenAPI definition](https://play.arcadia.uno/v1/openapi.json).
- `lib/forecasting/` handles pricing feeds, XP, PREDICT trades, and settlement.
- `app/arcade/` contains the original Celo quiz arcade.

The Vercel build is checked in GitHub Actions. Arcadia is proprietary. Copyright © 2024–2026 greyw0rks. All rights reserved.
