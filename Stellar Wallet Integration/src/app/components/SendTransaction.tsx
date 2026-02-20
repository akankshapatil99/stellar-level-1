import { useState } from "react";
import { Send, CheckCircle, XCircle, ExternalLink } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

interface SendTransactionProps {
  onSend: (destination: string, amount: string) => Promise<string>;
  isConnected: boolean;
}

interface TransactionStatus {
  type: "success" | "error";
  message: string;
  hash?: string;
}

export function SendTransaction({ onSend, isConnected }: SendTransactionProps) {
  const [destination, setDestination] = useState("");
  const [amount, setAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<TransactionStatus | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!destination || !amount) {
      setStatus({
        type: "error",
        message: "Please fill in all fields",
      });
      return;
    }

    if (parseFloat(amount) <= 0) {
      setStatus({
        type: "error",
        message: "Amount must be greater than 0",
      });
      return;
    }

    setIsLoading(true);
    setStatus(null);

    try {
      const hash = await onSend(destination, amount);
      setStatus({
        type: "success",
        message: "Transaction submitted successfully!",
        hash,
      });
      // Clear form on success
      setDestination("");
      setAmount("");
    } catch (error: any) {
      setStatus({
        type: "error",
        message: error?.message || "Failed to send transaction",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-gray-100">
          <Send className="h-5 w-5 text-pink-400" />
          Send XLM
        </CardTitle>
        <CardDescription className="text-gray-400">
          Send XLM to another address on Stellar Testnet
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="destination" className="text-gray-300">Destination Address</Label>
            <Input
              id="destination"
              placeholder="GXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              disabled={!isConnected || isLoading}
              className="font-mono text-sm bg-slate-950/50 border-slate-700 text-gray-300 placeholder:text-gray-600"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount" className="text-gray-300">Amount (XLM)</Label>
            <Input
              id="amount"
              type="number"
              step="0.0000001"
              placeholder="10.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={!isConnected || isLoading}
              className="bg-slate-950/50 border-slate-700 text-gray-300 placeholder:text-gray-600"
            />
          </div>

          <Button
            type="submit"
            disabled={!isConnected || isLoading}
            className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white border-0"
            size="lg"
          >
            {isLoading ? (
              "Sending..."
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Send Transaction
              </>
            )}
          </Button>

          {!isConnected && (
            <p className="text-sm text-gray-500 text-center">
              Connect your wallet to send transactions
            </p>
          )}
        </form>

        {status && (
          <Alert
            className={`mt-4 backdrop-blur-sm ${
              status.type === "success"
                ? "bg-green-950/50 border-green-900"
                : "bg-red-950/50 border-red-900"
            }`}
          >
            {status.type === "success" ? (
              <CheckCircle className="h-4 w-4 text-green-400" />
            ) : (
              <XCircle className="h-4 w-4 text-red-400" />
            )}
            <AlertTitle
              className={status.type === "success" ? "text-green-300" : "text-red-300"}
            >
              {status.type === "success" ? "Success" : "Error"}
            </AlertTitle>
            <AlertDescription
              className={status.type === "success" ? "text-green-400" : "text-red-400"}
            >
              {status.message}
              {status.hash && (
                <div className="mt-2">
                  <p className="font-mono text-xs break-all mb-2 text-gray-400">
                    Hash: {status.hash}
                  </p>
                  <a
                    href={`https://stellar.expert/explorer/testnet/tx/${status.hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 underline"
                  >
                    View on Stellar Expert
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}