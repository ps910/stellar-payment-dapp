import {
  Horizon,
  Networks,
  Transaction,
  TransactionBuilder,
  Asset,
  Operation,
  Memo,
  Keypair,
} from '@stellar/stellar-sdk';

// Testnet configuration
export const TESTNET_HORIZON = 'https://horizon-testnet.stellar.org';
export const TESTNET_NETWORK_PASSPHRASE = Networks.TESTNET;

export const server = new Horizon.Server(TESTNET_HORIZON);

/**
 * Fetch XLM balance for an account
 */
export async function fetchBalance(publicKey: string): Promise<string> {
  try {
    const account = await server.loadAccount(publicKey);
    const xlmBalance = account.balances.find(
      (b) => b.asset_type === 'native'
    );
    return xlmBalance ? parseFloat(xlmBalance.balance).toFixed(4) : '0.0000';
  } catch (error: any) {
    if (error?.response?.status === 404) {
      throw new Error('Account not found. Please fund this account using the Stellar Testnet Faucet.');
    }
    throw new Error('Failed to fetch balance. Please try again.');
  }
}

/**
 * Check if an account exists on testnet
 */
export async function accountExists(publicKey: string): Promise<boolean> {
  try {
    await server.loadAccount(publicKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Fund a testnet account using Friendbot
 */
export async function fundTestnetAccount(publicKey: string): Promise<boolean> {
  try {
    const response = await fetch(
      `https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`
    );
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Build an XLM payment transaction (unsigned)
 * Returns the XDR string for signing with Freighter
 */
export async function buildPaymentTransaction(
  sourcePublicKey: string,
  destinationPublicKey: string,
  amount: string,
  memo?: string
): Promise<string> {
  // Validate amount
  const amountNum = parseFloat(amount);
  if (isNaN(amountNum) || amountNum <= 0) {
    throw new Error('Invalid amount. Please enter a positive number.');
  }

  // Load source account
  const sourceAccount = await server.loadAccount(sourcePublicKey);

  // Check if destination exists, create it if not (for testnet)
  let destinationExists = true;
  try {
    await server.loadAccount(destinationPublicKey);
  } catch {
    destinationExists = false;
  }

  // Build transaction
  const builder = new TransactionBuilder(sourceAccount, {
    fee: '100',
    networkPassphrase: TESTNET_NETWORK_PASSPHRASE,
  });

  if (destinationExists) {
    // Regular payment
    builder.addOperation(
      Operation.payment({
        destination: destinationPublicKey,
        asset: Asset.native(),
        amount: amount,
      })
    );
  } else {
    // Create account operation (for new accounts)
    builder.addOperation(
      Operation.createAccount({
        destination: destinationPublicKey,
        startingBalance: amount,
      })
    );
  }

  // Add memo if provided
  if (memo && memo.trim()) {
    builder.addMemo(Memo.text(memo.trim().substring(0, 28)));
  }

  const transaction = builder
    .setTimeout(180)
    .build();

  return transaction.toXDR();
}

/**
 * Submit a signed XDR transaction
 */
export async function submitTransaction(signedXDR: string): Promise<{
  hash: string;
  ledger: number;
  successful: boolean;
}> {
  const transaction = new Transaction(signedXDR, TESTNET_NETWORK_PASSPHRASE);
  const result = await server.submitTransaction(transaction);

  return {
    hash: result.hash,
    ledger: result.ledger,
    successful: result.successful,
  };
}

/**
 * Get recent transactions for an account
 */
export async function fetchRecentTransactions(publicKey: string, limit = 5) {
  try {
    const ops = await server
      .operations()
      .forAccount(publicKey)
      .limit(limit)
      .order('desc')
      .call();

    return ops.records.map((op: any) => ({
      id: op.id,
      type: op.type,
      createdAt: op.created_at,
      amount: op.amount || '',
      assetType: op.asset_type || '',
      from: op.from || op.funder || '',
      to: op.to || op.account || '',
    }));
  } catch {
    return [];
  }
}

/**
 * Shorten an address for display
 */
export function shortenAddress(address: string, chars = 8): string {
  if (!address) return '';
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

/**
 * Validate a Stellar public key
 */
export function isValidPublicKey(key: string): boolean {
  try {
    Keypair.fromPublicKey(key);
    return true;
  } catch {
    return false;
  }
}

/**
 * Get the Stellar Explorer URL for a transaction
 */
export function getExplorerUrl(hash: string): string {
  return `https://stellar.expert/explorer/testnet/tx/${hash}`;
}
