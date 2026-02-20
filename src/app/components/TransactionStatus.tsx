// Transaction Status Component
import React from 'react';
import { CheckCircle, XCircle, Clock, ExternalLink, Copy, Check, Award } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Transaction, TransactionStatus } from '../types/stellar';

interface TransactionStatusProps {
  transaction: Transaction;
  onClose: () => void;
  onShowCertificate?: () => void;
}

export function TransactionStatusCard({ transaction, onClose, onShowCertificate }: TransactionStatusProps) {
  const [copied, setCopied] = React.useState(false);

  const getStatusConfig = () => {
    switch (transaction.status) {
      case TransactionStatus.PENDING:
        return {
          icon: Clock,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          title: 'Transaction Pending',
          description: 'Your transaction is being processed on the Stellar network...',
        };
      case TransactionStatus.SUCCESS:
        return {
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          title: 'Transaction Successful!',
          description: 'Your donation has been confirmed on the blockchain.',
        };
      case TransactionStatus.FAILED:
        return {
          icon: XCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          title: 'Transaction Failed',
          description: 'There was an error processing your transaction. Please try again.',
        };
      default:
        return {
          icon: Clock,
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          title: 'Transaction Status',
          description: 'Checking transaction status...',
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = () => {
    const badges = {
      [TransactionStatus.PENDING]: (
        <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
      ),
      [TransactionStatus.SUCCESS]: (
        <Badge className="bg-green-100 text-green-800">Success</Badge>
      ),
      [TransactionStatus.FAILED]: (
        <Badge className="bg-red-100 text-red-800">Failed</Badge>
      ),
      [TransactionStatus.IDLE]: (
        <Badge className="bg-gray-100 text-gray-800">Idle</Badge>
      ),
    };
    return badges[transaction.status];
  };

  return (
    <Card className="p-6 bg-card border border-border shadow-xl min-w-[320px]">
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded bg-muted flex items-center justify-center border border-border`}>
            {transaction.status === TransactionStatus.PENDING ? (
              <Clock className="w-6 h-6 text-primary animate-pulse" />
            ) : transaction.status === TransactionStatus.SUCCESS ? (
              <CheckCircle className="w-6 h-6 text-emerald-600" />
            ) : (
              <XCircle className="w-6 h-6 text-destructive" />
            )}
          </div>
          <div>
            <h3 className="font-bold text-lg text-foreground leading-tight">{config.title}</h3>
            <p className="text-xs text-muted-foreground mt-1 font-medium">{config.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 py-4 border-y border-border">
          <div>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Amount</p>
            <p className="text-sm font-bold text-foreground">
              {transaction.amount} <span className="text-primary">XLM</span>
            </p>
          </div>
          <div>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Status</p>
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${transaction.status === TransactionStatus.SUCCESS ? 'bg-emerald-500' :
                transaction.status === TransactionStatus.PENDING ? 'bg-amber-500 animate-pulse' : 'bg-red-500'
                }`} />
              <p className="text-xs font-bold text-foreground capitalize">
                {transaction.status}
              </p>
            </div>
          </div>
        </div>

        {transaction.hash && (
          <div className="space-y-2">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Network Proof (Hash)</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-[10px] bg-muted px-2 py-2 rounded font-mono text-muted-foreground overflow-hidden text-ellipsis border border-border">
                {transaction.hash}
              </code>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => copyToClipboard(transaction.hash!)}
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </Button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2 pt-2">
          {transaction.hash && transaction.status === TransactionStatus.SUCCESS && (
            <>
              <Button
                className="w-full bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 text-xs font-bold h-10 gap-2"
                onClick={onShowCertificate}
              >
                <Award className="w-3.5 h-3.5" />
                View Contribution Certificate
              </Button>
              <Button
                variant="outline"
                className="w-full border-border hover:bg-muted text-muted-foreground text-xs font-bold h-10"
                onClick={() => window.open(`https://stellar.expert/explorer/testnet/tx/${transaction.hash}`, '_blank')}
              >
                <ExternalLink className="w-3.5 h-3.5 mr-2" />
                Analyze on Stellar Expert
              </Button>
            </>
          )}
          <Button
            onClick={onClose}
            className={`w-full h-10 text-xs font-bold uppercase tracking-widest ${transaction.status === TransactionStatus.SUCCESS ? 'bg-primary' : 'bg-muted text-muted-foreground'
              }`}
          >
            {transaction.status === TransactionStatus.PENDING ? 'Processing...' : 'Close Dashboard'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
