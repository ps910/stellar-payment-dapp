import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'StellarPay — Testnet Payment dApp',
  description:
    'Send XLM on Stellar Testnet with ease. Connect your Freighter wallet, manage contacts, and make instant payments with beautiful real-time feedback.',
  keywords: 'Stellar, XLM, blockchain, payments, testnet, Freighter, dApp, crypto, wallet',
  authors: [{ name: 'StellarPay' }],
  openGraph: {
    title: 'StellarPay — Send XLM Across the Cosmos',
    description:
      'A premium payment dApp on Stellar Testnet. Connect Freighter, send XLM, and track transactions in real-time.',
    type: 'website',
    siteName: 'StellarPay',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'StellarPay — Testnet Payment dApp',
    description:
      'Send XLM on Stellar Testnet with a premium, animated UI. Built for the Stellar White Belt Challenge.',
  },
  other: {
    'theme-color': '#030712',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>✦</text></svg>" />
      </head>
      <body>{children}</body>
    </html>
  );
}
