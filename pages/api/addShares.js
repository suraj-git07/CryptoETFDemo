import { ethers } from 'ethers';
import contractABI from '../../utils/ZebraETFABI.json';

// Sepolia  addresses
const contractAddress = "0xEc53D2CE72304F587059510408F115475C81562B"; // ETF contract address on sepolia
const USDT_ADDRESS = "0x17101ff87474ada18EFA4225b8a2B7Ae65cC97F6"; //  USDT
const PEPE_ADDRESS = "0x0E43B049de8aD135424feF2f2c14edd2863B3A6f"; //  PEPE 
const WBTC_ADDRESS = "0x36Cb00c7e4ef6d94E110911e477E4698897B3779"; //  WBTC

const ERC20_ABI = [
  {
    constant: false,
    inputs: [
      { name: "_to", type: "address" },
      { name: "_value", type: "uint256" }
    ],
    name: "transfer",
    outputs: [{ name: "", type: "bool" }],
    type: "function"
  },
  {
    constant: false,
    inputs: [
      { name: "_spender", type: "address" },
      { name: "_value", type: "uint256" }
    ],
    name: "approve",
    outputs: [{ name: "", type: "bool" }],
    type: "function"
  },
  {
    constant: true,
    inputs: [{ name: "_owner", type: "address" }],
    name: "balanceOf",
    outputs: [{ name: "balance", type: "uint256" }],
    type: "function"
  },
  {
    constant: true,
    inputs: [],
    name: "decimals",
    outputs: [{ name: "", type: "uint8" }],
    type: "function"
  }
];

// Current token prices in USD ( usdt = 1 usd)
const WBTC_PRICE_USD = 84141;     // 1 WBTC = 84,141 USD
const PEPE_PRICE_USD = 0.00000719; // 1 PEPE = 0.00000719 USD

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { userAddress, numberOfShares, totalUSDT } = req.body;

    if (!userAddress || !numberOfShares || !totalUSDT) {
      return res.status(400).json({ message: 'Missing required parameters' });
    }

    const provider = new ethers.providers.JsonRpcProvider(process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL_SEPOLIA);
    const ownerWallet = new ethers.Wallet(process.env.NEXT_PUBLIC_CONTRACT_OWNER_PRIVATE_KEY, provider);
    
    // Connect to contracts
    const contract = new ethers.Contract(contractAddress, contractABI, ownerWallet);
    const usdtContract = new ethers.Contract(USDT_ADDRESS, ERC20_ABI, ownerWallet);
    const pepeContract = new ethers.Contract(PEPE_ADDRESS, ERC20_ABI, ownerWallet);
    const wbtcContract = new ethers.Contract(WBTC_ADDRESS, ERC20_ABI, ownerWallet);
    
    // All tokens have 18 decimals
    const decimals = 18;
    
    // USDT amount after fee (simple subtraction first, then convert to wei)
    const feeUSDT = 1; // 1 USDT fee
    const remainingUSDT = totalUSDT - feeUSDT;
    
    // Convert to wei after calculations
    const totalUSDTAmount = ethers.utils.parseUnits(totalUSDT.toString(), decimals);
    const feeAmount = ethers.utils.parseUnits(feeUSDT.toString(), decimals);
    const remainingAmount = ethers.utils.parseUnits(remainingUSDT.toString(), decimals);
    
    // Calculate allocation amounts (20% PEPE, 30% WBTC, 50% remains as USDT)
    const pepeAllocationUSDT = remainingUSDT * 0.2;  // 20% to PEPE
    const wbtcAllocationUSDT = remainingUSDT * 0.3;  // 30% to WBTC
    const usdtRemaining = remainingUSDT * 0.5;       // 50% remains as USDT
    
    // Calculate token amounts based on current prices
    const pepeAmount = (pepeAllocationUSDT / PEPE_PRICE_USD);  // USDT value / PEPE price
    const wbtcAmount = (wbtcAllocationUSDT / WBTC_PRICE_USD);  // USDT value / WBTC price
    
    // Convert to wei for blockchain transactions
    const pepeAmountWei = ethers.utils.parseUnits(pepeAmount.toFixed(decimals), decimals);
    const wbtcAmountWei = ethers.utils.parseUnits(wbtcAmount.toFixed(decimals), decimals);
    const usdtRemainingWei = ethers.utils.parseUnits(usdtRemaining.toString(), decimals);
    
    
    // Transfer tokens from owner to contract
    
    // Transfer USDT
    if (usdtRemainingWei.gt(0)) {
      const transferUSDTTx = await usdtContract.transfer(contractAddress, usdtRemainingWei);
      const transferUSDTReceipt = await transferUSDTTx.wait();
    }
    
    // Transfer PEPE
    if (pepeAmountWei.gt(0)) {
      const transferPEPETx = await pepeContract.transfer(contractAddress, pepeAmountWei);
      const transferPEPEReceipt = await transferPEPETx.wait();

    }
    
    // Transfer WBTC
    if (wbtcAmountWei.gt(0)) {
      const transferWBTCTx = await wbtcContract.transfer(contractAddress, wbtcAmountWei);
      const transferWBTCReceipt = await transferWBTCTx.wait();
    }
    
    // Add user shares in the contract
    const addSharesTx = await contract.addUserShares(
      userAddress, 
      numberOfShares
    );
    const receipt = await addSharesTx.wait();
    console.log(`Shares added successfully in block ${receipt.blockNumber}`);
    
    return res.status(200).json({ 
      success: true, 
      message: 'Shares added and tokens transferred successfully',
      transactionHash: receipt.transactionHash,
      allocation: {
        pepe: pepeAmount.toString(),
        wbtc: wbtcAmount.toString(),
        usdt: usdtRemaining.toString(),
        fee: feeUSDT.toString()
      }
    });
    
  } catch (error) {
    console.error('Error processing transaction:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Failed to process transaction', 
      error: error.message 
    });
  }
}