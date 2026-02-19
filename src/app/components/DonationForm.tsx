// Donation Form Component
import React from 'react';
import { X, Heart, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { Campaign, WalletConnection, TransactionStatus } from '../types/stellar';
import { Badge } from './ui/badge';

interface DonationFormProps {
  campaign: Campaign;
  wallet: WalletConnection;
  onSubmit: (amount: number) => Promise<void>;
  onClose: () => void;
  transactionStatus: TransactionStatus;
}

export function DonationForm({ campaign, wallet, onSubmit, onClose, transactionStatus }: DonationFormProps) {
  const [amount, setAmount] = React.useState<string>('');
  const [error, setError] = React.useState<string>('');

  const suggestedAmounts = [5, 10, 25, 50, 100];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const numAmount = parseFloat(amount);

    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (numAmount > wallet.balance) {
      setError(`Insufficient balance. Available: ${wallet.balance.toFixed(2)} XLM`);
      return;
    }

    if (numAmount <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    try {
      await onSubmit(numAmount);
    } catch (err: any) {
      setError(err.message || 'Transaction failed');
    }
  };

  const isProcessing = transactionStatus === TransactionStatus.PENDING;
  const progress = (campaign.currentAmount / campaign.goalAmount) * 100;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg overflow-hidden border border-border shadow-2xl rounded">
        <div className="bg-card border-b border-border p-6 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground tracking-tight">Execute Contribution</h2>
            <p className="text-xs text-muted-foreground mt-1 font-medium">{campaign.title}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={isProcessing}
            className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-8 space-y-8">
          {/* Campaign Overview */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-muted/30 border border-border rounded">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Target Achievement</p>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-foreground">{progress.toFixed(1)}%</span>
                <span className="text-[10px] font-bold text-primary">Reached</span>
              </div>
            </div>
            <div className="p-4 bg-muted/30 border border-border rounded">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Available Liquidity</p>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-foreground">{wallet.balance.toFixed(2)}</span>
                <span className="text-[10px] font-bold text-primary">XLM</span>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="amount" className="text-xs font-black text-foreground uppercase tracking-widest">
                Contribution Amount (XLM)
              </Label>
              <div className="relative">
                <Input
                  id="amount"
                  type="number"
                  step="0.0000001"
                  min="0.0000001"
                  max={wallet.balance}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  disabled={isProcessing}
                  className="text-2xl font-bold h-14 pl-4 border-border bg-background focus:ring-1 focus:ring-primary/20"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                  XLM
                </div>
              </div>
            </div>

            {/* Presets */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Quick Allocation</p>
                {amount && <button type="button" onClick={() => setAmount('')} className="text-[10px] font-bold text-primary hover:underline">Clear</button>}
              </div>
              <div className="grid grid-cols-5 gap-2">
                {suggestedAmounts.map((suggested) => (
                  <Button
                    key={suggested}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setAmount(suggested.toString())}
                    disabled={isProcessing || suggested > wallet.balance}
                    className={`text-xs font-bold border-border hover:border-primary/50 hover:bg-primary/5 h-9 ${amount === suggested.toString() ? 'border-primary bg-primary/5 text-primary' : ''
                      }`}
                  >
                    {suggested}
                  </Button>
                ))}
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="p-3 bg-destructive/5 border border-destructive/20 rounded flex items-center gap-3">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                <p className="text-xs font-bold text-destructive">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-4">
              <Button
                type="submit"
                className="w-full h-12 text-xs font-black uppercase tracking-widest bg-primary hover:bg-primary/90 shadow-lg shadow-primary/10 rounded"
                disabled={isProcessing || !amount}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Authorizing...
                  </>
                ) : (
                  <>
                    <Heart className="w-4 h-4 mr-2" />
                    Conclude Donation {amount ? `${amount} XLM` : ''}
                  </>
                )}
              </Button>
            </div>
          </form>

          {/* Compliance Info */}
          <div className="text-[10px] text-muted-foreground text-center font-medium opacity-80 border-t border-border pt-6">
            Transactions are immutable and verified on the Stellar Public Ledger.
            By proceeding, you verify the destination address and initiative validity.
          </div>
        </div>
      </Card>
    </div>
  );
}
