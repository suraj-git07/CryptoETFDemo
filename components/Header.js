import React from "react";
import Image from 'next/image';

const Header = () => {
  return (
    <header className="bg-gray-800 border-b border-indigo-500/30 shadow-lg p-4">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/30">
          {/* logo */}
            <Image
              src="/currency.png" 
              alt="Description"
              width={24}
              height={24}
            />
          </div>
          <h1 className="text-2xl font-bold font-mono text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
            Crypto ETF
          </h1>
        </div>

      </div>
    </header>
  );
};

export default Header;