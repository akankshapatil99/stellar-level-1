import { CoinsIcon, RefreshCw } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

interface BalanceDisplayProps {
  balance: string | null;
  isLoading: boolean;
  onRefresh: () => void;
}

export function BalanceDisplay({
  balance,
  isLoading,
  onRefresh,
}: BalanceDisplayProps) {
  return (
    <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-gray-100">
          <CoinsIcon className="h-5 w-5 text-blue-400" />
          XLM Balance
        </CardTitle>
        <CardDescription className="text-gray-400">
          Your current XLM balance on Stellar Testnet
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="p-8 bg-gradient-to-br from-blue-950/50 to-purple-950/50 border border-blue-900 rounded-xl text-center backdrop-blur-sm">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <RefreshCw className="h-5 w-5 animate-spin text-blue-400" />
                <p className="text-blue-300">Loading balance...</p>
              </div>
            ) : balance !== null ? (
              <>
                <p className="text-5xl mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  {parseFloat(balance).toLocaleString()}
                </p>
                <p className="text-blue-400 tracking-wider">XLM</p>
              </>
            ) : (
              <p className="text-gray-500">Connect wallet to view balance</p>
            )}
          </div>
          {balance !== null && (
            <Button
              onClick={onRefresh}
              disabled={isLoading}
              variant="outline"
              className="w-full border-slate-700 text-gray-300 hover:bg-slate-800 hover:text-white"
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh Balance
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}