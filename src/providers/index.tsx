"use client";

// =============================================================================
// App Providers with Privy + Wagmi
// Based on: https://docs.privy.io/wallets/connectors/ethereum/integrations/wagmi
// =============================================================================

import { PrivyProvider } from "@privy-io/react-auth";
import { WagmiProvider } from "@privy-io/wagmi"; // IMPORTANT: Import from @privy-io/wagmi, NOT wagmi
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { wagmiConfig } from "@/lib/wagmi";
import { base } from "wagmi/chains";
import { useState, useEffect, type ReactNode } from "react";
import type { PrivyClientConfig } from "@privy-io/react-auth";
import { dataSuffix } from "@privy-io/react-auth";

// -----------------------------------------------------------------------------
// Privy Configuration
// Based on: https://docs.privy.io/wallets/connectors/ethereum/integrations/wagmi
// -----------------------------------------------------------------------------

// ERC-8021 Data Suffix for builder attribution
// Set NEXT_PUBLIC_DATA_SUFFIX_HEX in .env.local with your builder code
// Generate your builder code at https://www.base.org/builder-anniversary-nft
const DATA_SUFFIX_HEX = process.env.NEXT_PUBLIC_DATA_SUFFIX_HEX;

// Build plugins array - only include dataSuffix if configured
const privyPlugins = DATA_SUFFIX_HEX ? [dataSuffix(DATA_SUFFIX_HEX)] : [];


const privyConfig: PrivyClientConfig = {
  appearance: {
    theme: "dark",
    accentColor: "#0052FF", // Base blue
    showWalletLoginFirst: true,
  },
  // Automatically create embedded wallets for users on login
  // https://docs.privy.io/basics/react-native/advanced/automatic-wallet-creation
  embeddedWallets: {
    ethereum: {
      createOnLogin: 'users-without-wallets',
    },
  },
  plugins: privyPlugins,
  defaultChain: base,
  supportedChains: [base],
};

// -----------------------------------------------------------------------------
// Props
// -----------------------------------------------------------------------------

interface ProvidersProps {
  children: ReactNode;
}

// -----------------------------------------------------------------------------
// Providers Component
// -----------------------------------------------------------------------------

export function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
          },
        },
      })
  );

  // Track if we're mounted on the client
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID;

  // Show loading state during SSR/hydration
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  // During build time or if appId is not configured, show a message
  if (!appId || appId === "your-privy-app-id-here") {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-8">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-bold text-red-400">Privy Configuration Required</h1>
          <p className="text-gray-400">
            Please set <code className="bg-gray-800 px-2 py-1 rounded">NEXT_PUBLIC_PRIVY_APP_ID</code> in your{" "}
            <code className="bg-gray-800 px-2 py-1 rounded">.env.local</code> file.
          </p>
          <p className="text-gray-500 text-sm">
            Get your Privy App ID from{" "}
            <a
              href="https://dashboard.privy.io"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:underline"
            >
              dashboard.privy.io
            </a>
          </p>
        </div>
      </div>
    );
  }

  // Provider nesting order per Privy docs:
  // PrivyProvider > QueryClientProvider > WagmiProvider
  return (
    <PrivyProvider appId={appId} config={privyConfig}>
      <QueryClientProvider client={queryClient}>
        <WagmiProvider config={wagmiConfig}>{children}</WagmiProvider>
      </QueryClientProvider>
    </PrivyProvider>
  );
}
