import { useState, useEffect } from "react";
import { WalletConnection } from "./components/WalletConnection";
import { BalanceDisplay } from "./components/BalanceDisplay";
import { SendTransaction } from "./components/SendTransaction";
import { Alert, AlertDescription, AlertTitle } from "./components/ui/alert";
import { AlertCircle } from "lucide-react";
import {
  getFreighterPublicKey,
  fetchBalance,
  sendXLM,
} from "./utils/stellar";
import { toast } from "sonner";
import { Toaster } from "./components/ui/sonner";

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [isLoadingConnection, setIsLoadingConnection] = useState(false);
  const [isLoadingBalance, setIsLoadingBalance] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check for Freighter wallet on mount
  useEffect(() => {
    checkFreighterAvailability();
  }, []);

  const checkFreighterAvailability = () => {
    // Freighter doesn't expose window.freighter anymore, so we'll skip this check
    // The actual check happens when trying to connect
  };

  const handleConnect = async () => {
    setIsLoadingConnection(true);
    setError(null);

    try {
      const key = await getFreighterPublicKey();
      setPublicKey(key);
      setIsConnected(true);
      toast.success("Wallet connected successfully!");

      // Auto-fetch balance after connection
      await loadBalance(key);
    } catch (error: any) {
      setError(error?.message || "Failed to connect to Freighter wallet");
      toast.error("Failed to connect wallet");
    } finally {
      setIsLoadingConnection(false);
    }
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setPublicKey(null);
    setBalance(null);
    setError(null);
    toast.info("Wallet disconnected");
  };

  const loadBalance = async (key?: string) => {
    const keyToUse = key || publicKey;
    if (!keyToUse) return;

    setIsLoadingBalance(true);
    setError(null);

    try {
      const bal = await fetchBalance(keyToUse);
      setBalance(bal);
    } catch (error: any) {
      setError(error?.message || "Failed to fetch balance");
      toast.error("Failed to fetch balance");
    } finally {
      setIsLoadingBalance(false);
    }
  };

  const handleSendTransaction = async (
    destination: string,
    amount: string
  ): Promise<string> => {
    if (!publicKey) {
      throw new Error("No wallet connected");
    }

    const hash = await sendXLM(publicKey, destination, amount);

    // Refresh balance after successful transaction
    await loadBalance();

    toast.success("Transaction sent successfully!");
    return hash;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900">
      <Toaster />

      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="relative container max-w-6xl mx-auto p-4 md:p-8">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 mb-6 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 shadow-lg shadow-purple-500/50">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <h1 className="text-5xl md:text-6xl mb-4 bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
            Stellar Wallet
          </h1>
          <p className="text-gray-400 text-lg">
            Secure XLM transactions on Stellar Testnet
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert className="mb-6 bg-red-950/50 border-red-900 backdrop-blur-sm">
            <AlertCircle className="h-4 w-4 text-red-400" />
            <AlertTitle className="text-red-300">Error</AlertTitle>
            <AlertDescription className="text-red-400">{error}</AlertDescription>
          </Alert>
        )}

        {/* Main Content Grid */}
        <div className="max-w-2xl mx-auto space-y-6">
          <WalletConnection
            isConnected={isConnected}
            publicKey={publicKey}
            onConnect={handleConnect}
            onDisconnect={handleDisconnect}
            isLoading={isLoadingConnection}
          />

          {isConnected && (
            <SendTransaction
              onSend={handleSendTransaction}
              isConnected={isConnected}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;