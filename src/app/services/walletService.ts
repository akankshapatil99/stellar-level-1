// Comprehensive Wallet Service for Stellar Integration
import { WalletType, WalletError, ErrorType, WalletConnection } from '../types/stellar';

class WalletService {
  private simulateDelay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private createError(type: ErrorType, message: string, details?: string): WalletError {
    return { type, message, details };
  }

  async connectWallet(walletType: WalletType): Promise<WalletConnection> {
    console.log(`[WalletService] Connecting to ${walletType}...`);

    try {
      if (walletType === WalletType.FREIGHTER) {
        const module = await import('@stellar/freighter-api');
        const freighter = (module as any).default || module;

        // requestAccess() is the most reliable way to trigger the "Authorize" popup in v6
        let result = await freighter.requestAccess();

        if (result && result.address) {
          const address = result.address;
          const balance = await this.getBalance(address);
          return { address, walletType, balance };
        }

        if (result && result.error) {
          throw new Error(result.error);
        }

        // Fallback for older patterns
        const fallback = await freighter.getAddress();
        if (fallback && fallback.address) {
          const balance = await this.getBalance(fallback.address);
          return { address: fallback.address, walletType, balance };
        }

        throw new Error('Connection failed. Please ensure Freighter is unlocked and you have authorized this request.');
      }

      if (walletType === WalletType.RABET) {
        const rabet = (window as any).rabet;
        if (!rabet) throw new Error('Rabet extension not found');

        const result = await rabet.connect();
        const address = result.publicKey;
        const balance = await this.getBalance(address);
        return { address, walletType, balance };
      }

      // Mock for Lobstr
      await this.simulateDelay(800);
      return {
        address: 'GCARXM4KBVPKWGFMM3ZJBYKGJQJVQZ5NX7KCPY5LMLMVT4CYXWC6DPVS',
        walletType,
        balance: 100.0,
      };
    } catch (error: any) {
      console.error(`[WalletService] Connect error for ${walletType}:`, error);

      const msg = error.message.toLowerCase();
      const isNotFound = msg.includes('not found') || msg.includes('not installed');

      throw this.createError(
        isNotFound ? ErrorType.WALLET_NOT_FOUND : ErrorType.TRANSACTION_REJECTED,
        isNotFound ? 'Wallet Not Found' : 'Connection Required',
        error.message || 'Please ensure your wallet extension is installed and unlocked.'
      );
    }
  }

  async disconnectWallet(): Promise<void> {
    return Promise.resolve();
  }

  getAvailableWallets() {
    return [
      { type: WalletType.FREIGHTER, name: 'Freighter' },
      { type: WalletType.RABET, name: 'Rabet' },
      { type: WalletType.LOBSTR, name: 'Lobstr (Mock Mode)' },
    ];
  }

  async getBalance(address: string): Promise<number> {
    try {
      const response = await fetch(`https://horizon-testnet.stellar.org/accounts/${address}`);
      if (!response.ok) return 0;
      const data = await response.json();
      const nativeBalance = data.balances.find((b: any) => b.asset_type === 'native');
      return nativeBalance ? parseFloat(nativeBalance.balance) : 0;
    } catch {
      return 0;
    }
  }

  async signTransaction(walletType: WalletType, xdr: string): Promise<string> {
    console.log(`[WalletService] Requesting signature from ${walletType}...`);

    try {
      if (walletType === WalletType.FREIGHTER) {
        const { signTransaction } = (await import('@stellar/freighter-api')) as any;

        // Use valid options per Freighter API v6
        const result = await signTransaction(xdr, {
          networkPassphrase: 'Test SDF Network ; September 2015'
        });

        if (!result) throw new Error('Empty response from Freighter');
        if (result.error) throw new Error(result.error);
        if (result.signedTxXdr) return result.signedTxXdr;

        throw new Error('Could not find signedTransaction in Freighter response');
      }

      if (walletType === WalletType.RABET) {
        const rabet = (window as any).rabet;
        if (!rabet) throw new Error('Rabet not found');

        const result = await rabet.sign(xdr, 'testnet');
        if (!result || !result.xdr) throw new Error('Empty response from Rabet');
        return result.xdr;
      }

      return xdr; // Mock success
    } catch (error: any) {
      console.error(`[WalletService] Signing error for ${walletType}:`, error);
      throw this.createError(
        ErrorType.TRANSACTION_REJECTED,
        'Action Required',
        error.message || 'The signature request was declined.'
      );
    }
  }

}

export const walletService = new WalletService();
