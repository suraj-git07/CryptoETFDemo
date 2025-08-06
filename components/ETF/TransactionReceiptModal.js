import React from "react";

const TransactionReceiptModal = ({ isOpen, onClose, receipt }) => {
  if (!isOpen || !receipt) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-indigo-500 rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-2xl font-bold font-mono text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">Transaction Receipt</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-200"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {receipt.status === "success" ? (
            <div className="space-y-4">
              <div className="bg-indigo-900/30 p-4 rounded-lg border border-green-500/30">
                <div className="flex items-center">
                  <svg className="h-6 w-6 text-green-500 mr-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <p className="text-green-400 font-medium font-mono">Transaction Successful</p>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-300 mb-1 font-mono">Transaction Hash</h4>
                <p className="text-sm text-gray-400 break-all bg-gray-700/30 p-2 rounded-lg border border-indigo-500/20 font-mono">
                  {receipt.transactionHash}
                </p>
              </div>

              <div>
                <h4 className="font-medium text-gray-300 mb-1 font-mono">Purchase Details</h4>
                <ul className="text-sm space-y-2 font-mono">
                  <li className="flex justify-between">
                    <span className="text-gray-400">Number of Shares:</span>
                    <span className="font-medium text-gray-200">{receipt.numberOfShares}</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-gray-400">Total USDT:</span>
                    <span className="font-medium text-gray-200">{receipt.totalUSDT} USDT</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-gray-400">Fee:</span>
                    <span className="font-medium text-gray-200">{receipt.allocation?.fee || "1"} USDT</span>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-gray-300 mb-1 font-mono">Token Allocation</h4>
                <ul className="text-sm space-y-2 bg-gray-700/30 p-3 rounded-lg border border-indigo-500/20 font-mono">
                  <li className="flex justify-between">
                    <span className="text-gray-400">USDT:</span>
                    <span className="font-medium text-gray-200">{receipt.allocation?.usdt || "0"}</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-gray-400">PEPE:</span>
                    <span className="font-medium text-gray-200">{receipt.allocation?.pepe || "0"}</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-gray-400">WBTC:</span>
                    <span className="font-medium text-gray-200">{receipt.allocation?.wbtc || "0"}</span>
                  </li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-red-900/20 p-4 rounded-lg border border-red-500/30">
                <div className="flex items-center">
                  <svg className="h-6 w-6 text-red-500 mr-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  <p className="text-red-400 font-medium font-mono">Transaction Failed</p>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-300 mb-1 font-mono">Error Message</h4>
                <p className="text-sm text-red-400 bg-red-900/20 p-3 rounded-lg border border-red-500/20 font-mono">
                  {receipt.error}
                </p>
              </div>

              <div>
                <h4 className="font-medium text-gray-300 mb-1 font-mono">Attempted Purchase</h4>
                <ul className="text-sm space-y-2 font-mono">
                  <li className="flex justify-between">
                    <span className="text-gray-400">Number of Shares:</span>
                    <span className="font-medium text-gray-200">{receipt.numberOfShares}</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-gray-400">Total USDT:</span>
                    <span className="font-medium text-gray-200">{receipt.totalUSDT} USDT</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full mt-6 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-mono font-semibold py-2 px-4 rounded-lg transition duration-300 shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionReceiptModal;