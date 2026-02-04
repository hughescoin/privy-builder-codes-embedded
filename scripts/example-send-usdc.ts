// =============================================================================
// Example Script: Send USDC Transaction
// =============================================================================
//
// Run with: PRIVATE_KEY=0x... npx tsx scripts/example-send-usdc.ts
//
// WARNING: This will send real USDC! Use with caution.
//

import { createWalletClient, http, encodeFunctionData } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { base } from "viem/chains";
import { publicClient } from "../src/lib/viem";
import {
  RPC_URL,
  DATA_SUFFIX,
  USDC_ADDRESS,
  USDC_ABI,
  DESTINATION_ADDRESS,
  parseUSDC,
  formatUSDC,
} from "../src/constants";

async function main() {
  const privateKey = process.env.PRIVATE_KEY as `0x${string}`;

  if (!privateKey) {
    console.error("Error: PRIVATE_KEY environment variable is required");
    console.error(
      "Usage: PRIVATE_KEY=0x... npx tsx scripts/example-send-usdc.ts"
    );
    process.exit(1);
  }

  if (DESTINATION_ADDRESS === "0x0000000000000000000000000000000000000000") {
    console.error("Error: Set NEXT_PUBLIC_DESTINATION_ADDRESS in .env");
    process.exit(1);
  }

  console.log("=".repeat(60));
  console.log("Send USDC Transaction on Base");
  console.log("=".repeat(60));

  try {
    // Create account from private key
    const account = privateKeyToAccount(privateKey);

    // Create wallet client with account for local signing
    // Includes dataSuffix for 8021 attribution
    const walletClient = createWalletClient({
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

    console.log(`\nSender: ${account.address}`);
    console.log(`Recipient: ${DESTINATION_ADDRESS}`);

    // Check sender's USDC balance
    const balance = (await publicClient.readContract({
      address: USDC_ADDRESS,
      abi: USDC_ABI,
      functionName: "balanceOf",
      args: [account.address],
    })) as bigint;

    console.log(`Current USDC Balance: ${formatUSDC(balance)} USDC`);

    // Amount to send (0.01 USDC for testing)
    const amountToSend = parseUSDC("0.01");
    console.log(`Amount to send: ${formatUSDC(amountToSend)} USDC`);

    if (balance < amountToSend) {
      console.error("Insufficient USDC balance!");
      process.exit(1);
    }

    // Encode the transfer function call
    const data = encodeFunctionData({
      abi: USDC_ABI,
      functionName: "transfer",
      args: [DESTINATION_ADDRESS, amountToSend],
    });

    // Simulate the transaction first
    console.log("\nSimulating transaction...");
    await publicClient.simulateContract({
      address: USDC_ADDRESS,
      abi: USDC_ABI,
      functionName: "transfer",
      args: [DESTINATION_ADDRESS, amountToSend],
      account: account.address,
    });
    console.log("Simulation successful!");

    // Send the transaction (signs locally, sends via eth_sendRawTransaction)
    console.log("Sending transaction...");
    const hash = await walletClient.sendTransaction({
      to: USDC_ADDRESS,
      data,
    });

    console.log(`\nTransaction submitted!`);
    console.log(`Transaction Hash: ${hash}`);
    console.log(`View on BaseScan: https://basescan.org/tx/${hash}`);

    // Wait for confirmation
    console.log("\nWaiting for confirmation...");
    const receipt = await publicClient.waitForTransactionReceipt({ hash });

    console.log(`\nTransaction confirmed!`);
    console.log(`Block Number: ${receipt.blockNumber}`);
    console.log(`Gas Used: ${receipt.gasUsed}`);
    console.log(
      `Status: ${receipt.status === "success" ? "Success" : "Failed"}`
    );
  } catch (error) {
    console.error("Error sending transaction:", error);
    process.exit(1);
  }

  console.log("\n" + "=".repeat(60));
}

main();
