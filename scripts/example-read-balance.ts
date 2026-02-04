// =============================================================================
// Example Script: Read USDC Balance
// =============================================================================
//
// Run with: npx tsx scripts/example-read-balance.ts
//

import { publicClient } from "../src/lib/viem";
import { USDC_ADDRESS, USDC_ABI, formatUSDC } from "../src/constants";

async function main() {
  // Example address to check (Coinbase)
  const addressToCheck = "0x5993B8F560E17E438310c76BCac1Af3E6DA2A58A";

  console.log("=".repeat(60));
  console.log("USDC Balance Check on Base");
  console.log("=".repeat(60));

  try {
    // Get USDC balance
    const balance = await publicClient.readContract({
      address: USDC_ADDRESS,
      abi: USDC_ABI,
      functionName: "balanceOf",
      args: [addressToCheck as `0x${string}`],
    });

    console.log(`\nAddress: ${addressToCheck}`);
    console.log(`USDC Balance: ${formatUSDC(balance as bigint)} USDC`);
    console.log(`Raw Balance: ${balance} (6 decimals)`);

    // Get USDC contract info
    const [name, symbol, decimals] = await Promise.all([
      publicClient.readContract({
        address: USDC_ADDRESS,
        abi: USDC_ABI,
        functionName: "name",
      }),
      publicClient.readContract({
        address: USDC_ADDRESS,
        abi: USDC_ABI,
        functionName: "symbol",
      }),
      publicClient.readContract({
        address: USDC_ADDRESS,
        abi: USDC_ABI,
        functionName: "decimals",
      }),
    ]);

    console.log("\nContract Info:");
    console.log(`  Name: ${name}`);
    console.log(`  Symbol: ${symbol}`);
    console.log(`  Decimals: ${decimals}`);
  } catch (error) {
    console.error("Error reading balance:", error);
    process.exit(1);
  }

  console.log("\n" + "=".repeat(60));
}

main();
