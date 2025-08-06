import React, { useState } from "react";

const BuyShareModal = ({ isOpen, onClose, perShareUSDT, onBuy }) => {
  const [shares, setShares] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const totalCost = shares * perShareUSDT;
  const fee = 1; // 1 USDT fee
  const totalWithFee = totalCost + fee;

  const handleBuy = async () => {
    setIsProcessing(true);
    try {
      await onBuy(shares, totalWithFee);
      onClose();
    } catch (error) {
      console.error("Error in buy process:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-800 border border-indigo-500 rounded-xl shadow-2xl p-6 w-full max-w-md">
        <h3 className="text-2xl font-bold mb-4 font-mono text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">Buy ETF Shares</h3>
        
        <div className="mb-4">
          <label className="block text-gray-300 text-sm font-bold mb-2 font-mono">
            Number of shares to buy:
          </label>
          <input
            type="number"
            min="1"
            value={shares}
            onChange={(e) => setShares(Math.max(1, parseInt(e.target.value) || 1))}
            className="shadow appearance-none border border-indigo-500/50 bg-gray-700 rounded-lg w-full py-2 px-3 text-white font-mono leading-tight focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
          />
        </div>
        
        <div className="bg-gray-700/50 p-4 rounded-lg mb-4 border border-indigo-500/20">
          <p className="text-gray-300 mb-1 font-mono">Cost per share: {perShareUSDT.toFixed(6)} USDT</p>
          <p className="text-gray-300 mb-1 font-mono">Total cost: {totalCost.toFixed(6)} USDT</p>
          <p className="text-gray-300 mb-1 font-mono">Fee: {fee} USDT</p>
          <p className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500 font-mono">Total with fee: {totalWithFee.toFixed(6)} USDT</p>
        </div>
        
        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="bg-gray-700 hover:bg-gray-600 text-gray-300 font-mono font-semibold py-2 px-4 rounded-lg transition duration-300 border border-gray-600"
            disabled={isProcessing}
          >
            Cancel
          </button>
          <button
            onClick={handleBuy}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-mono font-semibold py-2 px-4 rounded-lg transition duration-300 shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50"
            disabled={isProcessing}
          >
            {isProcessing ? "Processing..." : "Confirm Purchase"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BuyShareModal;