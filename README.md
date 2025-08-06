# Crypto ETF Dashboard

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-12.2.3-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18.2.0-blue)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.17-38B2AC)](https://tailwindcss.com/)

A modern, responsive cryptocurrency Exchange Traded Fund (ETF) dashboard built with Next.js and smart contract integration. This application demonstrates a decentralized investment platform where users can invest in diversified crypto portfolios through blockchain technology.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Usage](#usage)
- [Smart Contracts](#smart-contracts)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Contributing](#contributing)
- [License](#license)
- [Disclaimer](#disclaimer)

## 🔍 Overview

The Crypto ETF Dashboard is a decentralized application (dApp) that allows users to invest in cryptocurrency portfolios through smart contracts. The platform features:

- **Portfolio Management**: Diversified crypto investment bundles
- **Real-time Data**: Live cryptocurrency prices and performance metrics
- **Blockchain Integration**: Smart contract-based transactions on Ethereum Sepolia testnet
- **Responsive Design**: Optimized for desktop and mobile devices

## ✨ Features

### Core Functionality
- 🏦 **ETF Investment**: Purchase shares in diversified cryptocurrency portfolios
- 📊 **Real-time Portfolio Tracking**: View current holdings and performance
- 💰 **Multi-token Support**: USDT, WBTC, and PEPE token integration
- 🔗 **Web3 Integration**: MetaMask wallet connectivity
- 📱 **Responsive UI**: Mobile-first design approach

### Investment Features
- **Dynamic Allocation**: Configurable token ratios (USDT: 50%, WBTC: 30%, PEPE: 20%)
- **Share-based System**: Proportional ownership tracking
- **Transaction History**: Complete investment activity log
- **Real-time Pricing**: Live cryptocurrency market data integration

## � Technology Stack

### Frontend
- **[Next.js](https://nextjs.org/)** (v12.2.3) - React framework with SSR capabilities
- **[React](https://reactjs.org/)** (v18.2.0) - UI component library
- **[Tailwind CSS](https://tailwindcss.com/)** (v3.4.17) - Utility-first CSS framework
- **[Chart.js](https://www.chartjs.org/)** (v3.7.1) - Data visualization

### Blockchain & Web3
- **[Ethers.js](https://ethers.org/)** (v5.7.2) - Ethereum library for Web3 interactions
- **[Solidity](https://soliditylang.org/)** (v0.8.22) - Smart contract development
- **[OpenZeppelin](https://openzeppelin.com/)** - Secure smart contract standards

### Development Tools
- **[ESLint](https://eslint.org/)** - Code linting and formatting
- **[PostCSS](https://postcss.org/)** - CSS processing
- **[Axios](https://axios-http.com/)** - HTTP client for API requests

## 📋 Prerequisites

Before running this application, ensure you have the following installed:

- **Node.js** (v16.0 or higher)
- **npm** or **yarn** package manager
- **MetaMask** browser extension
- **Git** for version control

### Network Configuration
- **Ethereum Sepolia Testnet** access
- **Test ETH** for transaction fees
- **Test tokens** (USDT, WBTC, PEPE) for testing

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/crypto-etf-dashboard.git
   cd crypto-etf-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Environment configuration**
   ```bash
   cp .env.example .env.local
   ```
   
   Configure your environment variables:
   ```env
   NEXT_PUBLIC_COINGECKO_API_KEY=your_coingecko_api_key
   NEXT_PUBLIC_NETWORK_NAME=sepolia
   NEXT_PUBLIC_CONTRACT_ADDRESS=0xEc53D2CE72304F587059510408F115475C81562B
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

   Access the application at `http://localhost:3000`

## 🔧 Usage

### Getting Started

1. **Connect Your Wallet**
   - Install MetaMask browser extension
   - Switch to Sepolia testnet
   - Connect your wallet to the application

2. **Acquire Test Tokens**
   - Get Sepolia ETH from a faucet
   - Acquire test USDT tokens for investments

3. **Invest in ETF**
   - Navigate to the ETF dashboard
   - Enter your desired investment amount
   - Confirm the transaction in MetaMask

4. **Monitor Your Portfolio**
   - View your share allocation
   - Track real-time portfolio performance
   - Access transaction history

### Wallet Configuration

Add Sepolia testnet to MetaMask:
- **Network Name**: Sepolia Test Network
- **RPC URL**: `https://sepolia.infura.io/v3/YOUR_KEY`
- **Chain ID**: 11155111
- **Currency Symbol**: SEP ETH

## 🔗 Smart Contracts

### CryptoETF Contract
**Address**: `0xEc53D2CE72304F587059510408F115475C81562B` (Sepolia)

The main ETF contract handles:
- Share issuance and redemption
- Token allocation management
- Portfolio rebalancing
- User investment tracking

### Token Contracts
- **TestUSDT**: `0x17101ff87474ada18EFA4225b8a2B7Ae65cC97F6`
- **TestWBTC**: Contract address for wrapped Bitcoin
- **TestPEPE**: Contract address for PEPE token

### Contract Features
- **ERC20 Compliance**: Standard token interface
- **Ownership Controls**: Admin functions for contract management
- **Reentrancy Protection**: Security against common attacks
- **Event Logging**: Comprehensive transaction tracking

## 📁 Project Structure

```
crypto-etf-dashboard/
├── components/           # React components
│   ├── Header.js        # Navigation header
│   ├── index.js         # Component exports
│   └── ETF/             # ETF-specific components
│       ├── BuyShareModal.js
│       └── TransactionReceiptModal.js
├── contracts/           # Smart contracts
│   └── ETF/
│       ├── ZebraETF.sol # Main ETF contract
│       ├── TestUSDT.sol # Test USDT token
│       ├── TestWBTC.sol # Test WBTC token
│       └── TestPEPE.sol # Test PEPE token
├── pages/               # Next.js pages
│   ├── _app.js         # App configuration
│   ├── index.js        # Home page
│   ├── ETFs.js         # ETF dashboard
│   └── api/            # API routes
├── public/             # Static assets
├── styles/             # CSS styles
├── utils/              # Utility functions
│   └── ZebraETFABI.json # Contract ABI
└── package.json        # Dependencies
```

## 🔌 API Reference

### Internal APIs

#### `/api/addShares`
Add shares to user's portfolio
- **Method**: POST
- **Body**: `{ address, shares }`

#### `/api/getOwnerAddress`
Retrieve contract owner address
- **Method**: GET
- **Response**: `{ ownerAddress }`

### External APIs

#### CoinGecko API
Real-time cryptocurrency pricing data
- **Endpoint**: `https://api.coingecko.com/api/v3/`
- **Rate Limit**: 50 calls/minute (free tier)

## 🧪 Testing

Run the test suite:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## 🔒 Security Considerations

- **Smart Contract Auditing**: Contracts should be professionally audited before mainnet deployment
- **Private Key Management**: Never commit private keys or mnemonics
- **Environment Variables**: Use secure environment variable management
- **HTTPS**: Always use HTTPS in production environments
- **Input Validation**: All user inputs are validated both client and server-side

## 🚀 Deployment

### Prerequisites
- Vercel, Netlify, or similar hosting platform account
- Environment variables configured in hosting platform

### Deploy to Vercel

1. **Connect your repository**
   ```bash
   npx vercel
   ```

2. **Configure environment variables**
   - Add all required environment variables in Vercel dashboard

3. **Deploy**
   ```bash
   vercel --prod
   ```

### Build for Production

```bash
# Create optimized production build
npm run build

# Start production server locally
npm start
```

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

### Development Guidelines
- Follow the existing code style
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## ⚠️ Disclaimer

**IMPORTANT NOTICE**: This application is for **educational and demonstration purposes only**.

- **No Financial Advice**: This platform does not provide financial, investment, or legal advice
- **Testnet Only**: Currently deployed on Ethereum Sepolia testnet with test tokens
- **No Real Value**: Test tokens have no monetary value
- **Risk Warning**: Cryptocurrency investments carry significant risks
- **Due Diligence**: Always conduct thorough research before making investment decisions

By using this application, you acknowledge that you understand these limitations and use it at your own risk.



**Built with ❤️ for the DeFi community**
