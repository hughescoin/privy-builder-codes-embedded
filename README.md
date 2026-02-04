# Privy Embedded Wallet Demo

A Next.js demo app showcasing **Privy embedded wallets** with **ERC-8021 builder attribution** on Base.

## What This Demo Shows

- **Privy Embedded Wallets** - Automatic wallet creation for users without requiring browser extensions
- **ERC-8021 Attribution** - Builder codes appended to transaction calldata for on-chain attribution
- **Two Transaction Methods**:
  - `useSendCalls` (EIP-5792) - For smart wallets supporting batched transactions
  - `useSendTransaction` (Privy) - For Privy embedded wallets
- **USDC Transfers** on Base mainnet

## Quick Start

### 1. Clone and Install

```bash
git clone <repo-url>
cd privy-embedded-wallet-demo
npm install
```

### 2. Configure Environment

Copy the example environment file:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your values:

```env
# Required: Get your Privy App ID at https://dashboard.privy.io
NEXT_PUBLIC_PRIVY_APP_ID=your-privy-app-id-here

# Required: Your ERC-8021 builder code (hex-encoded)
# Generate at https://www.base.org/builder-anniversary-nft
NEXT_PUBLIC_DATA_SUFFIX_HEX=0x62635f...
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── check-attribution/     # API endpoint to verify 8021 attribution
│   │       └── route.ts
│   ├── layout.tsx                 # Root layout with providers
│   ├── page.tsx                   # Home page with wallet UI
│   └── globals.css
├── constants/
│   └── index.ts                   # USDC ABI, addresses, helper functions
├── lib/
│   ├── viem.ts                    # Viem client configuration
│   └── wagmi.ts                   # Wagmi configuration for Privy
├── providers/
│   └── index.tsx                  # Privy + Wagmi provider setup
└── types/
    └── ethereum.d.ts              # Type definitions

scripts/
├── example-read-balance.ts        # Example: Read USDC balance
└── example-send-usdc.ts           # Example: Send USDC transaction
```

## Key Components

### Privy Provider (`src/providers/index.tsx`)

Configures Privy with:
- **Embedded wallets** - Auto-creates wallets for users without one
- **ERC-8021 dataSuffix plugin** - Appends builder code to all transactions
- **Base chain** - Configured as the default and only supported chain

```typescript
const privyConfig: PrivyClientConfig = {
  embeddedWallets: {
    ethereum: {
      createOnLogin: 'users-without-wallets',
    },
  },
  plugins: [dataSuffix(DATA_SUFFIX_HEX)],
  defaultChain: base,
  supportedChains: [base],
};
```

### Transaction Methods (`src/app/page.tsx`)

**Method 1: `useSendCalls` (EIP-5792)**
- Uses wagmi's experimental hook for batched transactions
- Works with smart wallets (Coinbase Smart Wallet, etc.)
- May not work with all embedded wallets

**Method 2: `useSendTransaction` (Privy)**
- Uses Privy's native transaction hook
- Designed specifically for embedded wallets
- Recommended for Privy embedded wallet users

### Attribution Check API (`src/app/api/check-attribution/`)

Verifies if a transaction has valid ERC-8021 attribution:

```bash
# GET request
curl "http://localhost:3000/api/check-attribution?hash=0x..."

# POST request
curl -X POST http://localhost:3000/api/check-attribution \
  -H "Content-Type: application/json" \
  -d '{"hash": "0x..."}'
```

## ERC-8021 Attribution

ERC-8021 defines a standard for appending builder codes to transaction calldata. This enables:
- On-chain attribution for builders
- Tracking of transactions by builder
- Potential rewards and recognition

### How It Works

1. **Get a Builder Code** - Register at [base.org/builder-anniversary-nft](https://www.base.org/builder-anniversary-nft)
2. **Encode the Code** - Convert to hex using `ox/erc8021` Attribution module
3. **Configure Privy** - Set `NEXT_PUBLIC_DATA_SUFFIX_HEX` in your environment
4. **Send Transactions** - The suffix is automatically appended via the `dataSuffix` plugin

### Verifying Attribution

After sending a transaction, use the "Check 8021 Attribution" button or the API endpoint to verify the builder code was properly attached.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_PRIVY_APP_ID` | Yes | Your Privy App ID |
| `NEXT_PUBLIC_DATA_SUFFIX_HEX` | Yes | Hex-encoded ERC-8021 builder code |
| `NEXT_PUBLIC_DATA_SUFFIX` | No | Human-readable builder code (display) |
| `NEXT_PUBLIC_RPC_URL` | No | Custom RPC URL (defaults to Base public RPC) |
| `NEXT_PUBLIC_PRIVY_CLIENT_ID` | No | Privy Client ID for app clients |
| `ATTRIBUTION_VERIFY_URL` | No | Custom attribution verification API URL |

## Running Scripts

### Read USDC Balance

```bash
npx tsx scripts/example-read-balance.ts
```

### Send USDC (requires private key)

```bash
PRIVATE_KEY=0x... npx tsx scripts/example-send-usdc.ts
```

## Tech Stack

- **Next.js 16** - React framework
- **Privy** - Wallet authentication and embedded wallets
- **wagmi** - React hooks for Ethereum
- **viem** - TypeScript Ethereum library
- **ox** - ERC-8021 Attribution encoding
- **Tailwind CSS** - Styling

## Resources

- [Privy Documentation](https://docs.privy.io)
- [ERC-8021 Specification](https://eips.ethereum.org/EIPS/eip-8021)
- [Base Documentation](https://docs.base.org)
- [wagmi Documentation](https://wagmi.sh)
- [viem Documentation](https://viem.sh)

## License

MIT
