# 🌟 StellarPay — White Belt dApp

A **premium-grade** payment dApp built on the **Stellar Testnet** for the Stellar Frontend Challenge (Level 1 – White Belt).

## 📸 Screenshots

### Landing Page
![StellarPay Landing](./screenshots/landing-page.png)

### Wallet Connected & Balance Displayed
![Wallet Connected + Balance](./screenshots/wallet-connected.png)

### Successful Testnet Transaction & Result
![Transaction Success](./screenshots/transaction-success.png)

## ✨ Features

| Feature | Status |
|---------|--------|
| Freighter wallet connect / disconnect | ✅ |
| XLM balance fetch & animated display | ✅ |
| Send XLM transactions on testnet | ✅ |
| Transaction success / failure feedback | ✅ |
| Transaction hash & ledger number | ✅ |
| Stellar Expert explorer links | ✅ |
| Testnet Friendbot funding | ✅ |
| Recent transaction history | ✅ |
| **Contact Book** (save addresses) | ✅ |
| **QR Code Receive** modal | ✅ |
| **Live Network Status** bar | ✅ |
| **Toast Notifications** system | ✅ |
| **Confetti** on success | ✅ |
| **3-Step Progress** indicator | ✅ |
| **Animated Balance Counter** | ✅ |
| **Transaction Filters** (All/Sent/Received) | ✅ |
| **Click-to-expand** transaction details | ✅ |
| **Parallax Starfield** with shooting stars | ✅ |
| **Disconnect Confirmation** dialog | ✅ |
| **Session Statistics** counter | ✅ |
| Auto-balance refresh (30s) | ✅ |
| Open Graph & Twitter Card SEO | ✅ |

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + custom CSS design system
- **Wallet**: Freighter via `@stellar/freighter-api`
- **Blockchain**: `@stellar/stellar-sdk` (Testnet)
- **Icons**: Lucide React
- **Zero extra dependencies** for QR, confetti, toast, animations

## 🚀 Setup & Running Locally

### Prerequisites

1. **Node.js** v18 or higher
2. **Freighter Wallet** browser extension — [Install here](https://www.freighter.app/)
3. Set Freighter to **Testnet** in its network settings

### Installation

```bash
# Clone the repository
git clone https://github.com/ps910/stellar-payment-dapp.git
cd stellar-payment-dapp

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## 📖 How to Use

1. **Install Freighter** — Download from [freighter.app](https://www.freighter.app/) and create/import a wallet
2. **Switch to Testnet** — In Freighter settings, select "Test Net"
3. **Connect** — Click "Connect Freighter" and approve the connection request
4. **Fund your wallet** — Click "Get Test XLM" to receive 10,000 test XLM via Friendbot
5. **Save contacts** — Click the Contact Book icon to save frequently used addresses
6. **Send XLM** — Enter a destination address, amount, and optional memo, then click "Send XLM"
7. **Watch progress** — See the 3-step indicator: Build → Sign → Submit
8. **Celebrate** — Confetti bursts on successful transactions 🎉
9. **Receive XLM** — Click the QR icon to share your address
10. **Track history** — Filter transactions by All/Sent/Received and expand for details

## 🏗️ Project Structure

```
src/
├── app/
│   ├── globals.css              # Premium design system & animations
│   ├── layout.tsx               # Root layout with SEO metadata
│   └── page.tsx                 # Main app with Toast provider
├── components/
│   ├── Starfield.tsx            # 3-layer parallax canvas with shooting stars
│   ├── WalletConnect.tsx        # Connect/disconnect with QR receive
│   ├── BalanceDisplay.tsx       # Animated counter with USD estimate
│   ├── SendTransaction.tsx      # Step-progress send flow with confetti
│   ├── TransactionHistory.tsx   # Filtered history with expand details
│   ├── Toast.tsx                # Global toast notification system
│   ├── NetworkStatus.tsx        # Live Stellar network stats bar
│   ├── ContactBook.tsx          # Address book with CRUD operations
│   ├── QRCode.tsx               # QR code receive modal
│   └── Confetti.tsx             # Celebration particle burst
├── hooks/
│   └── useFreighterWallet.ts    # Freighter wallet state & actions
└── lib/
    └── stellar.ts               # Stellar SDK utilities & API calls
```

## 🔑 Key Implementation Details

### Wallet Integration
Uses `@stellar/freighter-api` functions (`requestAccess`, `isConnected`, `signTransaction`) for connection, persisting the public key in `localStorage` for session restoration. Network is validated against TESTNET. Disconnect requires confirmation.

### Balance Fetching
Queries the Stellar Testnet Horizon API via `server.loadAccount()`, extracts the `native` (XLM) asset balance, displays an animated count-up counter, and auto-refreshes every 30 seconds.

### Transaction Flow
1. **Build**: `TransactionBuilder` constructs the operation (payment or `createAccount` for new accounts)
2. **Sign**: Freighter's `signTransaction()` with `networkPassphrase: 'Test SDF Network ; September 2015'`
3. **Submit**: `server.submitTransaction()` broadcasts the signed XDR
4. **Feedback**: Transaction hash + ledger number displayed, confetti burst, toast notification, and direct link to Stellar Expert

### Error Handling
- Invalid public key format caught before submission
- Friendbot auto-funding for unfunded accounts
- User rejection from Freighter handled gracefully
- Network errors surfaced with actionable toast notifications

### Contact Book
- Save frequently used addresses with nicknames
- Stored in `localStorage` for persistence
- Quick-select from the send form
- Add/edit/delete contacts with validated addresses

## 📄 License

MIT

---

Built with ☀️ for the [Stellar Frontend Challenge](https://stellar.org)
