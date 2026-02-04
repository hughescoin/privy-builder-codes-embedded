"use client";

// =============================================================================
// Wallet Integration Testing - Home Page
// =============================================================================

import { useState } from "react";
import {
  useAccount,
  useBalance,
  useReadContract,
  useSendCalls,
  useCallsStatus,
} from "wagmi";
import { usePrivy, useWallets, useSendTransaction } from "@privy-io/react-auth";
import { formatUnits, encodeFunctionData } from "viem";
import {
  USDC_ADDRESS,
  USDC_ABI,
  USDC_DECIMALS,
  DESTINATION_ADDRESS,
  DATA_SUFFIX,
  parseUSDC,
} from "@/constants";

export default function Home() {
  const { address, isConnected, chain } = useAccount();
  const { ready, authenticated, login, logout, user } = usePrivy();
  const { wallets } = useWallets();

  // Transaction state (for useSendCalls)
  const [txId, setTxId] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Embedded wallet transaction state (for useSendTransaction)
  const [embeddedTxHash, setEmbeddedTxHash] = useState<string | null>(null);
  const [embeddedError, setEmbeddedError] = useState<string | null>(null);
  const [embeddedIsSending, setEmbeddedIsSending] = useState(false);

  // Fetch ETH balance
  const { data: ethBalance } = useBalance({
    address,
  });

  // Fetch USDC balance using readContract
  const { data: usdcBalanceRaw, refetch: refetchUsdcBalance } = useReadContract({
    address: USDC_ADDRESS,
    abi: USDC_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });

  const usdcBalance = usdcBalanceRaw as bigint | undefined;

  // useSendCalls hook for EIP-5792 batched calls
  const {
    sendCalls,
    data: sendCallsId,
    isPending: isSending,
  } = useSendCalls();

  // useSendTransaction hook for Privy embedded wallets
  const { sendTransaction } = useSendTransaction();

  // Track call status
  const { data: callsStatus } = useCallsStatus({
    id: txId as string,
    query: {
      enabled: !!txId,
      refetchInterval: (data) => {
        if (data.state.data?.status === "success") {
          return false;
        }
        return 1000;
      },
    },
  });

  // Update txHash when status is confirmed
  if (callsStatus?.status === "success" && callsStatus.receipts?.[0]?.transactionHash && !txHash) {
    setTxHash(callsStatus.receipts[0].transactionHash);
    refetchUsdcBalance();
  }

  // Update txId when sendCalls returns data
  if (sendCallsId?.id && sendCallsId.id !== txId) {
    setTxId(sendCallsId.id);
  }

  // Send USDC to self with dataSuffix
  const handleSendUSDC = async () => {
    if (!address) return;

    setError(null);
    setTxId(null);
    setTxHash(null);

    try {
      // Encode the USDC transfer function call
      const transferData = encodeFunctionData({
        abi: USDC_ABI,
        functionName: "transfer",
        args: [address, parseUSDC("0.01")], // Send to self
      });

      // Send using EIP-5792 sendCalls with dataSuffix capability
      sendCalls({
        calls: [
          {
            to: USDC_ADDRESS,
            data: transferData,
          },
        ],
        // capabilities: {
        //   dataSuffix: {
        //     value: DATA_SUFFIX,
        //     optional: true,
        //   },
        // },
      });
    } catch (err) {
      console.error("Transaction failed:", err);
      setError(err instanceof Error ? err.message : "Transaction failed");
    }
  };

  // Send USDC using Privy's embedded wallet (useSendTransaction)
  const handleSendUSDCEmbedded = async () => {
    if (!address) return;

    const embeddedWallet = wallets.find((w) => w.walletClientType === "privy");
    if (!embeddedWallet) {
      setEmbeddedError("No embedded wallet found. Please ensure you're using a Privy embedded wallet.");
      return;
    }

    setEmbeddedError(null);
    setEmbeddedTxHash(null);
    setEmbeddedIsSending(true);

    try {
      // Encode the USDC transfer function call
      const transferData = encodeFunctionData({
        abi: USDC_ABI,
        functionName: "transfer",
        args: [address, parseUSDC("0.01")], // Send to self
      });

      // Send using Privy's useSendTransaction hook
      const result = await sendTransaction(
        {
          to: USDC_ADDRESS,
          data: transferData,
        },
        {
          address: embeddedWallet.address,
        }
      );

      setEmbeddedTxHash(result.hash);
      refetchUsdcBalance();
    } catch (err) {
      console.error("Embedded wallet transaction failed:", err);
      setEmbeddedError(err instanceof Error ? err.message : "Transaction failed");
    } finally {
      setEmbeddedIsSending(false);
    }
  };

  // Check attribution for the embedded wallet transaction
  const handleCheckAttributionEmbedded = async () => {
    if (!embeddedTxHash) return;

    try {
      const response = await fetch(
        `/api/check-attribution?hash=${embeddedTxHash}&isUserOperation=false`
      );
      const data = await response.json();
      alert(JSON.stringify(data, null, 2));
    } catch (err) {
      console.error("Attribution check failed:", err);
    }
  };

  // Check attribution for the transaction
  const handleCheckAttribution = async () => {
    if (!txHash) return;

    try {
      const response = await fetch(
        `/api/check-attribution?hash=${txHash}&isUserOperation=false`
      );
      const data = await response.json();
      alert(JSON.stringify(data, null, 2));
    } catch (err) {
      console.error("Attribution check failed:", err);
    }
  };

  // Get connected wallet info from Privy
  const connectedWallet = wallets.find((w) => w.address === address);

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">
            Wallet Integration Testing
          </h1>
          <p className="text-gray-400">
            Testing wallet integrations and server-side requests on Base
          </p>
        </header>

        {/* Connection Status */}
        <section className="bg-gray-800 rounded-xl p-6 mb-8 border border-gray-700">
          <h2 className="text-xl font-semibold mb-4">Connection Status</h2>

          {authenticated && isConnected ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Status</span>
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  Connected
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400">Chain</span>
                <span>{chain?.name || "Unknown"}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400">Address</span>
                <code className="bg-gray-900 px-3 py-1 rounded text-sm">
                  {address?.slice(0, 6)}...{address?.slice(-4)}
                </code>
              </div>

              {connectedWallet && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Wallet Type</span>
                  <span className="capitalize">{connectedWallet.walletClientType}</span>
                </div>
              )}

              {user?.email && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Email</span>
                  <span>{user.email.address}</span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-gray-400">ETH Balance</span>
                <span>
                  {ethBalance
                    ? `${parseFloat(formatUnits(ethBalance.value, 18)).toFixed(6)} ETH`
                    : "Loading..."}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400">USDC Balance</span>
                <span>
                  {usdcBalance !== undefined
                    ? `${parseFloat(formatUnits(usdcBalance, USDC_DECIMALS)).toFixed(2)} USDC`
                    : "Loading..."}
                </span>
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={logout}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                >
                  Disconnect
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-gray-400 mb-4">
                Connect your wallet to start testing
              </p>

              <button
                onClick={login}
                disabled={!ready}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition-colors"
              >
                {!ready ? "Loading..." : "Connect Wallet"}
              </button>
            </div>
          )}
        </section>

        {/* Test Transaction Section */}
        {authenticated && isConnected && (
          <section className="bg-gray-800 rounded-xl p-6 mb-8 border border-gray-700">
            <h2 className="text-xl font-semibold mb-4">
              Test Transaction (sendCalls + dataSuffix)
            </h2>

            <div className="space-y-4">
              <p className="text-gray-400">
                Send 0.01 USDC to yourself with 8021 attribution suffix attached.
              </p>

              <div className="bg-gray-900 p-4 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Amount:</span>
                  <span>0.01 USDC</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">To:</span>
                  <span className="font-mono text-xs">
                    {address?.slice(0, 10)}...{address?.slice(-8)} (self)
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Data Suffix:</span>
                  <span className="font-mono text-xs text-green-400">
                    {DATA_SUFFIX ? "Enabled" : "Not set"}
                  </span>
                </div>
              </div>

              <button
                onClick={handleSendUSDC}
                disabled={isSending || !address}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition-colors"
              >
                {isSending ? "Sending..." : "Send 0.01 USDC to Self"}
              </button>

              {/* Transaction Status */}
              {txId && (
                <div className="bg-gray-900 p-4 rounded-lg space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Call ID:</span>
                    <span className="font-mono text-xs">{txId.slice(0, 20)}...</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Status:</span>
                    <span
                      className={
                        callsStatus?.status === "success"
                          ? "text-green-400"
                          : callsStatus?.status === "failure"
                          ? "text-red-400"
                          : "text-yellow-400"
                      }
                    >
                      {callsStatus?.status || "pending"}
                    </span>
                  </div>
                  {txHash && (
                    <>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Tx Hash:</span>
                        <a
                          href={`https://basescan.org/tx/${txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-xs text-blue-400 hover:underline"
                        >
                          {txHash.slice(0, 10)}...{txHash.slice(-8)}
                        </a>
                      </div>
                      <button
                        onClick={handleCheckAttribution}
                        className="w-full mt-2 bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
                      >
                        Check 8021 Attribution
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Error Display */}
              {error && (
                <div className="bg-red-900/50 border border-red-700 p-4 rounded-lg">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Divider */}
              <div className="border-t border-gray-700 my-6"></div>

              {/* Embedded Wallet Section */}
              <h3 className="text-lg font-semibold text-purple-400">
                Embedded Wallet (useSendTransaction)
              </h3>
              <p className="text-gray-400 text-sm">
                Uses Privy&apos;s native <code className="bg-gray-900 px-1 rounded">useSendTransaction</code> hook designed for embedded wallets.
              </p>

              <button
                onClick={handleSendUSDCEmbedded}
                disabled={embeddedIsSending || !address}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition-colors"
              >
                {embeddedIsSending ? "Sending..." : "Send 0.01 USDC (Embedded Wallet)"}
              </button>

              {/* Embedded Wallet Transaction Status */}
              {embeddedTxHash && (
                <div className="bg-gray-900 p-4 rounded-lg space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Status:</span>
                    <span className="text-green-400">Success</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Tx Hash:</span>
                    <a
                      href={`https://basescan.org/tx/${embeddedTxHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs text-blue-400 hover:underline"
                    >
                      {embeddedTxHash.slice(0, 10)}...{embeddedTxHash.slice(-8)}
                    </a>
                  </div>
                  <button
                    onClick={handleCheckAttributionEmbedded}
                    className="w-full mt-2 bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
                  >
                    Check 8021 Attribution
                  </button>
                </div>
              )}

              {/* Embedded Wallet Error Display */}
              {embeddedError && (
                <div className="bg-red-900/50 border border-red-700 p-4 rounded-lg">
                  <p className="text-red-400 text-sm">{embeddedError}</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Configuration Info */}
        <section className="bg-gray-800 rounded-xl p-6 mb-8 border border-gray-700">
          <h2 className="text-xl font-semibold mb-4">Configuration</h2>

          <div className="space-y-4">
            <div>
              <span className="text-gray-400 block mb-1">USDC Address</span>
              <code className="bg-gray-900 px-3 py-2 rounded text-sm block break-all">
                {USDC_ADDRESS}
              </code>
            </div>

            <div>
              <span className="text-gray-400 block mb-1">
                Destination Address
              </span>
              <code className="bg-gray-900 px-3 py-2 rounded text-sm block break-all">
                {DESTINATION_ADDRESS}
              </code>
            </div>

            <div>
              <span className="text-gray-400 block mb-1">Data Suffix (8021)</span>
              <code className="bg-gray-900 px-3 py-2 rounded text-sm block break-all text-green-400">
                {DATA_SUFFIX || "Not configured"}
              </code>
            </div>
          </div>
        </section>

        {/* API Endpoint Info */}
        <section className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h2 className="text-xl font-semibold mb-4">Attribution Check API</h2>

          <div className="space-y-4">
            <p className="text-gray-400">
              Use this endpoint to verify 8021 attribution on transactions:
            </p>

            <div>
              <span className="text-gray-400 block mb-1">Endpoint</span>
              <code className="bg-gray-900 px-3 py-2 rounded text-sm block">
                POST /api/check-attribution
              </code>
            </div>

            <div>
              <span className="text-gray-400 block mb-1">Request Body</span>
              <pre className="bg-gray-900 px-3 py-2 rounded text-sm overflow-x-auto">
                {JSON.stringify({ transactionHash: "0x..." }, null, 2)}
              </pre>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
