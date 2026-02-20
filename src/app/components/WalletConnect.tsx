// Wallet Connect Component
import React from 'react';
import { Wallet, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { WalletType, WalletConnection, WalletError } from '../types/stellar';
import { walletService } from '../services/walletService';

interface WalletConnectProps {
  onConnect: (connection: WalletConnection) => void;
  onError: (error: WalletError) => void;
  currentConnection?: WalletConnection | null;
  onDisconnect: () => void;
}

export function WalletConnect({ onConnect, onError, currentConnection, onDisconnect }: WalletConnectProps) {
  const [connecting, setConnecting] = React.useState<WalletType | null>(null);
  const availableWallets = walletService.getAvailableWallets();

  const handleConnect = async (walletType: WalletType) => {
    setConnecting(walletType);
    try {
      const connection = await walletService.connectWallet(walletType);
      onConnect(connection);
    } catch (error: any) {
      onError(error as WalletError);
    } finally {
      setConnecting(null);
    }
  };

  const handleDisconnect = async () => {
    try {
      await walletService.disconnectWallet();
      onDisconnect();
    } catch (error) {
      console.error('Disconnect error:', error);
    }
  };

  const getWalletLabel = (type: WalletType) => {
    const labels: Record<WalletType, string> = {
      [WalletType.FREIGHTER]: 'FR',
      [WalletType.RABET]: 'RB',
      [WalletType.LOBSTR]: 'LB',
    };
    return labels[type];
  };

  if (currentConnection) {
    return (
      <div className="p-6 h-full flex flex-col justify-center">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center border border-primary/20">
              <CheckCircle2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-[10px] font-black text-primary uppercase tracking-widest leading-none">Status</p>
              <h3 className="text-sm font-bold text-foreground mt-1">Wallet Connected</h3>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDisconnect}
            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg p-2"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-4">
          <div className="bg-background/50 p-4 rounded-xl border border-border/50">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">Active Provider</p>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">{currentConnection.walletType}</span>
              <code className="text-xs bg-muted px-2 py-1 rounded font-mono text-muted-foreground">
                {currentConnection.address.substring(0, 4)}...{currentConnection.address.substring(currentConnection.address.length - 4)}
              </code>
            </div>
          </div>

          <div className="bg-primary/5 p-4 rounded-xl border border-primary/10">
            <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">Balance</p>
            <p className="text-2xl font-black text-foreground tracking-tighter">
              {currentConnection.balance.toFixed(2)} <span className="text-sm text-primary">XLM</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 h-full flex flex-col justify-center">
      <div className="flex items-start gap-4 mb-8">
        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/10 shadow-inner">
          <Wallet className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground">Secure Connection</h3>
          <p className="text-xs text-muted-foreground font-medium mt-1">
            Connect your wallet to start making an impact on Stellar.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {availableWallets.map((wallet) => (
          <Button
            key={wallet.type}
            onClick={() => handleConnect(wallet.type)}
            disabled={connecting !== null}
            className="w-full justify-between h-14 px-4 bg-background hover:bg-primary/5 text-foreground border border-border/50 hover:border-primary/30 rounded-xl transition-all group"
            variant="outline"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 bg-muted rounded-lg text-[10px] font-black flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                {getWalletLabel(wallet.type)}
              </div>
              <span className="text-sm font-bold">{wallet.name}</span>
            </div>

            {connecting === wallet.type ? (
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <div className="w-2 h-2 rounded-full bg-border group-hover:bg-primary transition-colors" />
            )}
          </Button>
        ))}
      </div>

      <div className="mt-8 pt-6 border-t border-border/50">
        <div className="flex items-center gap-2 text-primary">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <p className="text-[10px] font-black uppercase tracking-widest">Enterprise grade security</p>
        </div>
      </div>
    </div>
  );
}
