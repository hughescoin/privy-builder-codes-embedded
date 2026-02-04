// =============================================================================
// Shared Constants for Wallet Integration Testing
// =============================================================================

import { type Address } from "viem";

// -----------------------------------------------------------------------------
// Chain Configuration
// -----------------------------------------------------------------------------

export const CHAIN_ID = 8453; // Base Mainnet

// RPC URL for Base chain - can be overridden via environment variable
export const RPC_URL =
  process.env.NEXT_PUBLIC_RPC_URL || "https://mainnet.base.org";

// Data suffix for 8021 attribution - appended to transaction calldata
// Uses ox/erc8021 Attribution module for proper encoding
import { Attribution } from "ox/erc8021";

// Builder code from env (NEXT_PUBLIC_ for client, DATA_SUFFIX for server/scripts)
const BUILDER_CODE =
  process.env.NEXT_PUBLIC_DATA_SUFFIX || process.env.DATA_SUFFIX;

// Generate the data suffix using ERC-8021 standard encoding
export const DATA_SUFFIX = BUILDER_CODE
  ? Attribution.toDataSuffix({ codes: [BUILDER_CODE] })
  : undefined;

// -----------------------------------------------------------------------------
// Contract Addresses
// -----------------------------------------------------------------------------

// USDC on Base Mainnet
export const USDC_ADDRESS: Address =
  "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

// Default destination address for testing transactions
// Override with NEXT_PUBLIC_DESTINATION_ADDRESS env var
export const DESTINATION_ADDRESS: Address =
  (process.env.NEXT_PUBLIC_DESTINATION_ADDRESS as Address) ? (process.env.NEXT_PUBLIC_DESTINATION_ADDRESS as Address) : "0x8522cf82FEa50e23d1505489492f6c881a3051E3";

// -----------------------------------------------------------------------------
// USDC ABI (ERC-20 subset for common operations)
// -----------------------------------------------------------------------------

export const USDC_ABI = [
  // Read functions
  {
    inputs: [{ name: "account", type: "address" }],
    name: "balanceOf",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "decimals",
    outputs: [{ name: "", type: "uint8" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "name",
    outputs: [{ name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "symbol",
    outputs: [{ name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalSupply",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    name: "allowance",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  // Write functions
  {
    inputs: [
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "transfer",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "from", type: "address" },
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "transferFrom",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  // Events
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "from", type: "address" },
      { indexed: true, name: "to", type: "address" },
      { indexed: false, name: "value", type: "uint256" },
    ],
    name: "Transfer",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "owner", type: "address" },
      { indexed: true, name: "spender", type: "address" },
      { indexed: false, name: "value", type: "uint256" },
    ],
    name: "Approval",
    type: "event",
  },
] as const;

// -----------------------------------------------------------------------------
// USDC Decimals (for convenience)
// -----------------------------------------------------------------------------

export const USDC_DECIMALS = 6;

// Helper to convert human-readable amount to USDC units
export function parseUSDC(amount: string | number): bigint {
  return BigInt(Math.floor(Number(amount) * 10 ** USDC_DECIMALS));
}

// Helper to convert USDC units to human-readable amount
export function formatUSDC(amount: bigint): string {
  return (Number(amount) / 10 ** USDC_DECIMALS).toFixed(USDC_DECIMALS);
}
