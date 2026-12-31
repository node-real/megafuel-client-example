import 'dotenv/config'
import { loadWallet, reportFailure } from '../../common/safe-config.mjs';
import {ethers} from "ethers";
import { PaymasterClient } from 'megafuel-js-sdk';

async function sendERC20Transaction() {
  // Provider for sending the transaction (e.g., could be a different network or provider)
  const paymasterClient = PaymasterClient.new(process.env.PAYMASTER_URL);
  const wallet = loadWallet(ethers.Wallet, 'YOUR_PRIVATE_KEY');
  const network = await paymasterClient.getNetwork()
  // ERC20 token ABI (only including the transfer function)
  const tokenAbi = ["function transfer(address,uint256) returns (bool)"];
  // Create contract instance
  const tokenContract = new ethers.Contract(process.env.TOKEN_CONTRACT_ADDRESS, tokenAbi, wallet);
  // Transaction details
  const tokenAmount = ethers.parseUnits('1.0', 18); // Amount of tokens to send (adjust decimals as needed)
  // Create the transaction object
  const transaction = await tokenContract.transfer.populateTransaction(process.env.RECIPIENT_ADDRESS, tokenAmount)
  const nonce = await paymasterClient.getTransactionCount(wallet.address, 'pending')

  // Add nonce and gas settings
  transaction.from = wallet.address
  transaction.nonce = nonce
  transaction.gasLimit = 100000 // Adjust gas limit as needed for token transfers
  transaction.chainId = network.chainId
  transaction.gasPrice = 0 // Set gas price to 0

  const safeTransaction = {
    ...transaction,
    gasLimit: transaction.gasLimit.toString(),
    chainId: transaction.chainId.toString(),
    gasPrice: transaction.gasPrice.toString(),
  }

  try {
    const sponsorableInfo = await paymasterClient.isSponsorable(safeTransaction);
    console.log('Sponsorable Information:', sponsorableInfo);
  } catch {
    reportFailure('Error checking sponsorable status');
  }

    try {
    // Sign the transaction
    const signedTx = await wallet.signTransaction(transaction);
      // We strongly encourage you to set the UserAgent value. It should represent
      // your wallet name or brand name. This information is for further statistical
      // analysis and insight. Setting a unique UserAgent will help MegaFuel to
      // better understand wallet usage patterns and improve service.
      const txOpt = {
        UserAgent: "myWalletName/v1.0.0"
      }
      // Send the raw transaction using the sending provider
      const tx = await paymasterClient.sendRawTransaction(signedTx, txOpt);
    console.log('Transaction sent:', tx);

  } catch {
    reportFailure('Error sending transaction');
  }
}

sendERC20Transaction().catch(() => reportFailure('MegaFuel wallet example failed'));
