// =============================================================================
// Viem Client Configuration
// =============================================================================

import {
  createPublicClient,
  createWalletClient,
  http,
  type Chain,
  type EIP1193Provider,
  custom,
} from "viem";
import { base } from "viem/chains";
import { RPC_URL, DATA_SUFFIX } from "@/constants";

// -----------------------------------------------------------------------------
// Public Client (for reading chain data)
// -----------------------------------------------------------------------------

export const publicClient = createPublicClient({
  chain: base,
  transport: http(RPC_URL),
});

// -----------------------------------------------------------------------------
// Wallet Client Factory (for signing transactions)
// -----------------------------------------------------------------------------

// For browser environments with injected wallet (MetaMask, etc.)
export function createBrowserWalletClient() {
  if (typeof window === "undefined" || !window.ethereum) {
    return null;
  }

  return createWalletClient({
    chain: base,
    transport: custom(window.ethereum as EIP1193Provider),
    // dataSuffix: DATA_SUFFIX
    //   ? {
    //       value: DATA_SUFFIX,
    //       required: false,
    //     }
    //   : undefined,
  });
}

// For server-side scripts with private key
export function createPrivateKeyWalletClient(privateKey: `0x${string}`) {
  const { privateKeyToAccount } = require("viem/accounts");
  const account = privateKeyToAccount(privateKey);

  return createWalletClient({
    account,
    chain: base,
    transport: http(RPC_URL),
    dataSuffix: DATA_SUFFIX
      ? {
          value: DATA_SUFFIX,
          required: false,
        }
      : undefined,
  });
}

// -----------------------------------------------------------------------------
// Custom Chain Configuration (if needed for custom RPC)
// -----------------------------------------------------------------------------

export function createCustomChain(rpcUrl: string): Chain {
  return {
    ...base,
    rpcUrls: {
      default: { http: [rpcUrl] },
      public: { http: [rpcUrl] },
    },
  };
}

// -----------------------------------------------------------------------------
// Type Exports
// -----------------------------------------------------------------------------

export type { Chain };
