// Stellar Crowdfunding Platform - Level 2 Project
import React, { useState, useEffect } from 'react';
import { Wallet as WalletIcon, TrendingUp, Github } from 'lucide-react';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';
import { WalletConnect } from './components/WalletConnect';
import { CampaignCard } from './components/CampaignCard';
import { DonationForm } from './components/DonationForm';
import { TransactionStatusCard } from './components/TransactionStatus';
import { ErrorHandler } from './components/ErrorHandler';
import { ContractInfo } from './components/ContractInfo';
import { Stats } from './components/Stats';
import { PersonalTracker } from './components/PersonalTracker';
import { TransactionHistory } from './components/TransactionHistory';
import { DonationCertificate } from './components/DonationCertificate';
import { Button } from './components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './components/ui/tabs';
import { Campaign, WalletConnection, WalletError, Transaction, TransactionStatus } from './types/stellar';
import { contractService } from './services/contractService';
import { walletService } from './services/walletService';

export default function App() {
  const [wallet, setWallet] = useState<WalletConnection | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [lastCampaign, setLastCampaign] = useState<Campaign | null>(null);
  const [currentTransaction, setCurrentTransaction] = useState<Transaction | null>(null);
  const [transactionStatus, setTransactionStatus] = useState<TransactionStatus>(TransactionStatus.IDLE);
  const [showCertificate, setShowCertificate] = useState(false);
  const [error, setError] = useState<WalletError | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    loadCampaigns();
    // Clear URL hash if it exists
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    const handleCampaignUpdate = (campaign: Campaign) => {
      setCampaigns((prev) =>
        prev.map((c) => (c.id === campaign.id ? campaign : c))
      );
      toast.success('Campaign updated', {
        description: `${campaign.title} received a new donation`,
      });
    };

    const handleTransactionComplete = (transaction: Transaction) => {
      setCurrentTransaction(transaction);
      setTransactionStatus(transaction.status);
      setRecentTransactions((prev) => [transaction, ...prev.slice(0, 9)]);

      if (transaction.status === TransactionStatus.SUCCESS) {
        toast.success('Donation confirmed', {
          description: `${transaction.amount} XLM donation has been processed`,
        });
      } else if (transaction.status === TransactionStatus.FAILED) {
        toast.error('Transaction failed', {
          description: 'There was an error processing your donation',
        });
      }
    };

    contractService.addEventListener('campaignUpdated', handleCampaignUpdate);
    contractService.addEventListener('transactionComplete', handleTransactionComplete);

    return () => {
      contractService.removeEventListener('campaignUpdated', handleCampaignUpdate);
      contractService.removeEventListener('transactionComplete', handleTransactionComplete);
    };
  }, []);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const data = await contractService.getCampaigns();
      setCampaigns(data);
    } catch (err) {
      console.error('Failed to load campaigns:', err);
      toast.error('Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  const handleWalletConnect = (connection: WalletConnection) => {
    setWallet(connection);
    toast.success('Wallet connected', {
      description: `Connected via ${connection.walletType}`,
    });
  };

  const handleWalletDisconnect = () => {
    setWallet(null);
    toast.info('Wallet disconnected');
  };

  const handleCampaignSelect = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    console.log(`[App] Selected Campaign: ${campaign.title} (Creator/Destination: ${campaign.creator})`);
  };

  const handleError = (err: WalletError) => {
    setError(err);
    toast.error(err.message, {
      description: err.details,
    });
  };

  const handleDonate = async (amount: number) => {
    if (!wallet || !selectedCampaign) return;

    if (wallet.balance < amount) {
      toast.error('Insufficient balance', {
        description: `Your balance is ${wallet.balance} XLM but you're trying to donate ${amount} XLM.`,
      });
      return;
    }

    setTransactionStatus(TransactionStatus.PENDING);
    setLastCampaign(selectedCampaign);

    try {
      // 1. Prepare transaction
      const xdr = await contractService.prepareDonation(
        selectedCampaign.id,
        amount,
        wallet.address
      );

      // 2. Sign with wallet
      const signedXdr = await walletService.signTransaction(
        wallet.walletType,
        xdr
      );

      // 3. Submit to network
      const transaction = await contractService.submitDonation(signedXdr);

      setCurrentTransaction(transaction);

      // Update local wallet balance
      const newBalance = await walletService.getBalance(wallet.address);
      setWallet((prev) =>
        prev ? { ...prev, balance: newBalance } : null
      );

      toast.success('Donation successful!', {
        description: `Successfully donated ${amount} XLM to ${selectedCampaign.title}`,
      });
    } catch (err: any) {
      setTransactionStatus(TransactionStatus.IDLE);
      if (err.type) {
        handleError(err);
      } else {
        toast.error('Transaction failed', {
          description: err.message || 'An unknown error occurred',
        });
      }
      throw err;
    }
  };

  const handleCloseDonationForm = () => {
    if (transactionStatus !== TransactionStatus.PENDING) {
      setSelectedCampaign(null);
      setTransactionStatus(TransactionStatus.IDLE);
      setCurrentTransaction(null);
    }
  };

  return (
    <div className="min-h-screen bg-background relative selection:bg-primary/10">
      <Toaster position="top-right" />

      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border shadow-sm px-4 lg:px-0">
        <div className="max-w-7xl mx-auto h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-foreground leading-none">
                Stellar Impact
              </h1>
              <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground mt-1">
                Global Fund Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <nav className="hidden md:flex items-center gap-8">
              <button
                onClick={() => document.getElementById('campaigns')?.scrollIntoView({ behavior: 'smooth' })}
                className="text-sm font-semibold text-muted-foreground hover:text-primary transition-colors cursor-pointer outline-none"
              >
                Campaigns
              </button>
              <button
                onClick={() => document.getElementById('impact')?.scrollIntoView({ behavior: 'smooth' })}
                className="text-sm font-semibold text-muted-foreground hover:text-primary transition-colors cursor-pointer outline-none"
              >
                Analytics
              </button>
            </nav>
            <div className="h-4 w-px bg-border mx-2 hidden sm:block"></div>
            <Button
              variant="outline"
              size="sm"
              className="hidden sm:flex border-border hover:bg-muted font-bold text-xs"
              onClick={() => window.open('https://github.com/yourusername/stellar-crowdfunding', '_blank')}
            >
              <Github className="w-4 h-4 mr-2" />
              Repository
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-12">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-muted text-muted-foreground text-[10px] font-bold mb-6 border border-border">
            PROTOCOL v2.4 · TESTNET ENABLED
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight text-foreground leading-[1.1]">
            Transparent Capital Deployment for <span className="text-primary">Global Initiatives.</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mb-10 leading-relaxed font-medium">
            A secure, decentralized framework for managing cross-border contributions via the Stellar Network.
            Real-time verification and institutional-grade reporting enabled by default.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 pb-24 space-y-12">

        {/* Wallet & Stats Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
              <div className="bg-card border border-border rounded shadow-sm">
                <WalletConnect
                  onConnect={handleWalletConnect}
                  onDisconnect={handleWalletDisconnect}
                  onError={handleError}
                  currentConnection={wallet}
                />
              </div>
              <div className="bg-card border border-border rounded shadow-sm">
                <ContractInfo />
              </div>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="bg-card p-6 rounded border border-border shadow-sm h-full flex flex-col justify-center">
              <Stats campaigns={campaigns} />
            </div>
          </div>
        </div>

        {/* Analytics Section */}
        {wallet && (
          <section id="impact" className="pt-12 border-t border-border">
            <div className="mb-8">
              <h3 className="text-xl font-bold text-foreground">Transaction Analytics</h3>
              <p className="text-sm text-muted-foreground mt-1">Detailed performance metrics of your verified contributions.</p>
            </div>
            <div className="bg-card rounded border border-border shadow-sm p-4">
              <PersonalTracker
                transactions={recentTransactions}
                address={wallet.address}
              />
            </div>
          </section>
        )}

        {/* Tabs / Campaigns */}
        <section id="campaigns" className="pt-12 border-t border-border">
          <Tabs defaultValue="campaigns" className="w-full">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h3 className="text-xl font-bold text-foreground">Active Campaigns</h3>
                <p className="text-sm text-muted-foreground mt-1">Verified initiatives currently seeking funding.</p>
              </div>
              <TabsList className="bg-muted p-1 rounded">
                <TabsTrigger
                  value="campaigns"
                  className="data-[state=active]:bg-background data-[state=active]:shadow-sm rounded px-6 py-2 text-xs font-bold"
                >
                  <TrendingUp className="w-3.5 h-3.5 mr-2" />
                  Browse
                </TabsTrigger>
                <TabsTrigger
                  value="transactions"
                  className="data-[state=active]:bg-background data-[state=active]:shadow-sm rounded px-6 py-2 text-xs font-bold"
                >
                  <WalletIcon className="w-3.5 h-3.5 mr-2" />
                  Ledger
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="campaigns">
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-96 bg-muted rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {campaigns.map((campaign) => (
                    <CampaignCard
                      key={campaign.id}
                      campaign={campaign}
                      onDonate={(c) => {
                        if (!wallet) {
                          toast.error('Connect your wallet to donate');
                          return;
                        }
                        handleCampaignSelect(campaign);
                      }}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="transactions">
              <div className="bg-card rounded border border-border shadow-sm overflow-hidden">
                <TransactionHistory transactions={recentTransactions} />
              </div>
            </TabsContent>
          </Tabs>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12 mt-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <p className="font-bold text-base">Stellar Impact</p>
          </div>

          <div className="flex items-center gap-8 text-xs font-bold text-muted-foreground uppercase tracking-wider">
            <p className="hover:text-primary transition-colors cursor-pointer">Compliance</p>
            <p className="hover:text-primary transition-colors cursor-pointer">Security</p>
            <p className="hover:text-primary transition-colors cursor-pointer">Network Status</p>
          </div>

          <div className="flex flex-col items-center md:items-end gap-1">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">SDF Testnet Cluster</p>
            <p className="text-[10px] uppercase tracking-wider text-primary font-black">Authorized Integration</p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {selectedCampaign && wallet && (
        <DonationForm
          campaign={selectedCampaign}
          wallet={wallet}
          onSubmit={handleDonate}
          onClose={handleCloseDonationForm}
          transactionStatus={transactionStatus}
        />
      )}

      {currentTransaction && transactionStatus !== TransactionStatus.IDLE && (
        <div className="fixed bottom-5 right-5 z-50 w-full max-w-sm">
          <TransactionStatusCard
            transaction={currentTransaction}
            onShowCertificate={() => setShowCertificate(true)}
            onClose={() => {
              setCurrentTransaction(null);
              setTransactionStatus(TransactionStatus.IDLE);
            }}
          />
        </div>
      )}

      {showCertificate && currentTransaction && lastCampaign && (
        <DonationCertificate
          transaction={currentTransaction}
          campaign={lastCampaign}
          onClose={() => setShowCertificate(false)}
        />
      )}

      {error && (
        <ErrorHandler
          error={error}
          onDismiss={() => setError(null)}
          onRetry={() => {
            setError(null);
          }}
        />
      )}
    </div>
  );
}