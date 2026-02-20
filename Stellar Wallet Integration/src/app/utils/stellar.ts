import {
  isConnected,
  getAddress,
  requestAccess,
  signTransaction,
} from "@stellar/freighter-api";
import * as StellarSdk from "@stellar/stellar-sdk";

// Use Stellar testnet
export const STELLAR_NETWORK = "TESTNET";
export const HORIZON_URL = "https://horizon-testnet.stellar.org";

// Initialize server for testnet
export const server = new StellarSdk.Horizon.Server(HORIZON_URL);

/**
 * Check if Freighter wallet is installed and connected
 */
export const checkFreighterConnection = async (): Promise<boolean> => {
  try {
    const result = await isConnected();
    return result.isConnected;
  } catch (error) {
    console.error("Error checking Freighter connection:", error);
    return false;
  }
};

/**
 * Get the public key from connected Freighter wallet
 */
export const getFreighterPublicKey = async (): Promise<string> => {
  try {
    // First request access
    const accessResult = await requestAccess();
    if (accessResult.error) {
      throw new Error(accessResult.error.message || "Failed to request access");
    }
    
    // Then get the address
    const addressResult = await getAddress();
    if (addressResult.error) {
      throw new Error(addressResult.error.message || "Failed to get address");
    }
    
    return addressResult.address;
  } catch (error: any) {
    console.error("Error getting public key:", error);
    throw new Error(error?.message || "Failed to get public key from Freighter wallet");
  }
};

/**
 * Fetch XLM balance for a given public key
 */
export const fetchBalance = async (publicKey: string): Promise<string> => {
  try {
    const account = await server.loadAccount(publicKey);
    const xlmBalance = account.balances.find(
      (balance: any) => balance.asset_type === "native"
    );
    return xlmBalance ? xlmBalance.balance : "0";
  } catch (error) {
    console.error("Error fetching balance:", error);
    throw new Error("Failed to fetch balance. Make sure the account is funded.");
  }
};

/**
 * Send XLM transaction
 */
export const sendXLM = async (
  sourcePublicKey: string,
  destinationPublicKey: string,
  amount: string
): Promise<string> => {
  try {
    // Validate destination address
    if (!StellarSdk.StrKey.isValidEd25519PublicKey(destinationPublicKey)) {
      throw new Error("Invalid destination address");
    }

    // Load source account
    const sourceAccount = await server.loadAccount(sourcePublicKey);

    // Build transaction
    const transaction = new StellarSdk.TransactionBuilder(sourceAccount, {
      fee: StellarSdk.BASE_FEE,
      networkPassphrase: StellarSdk.Networks.TESTNET,
    })
      .addOperation(
        StellarSdk.Operation.payment({
          destination: destinationPublicKey,
          asset: StellarSdk.Asset.native(),
          amount: amount,
        })
      )
      .setTimeout(30)
      .build();

    // Convert to XDR for signing
    const xdr = transaction.toXDR();

    // Sign with Freighter
    const signResult = await signTransaction(xdr, {
      networkPassphrase: StellarSdk.Networks.TESTNET,
    });
    
    if (signResult.error) {
      throw new Error(signResult.error.message || "Failed to sign transaction");
    }

    // Convert signed XDR back to transaction
    const signedTransaction = StellarSdk.TransactionBuilder.fromXDR(
      signResult.signedTxXdr,
      StellarSdk.Networks.TESTNET
    );

    // Submit to network
    const result = await server.submitTransaction(signedTransaction);

    return result.hash;
  } catch (error: any) {
    console.error("Error sending XLM:", error);
    throw new Error(error?.message || "Failed to send transaction");
  }
};