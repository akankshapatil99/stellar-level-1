import { Wallet, LogOut } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

interface WalletConnectionProps {
  isConnected: boolean;
  publicKey: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
  isLoading: boolean;
}

export function WalletConnection({
  isConnected,
  publicKey,
  onConnect,
  onDisconnect,
  isLoading,
}: WalletConnectionProps) {
  const truncateKey = (key: string) => {
    return `${key.slice(0, 4)}...${key.slice(-4)}`;
  };

  return (
    <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-gray-100">
          <Wallet className="h-5 w-5 text-purple-400" />
          Wallet Connection
        </CardTitle>
        <CardDescription className="text-gray-400">
          {isConnected
            ? "Your Freighter wallet is connected"
            : "Connect your Freighter wallet to get started"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!isConnected ? (
          <Button
            onClick={onConnect}
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white border-0"
            size="lg"
          >
            {isLoading ? (
              "Connecting..."
            ) : (
              <>
                <Wallet className="mr-2 h-4 w-4" />
                Connect Freighter Wallet
              </>
            )}
          </Button>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-green-950/50 border border-green-900 rounded-lg backdrop-blur-sm">
              <p className="text-sm text-green-400 mb-2">Connected Address</p>
              <p className="font-mono text-xs text-gray-400 break-all">{publicKey}</p>
              <div className="mt-3 pt-3 border-t border-green-900">
                <p className="font-mono text-lg text-green-300">{publicKey && truncateKey(publicKey)}</p>
              </div>
            </div>
            <Button
              onClick={onDisconnect}
              variant="outline"
              className="w-full border-slate-700 text-gray-300 hover:bg-slate-800 hover:text-white"
              size="lg"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Disconnect Wallet
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}