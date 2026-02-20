// Transaction History Component
import React from 'react';
import { Card } from './ui/card';
import { Clock, CheckCircle, XCircle, ExternalLink } from 'lucide-react';
import { Transaction, TransactionStatus } from '../types/stellar';
import { Button } from './ui/button';

interface TransactionHistoryProps {
  transactions: Transaction[];
}

export function TransactionHistory({ transactions }: TransactionHistoryProps) {
  if (transactions.length === 0) {
    return (
      <div className="py-16 text-center border border-border rounded bg-card">
        <Clock className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
        <p className="text-sm font-medium text-foreground">No transactions yet</p>
        <p className="text-xs text-muted-foreground mt-1">
          Your donation history will appear here
        </p>
      </div>
    );
  }

  const getStatusLabel = (status: TransactionStatus) => {
    const map: Record<TransactionStatus, string> = {
      [TransactionStatus.PENDING]: 'Pending',
      [TransactionStatus.SUCCESS]: 'Confirmed',
      [TransactionStatus.FAILED]: 'Failed',
      [TransactionStatus.IDLE]: 'Idle',
    };
    return map[status];
  };

  const getStatusIcon = (status: TransactionStatus) => {
    switch (status) {
      case TransactionStatus.PENDING:
        return <Clock className="w-3.5 h-3.5 text-muted-foreground animate-pulse" />;
      case TransactionStatus.SUCCESS:
        return <CheckCircle className="w-3.5 h-3.5 text-foreground" />;
      case TransactionStatus.FAILED:
        return <XCircle className="w-3.5 h-3.5 text-muted-foreground" />;
      default:
        return <Clock className="w-3.5 h-3.5 text-muted-foreground" />;
    }
  };

  return (
    <Card className="overflow-hidden border border-border bg-card">
      <div className="px-5 py-4 border-b border-border">
        <h3 className="text-sm font-semibold text-foreground">Transaction History</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Recent activity</p>
      </div>

      <div className="divide-y divide-border">
        {transactions.map((tx) => (
          <div key={tx.id} className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-muted/40 transition-colors">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="flex-shrink-0">{getStatusIcon(tx.status)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-foreground">{tx.amount} XLM</span>
                  <span className="text-xs text-muted-foreground border border-border rounded px-1.5 py-0.5">
                    {getStatusLabel(tx.status)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                  {tx.donor.substring(0, 8)}...{tx.donor.substring(tx.donor.length - 6)}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {new Date(tx.timestamp).toLocaleString()}
                </p>
                {tx.hash && (
                  <code className="text-xs text-muted-foreground font-mono mt-1 block">
                    {tx.hash.substring(0, 20)}...
                  </code>
                )}
              </div>
            </div>

            {tx.hash && tx.status === TransactionStatus.SUCCESS && (
              <Button
                size="sm"
                variant="ghost"
                className="flex-shrink-0 h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                onClick={() => window.open(`https://stellar.expert/explorer/testnet/tx/${tx.hash}`, '_blank')}
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
