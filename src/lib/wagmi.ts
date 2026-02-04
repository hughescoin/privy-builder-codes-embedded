// =============================================================================
// Wagmi Configuration with Privy
// =============================================================================

import { http } from "wagmi";
import { base } from "wagmi/chains";
import { createConfig } from "@privy-io/wagmi"; // IMPORTANT: Import from @privy-io/wagmi, NOT wagmi
import { RPC_URL } from "@/constants";
import { DATA_SUFFIX } from "@/constants";


// -----------------------------------------------------------------------------
// Privy Wagmi Config
// -----------------------------------------------------------------------------

// createConfig from @privy-io/wagmi ensures proper integration with Privy
export const wagmiConfig = createConfig({
  chains: [base],
  transports: {
    [base.id]: http(RPC_URL),
  },
  // dataSuffix: DATA_SUFFIX
  //   ? {
  //       value: DATA_SUFFIX,
  //       required: false,
  //     }
  //   : undefined,
});

// -----------------------------------------------------------------------------
// Type Exports
// -----------------------------------------------------------------------------

declare module "wagmi" {
  interface Register {
    config: typeof wagmiConfig;
  }
}
