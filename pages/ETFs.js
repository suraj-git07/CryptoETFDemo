import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import contractABI from "../utils/ZebraETFABI.json";
import BuyShareModal from "../components/ETF/BuyShareModal";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import TransactionReceiptModal from "../components/ETF/TransactionReceiptModal";

const contractAddress = "0xEc53D2CE72304F587059510408F115475C81562B"; //add on sepolia

const tokenMeta = [
  { name: "USDT", coingeckoId: "tether", balanceFn: "getUSDTBalance" },
  { name: "WBTC", coingeckoId: "wrapped-bitcoin", balanceFn: "getWBTCBalance" },
  { name: "PEPE", coingeckoId: "pepe", balanceFn: "getPEPEBalance" },
];

// USDT Contract ABI (just need the transfer function)
const usdtABI = [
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
  // Add decimals function for proper USDT amount parsing
  {
    constant: true,
    inputs: [],
    name: "decimals",
    outputs: [{ name: "", type: "uint8" }],
    type: "function"
  }
];

// TestUSDT contract address on sepolia
const usdtAddress = "0x17101ff87474ada18EFA4225b8a2B7Ae65cC97F6";

const TokenBasket = () => {
  const [tokens, setTokens] = useState([]);
  const [totalShares, setTotalShares] = useState(0);
  const [userShares, setUserShares] = useState(0);
  const [walletConnected, setWalletConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [usdtPrice, setUsdtPrice] = useState(1);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [processingTx, setProcessingTx] = useState(false);
  const [userAddress, setUserAddress] = useState("");
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [transactionReceipt, setTransactionReceipt] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0); // Add this for forced re-renders

  const connectWallet = async () => {
    if (!window.ethereum) {
      toast.error("MetaMask is not installed.");
      return;
    }

    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const network = await provider.getNetwork();
      const signer = provider.getSigner();
      const address = await signer.getAddress();

      setUserAddress(address);

      if (network.chainId !== 11155111) {
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0xaa36a7" }],
          });
        } catch (switchError) {
          toast.warning("Please switch to the Sepolia network manually in MetaMask.");
          return;
        }
      }

      setWalletConnected(true);
      await fetchTokenData();
      await fetchShares();
      await fetchUserShares(address);
      toast.success("Wallet connected successfully!");
    } catch (err) {
      console.error("Error connecting wallet:", err);
      toast.error("Failed to connect wallet: " + err.message);
    }
  };

  const checkWalletAndNetwork = async () => {
    if (!window.ethereum) return false;

    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const network = await provider.getNetwork();
    const accounts = await provider.listAccounts();

     
    if (accounts.length > 0) {
      setUserAddress(accounts[0]);
    }

    if (network.chainId !== 11155111 || accounts.length === 0) {
      setWalletConnected(false);
      return false;
    }

    setWalletConnected(true);
    return true;
  };

  const fetchUserShares = async (address) => {
    const addr = address || userAddress;
    if (!addr) return;
    
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const contract = new ethers.Contract(contractAddress, contractABI, signer);

    try {
      const shares = await contract.getUserShares(addr);
      setUserShares(shares.toString());
    } catch (err) {
      console.error("Error fetching user shares:", err);
      toast.error("Failed to fetch user shares");
    }
  };

  const fetchTokenData = async () => {
    const ok = await checkWalletAndNetwork();
    if (!ok) return;
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const contract = new ethers.Contract(contractAddress, contractABI, signer);

    try {
      const ids = tokenMeta.map((t) => t.coingeckoId).join(",");
      const res = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`
      );
      const priceData = await res.json();

      setUsdtPrice(priceData["tether"]?.usd || 1);

      const tokenData = await Promise.all(
        tokenMeta.map(async (token) => {
          const balance = await contract[token.balanceFn]();
          return {
            name: token.name,
            price: priceData[token.coingeckoId]?.usd || 0,
            balance: parseFloat(ethers.utils.formatUnits(balance, 18)),
          };
        })
      );

      setTokens(tokenData);
    } catch (err) {
      console.error("Failed to fetch token data:", err);
      toast.error("Failed to fetch token data");
    } finally {
      setLoading(false);
    }
  };

  const fetchShares = async () => {
    const ok = await checkWalletAndNetwork();
    if (!ok) return;
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const contract = new ethers.Contract(contractAddress, contractABI, signer);

    try {
      const shares = await contract.totalShares();
      setTotalShares(shares.toString());
    } catch (err) {
      console.error("Error fetching shares:", err);
      toast.error("Failed to fetch total shares");
    }
  };

  const refreshAllData = async () => {
    await fetchTokenData();
    await fetchShares();
    await fetchUserShares();
    setRefreshKey(prevKey => prevKey + 1); // Trigger re-render
  };

  const handleBuyClick = async () => {
    if (!walletConnected) {
      toast.warning("Please connect your wallet first.");
      return;
    }
    setShowBuyModal(true);
  };

  const processPurchase = async (numberOfShares, totalUSDT) => {
    setProcessingTx(true);
    const toastId = toast.loading("Preparing transaction...");

    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const userAddress = await signer.getAddress();

      toast.update(toastId, { render: "Fetching owner address..." });
      
      const ownerResponse = await fetch("/api/getOwnerAddress");
      if (!ownerResponse.ok) {
        throw new Error("Failed to get owner address");
      }
      const { ownerAddress } = await ownerResponse.json();


      toast.update(toastId, { render: "Transferring USDT to owner..." });
      
      const usdtContract = new ethers.Contract(usdtAddress, usdtABI, signer);
      const decimals = await usdtContract.decimals();
      const amountToTransfer = ethers.utils.parseUnits(totalUSDT.toString(), decimals);

      const transferTx = await usdtContract.transfer(ownerAddress, amountToTransfer);
      
      toast.update(toastId, { render: "Confirming USDT transfer..." });
      await transferTx.wait();

      // Call backend API to process the purchase
      toast.update(toastId, { render: "Processing purchase - adding shares..." });

      const response = await fetch("/api/addShares", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userAddress,
          numberOfShares,
          totalUSDT,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to process purchase");
      }

      const result = await response.json();

      // Immediately refresh data after successful purchase
      await refreshAllData();
      
      toast.update(toastId, { 
        render: "Purchase completed successfully!", 
        type: "success", 
        isLoading: false,
        autoClose: 2000
      });

      // Set transaction receipt and show modal
      setTransactionReceipt({
        status: "success",
        transactionHash: result.transactionHash,
        numberOfShares,
        totalUSDT,
        allocation: result.allocation
      });
      setShowReceiptModal(true);

      return true;
    } catch (error) {
      console.error("Error during purchase:", error);
      
      toast.update(toastId, { 
        render: `Transaction failed: ${error.message}`, 
        type: "error", 
        isLoading: false,
        autoClose: 2000
      });
      
      // Set failed transaction receipt and show modal
      setTransactionReceipt({
        status: "failed",
        error: error.message,
        numberOfShares,
        totalUSDT
      });
      setShowReceiptModal(true);
      
      return false;
    } finally {
      setProcessingTx(false);
      setShowBuyModal(false);
    }
  };
  
  useEffect(() => {
    const init = async () => {
      await checkWalletAndNetwork();
      await fetchTokenData();
      await fetchShares();

      if (walletConnected && userAddress) {
        await fetchUserShares();
      }
    };
    init();
  }, [walletConnected, userAddress, refreshKey]); 

  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = async (accounts) => {
        if (accounts.length > 0) {
          setUserAddress(accounts[0]);
          await fetchUserShares(accounts[0]);
          toast.info("Account changed");
        } else {
          setWalletConnected(false);
          setUserAddress("");
          toast.info("Disconnected from wallet");
        }
      };

      const handleChainChanged = () => {
        toast.info("Network changed. Refreshing page...");
        window.location.reload();
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, []);

  const totalValue = tokens.reduce(
    (acc, token) => acc + token.balance * token.price,
    0
  );
  const perShareValue = totalShares > 0 ? totalValue / totalShares : totalValue;
  const perShareUSDT = perShareValue / usdtPrice;

  const userValue = userShares > 0 ? perShareValue * userShares : 0;

  const tokenGradients = {
    "USDT": "from-green-400 to-green-600",
    "WBTC": "from-orange-400 to-orange-600",
    "PEPE": "from-green-500 to-green-700",
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-gray-900 p-2">
        <div className="w-full max-w-4xl bg-gray-800 border border-indigo-500 rounded-xl shadow-2xl p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500 font-mono">
              📦 ETF Basket
            </h2>
            
            {!walletConnected ? (
              <button
                onClick={connectWallet}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-mono text-sm font-medium py-2 px-4 rounded-lg transition duration-300 shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50"
              >
                🔌 Connect Wallet
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse"></div>
                <p className="text-xs font-mono text-gray-300 truncate max-w-xs">
                  {userAddress.substring(0, 6)}...{userAddress.substring(userAddress.length - 4)}
                </p>
              </div>
            )}
          </div>

          {!walletConnected ? (
            <div className="text-center p-10">
              <p className="text-gray-400 mb-4 font-mono">Connect your wallet to view the token basket</p>
            </div>
          ) : loading ? (
            <div className="text-center p-6">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500 border-r-2 border-indigo-500"></div>
              <p className="text-gray-400 mt-2 font-mono">Loading tokens...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Left column - Token list */}
              <div className="lg:col-span-2 space-y-2">
                {tokens.map((token, i) => (
                  <div
                    key={i}
                    className={`relative overflow-hidden bg-gradient-to-r ${tokenGradients[token.name] || "from-indigo-500 to-indigo-700"} rounded-lg p-3 text-white shadow-md hover:scale-[1.01] transition duration-300 border border-white/10`}
                  >
                    <div className="absolute -right-4 top-0 opacity-5 text-8xl font-bold">
                      {token.name}
                    </div>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-bold text-base font-mono">{token.name}</p>
                        <p className="text-xs text-white/70 font-mono">
                          ${token.price.toFixed(6)}
                        </p>
                      </div>
                      <div className="text-right z-10">
                        <p className="text-xs text-white/70 font-mono">
                          Qty: {token.balance.toFixed(4)}
                        </p>
                        <p className="font-bold text-base font-mono">
                          ${(token.balance * token.price).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right column - Stats and buy button */}
              <div className="space-y-2">
                <div className="p-3 bg-gray-700/40 rounded-lg border border-indigo-500/30">
                  <div className="grid grid-cols-2 gap-2 text-gray-200 font-mono">
                    <div className="bg-gray-800 rounded-md p-2 border border-indigo-500/20">
                      <p className="text-xs text-gray-400">Total Value</p>
                      <p className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
                        ${totalValue.toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-gray-800 rounded-md p-2 border border-indigo-500/20">
                      <p className="text-xs text-gray-400">Total Shares</p>
                      <p className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
                        {totalShares}
                      </p>
                    </div>
                    <div className="bg-gray-800 rounded-md p-2 border border-indigo-500/20">
                      <p className="text-xs text-gray-400">Per Share (USDT)</p>
                      <p className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
                        {perShareUSDT.toFixed(6)}
                      </p>
                    </div>
                    <div className="bg-gray-800 rounded-md p-2 border border-indigo-500/20">
                      <p className="text-xs text-gray-400">Your Shares</p>
                      <p className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
                        {userShares}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-800 rounded-lg p-3 border border-indigo-500/20">
                  <p className="text-xs text-gray-400 mb-1">Your Value</p>
                  <p className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
                    ${userValue.toLocaleString()}
                  </p>
                </div>

                <button
                  onClick={handleBuyClick}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-mono text-sm font-semibold py-3 rounded-lg transition duration-300 shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 relative overflow-hidden"
                  disabled={processingTx}
                >
                  <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-indigo-500/20 to-purple-500/20 animate-pulse-slow"></span>
                  <span className="relative z-10">
                    {processingTx ? "Processing..." : "🛒 Buy Basket"}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Buy Share Modal */}
        <BuyShareModal
          isOpen={showBuyModal}
          onClose={() => setShowBuyModal(false)}
          perShareUSDT={perShareUSDT}
          onBuy={processPurchase}
        />

        {/* Transaction Receipt Modal */}
        <TransactionReceiptModal
          isOpen={showReceiptModal}
          onClose={() => setShowReceiptModal(false)}
          receipt={transactionReceipt}
        />

        {/* Toast Container */}
        <ToastContainer
          position="top-right"
          autoClose={2000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark" // Changed to dark theme for toast
        />
      </div>

      <style jsx>{`
        @keyframes pulse-slow {
          0%, 100% {
            opacity: 0.4;
          }
          50% {
            opacity: 0.1;
          }
        }
        .animate-pulse-slow {
          animation: pulse-slow 3s infinite;
        }
      `}</style>
    </>
  );
};

export default TokenBasket;