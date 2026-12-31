export function loadWallet(Wallet, variableName) {
  const value = process.env[variableName];
  if (!value || !/^(?:0x)?[0-9a-fA-F]{64}$/.test(value)) {
    throw new Error('Wallet private key is missing or invalid');
  }
  try {
    return new Wallet(value);
  } catch {
    throw new Error('Wallet private key is missing or invalid');
  }
}

export function reportFailure(operation) {
  // RPC and wallet errors can contain URLs, keys, or signed transactions.
  console.error(operation);
  process.exitCode = 1;
}
