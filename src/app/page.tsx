'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Star, Zap, Github, ExternalLink, BookOpen } from 'lucide-react';
import { useFreighterWallet } from '@/hooks/useFreighterWallet';
import { ToastProvider } from '@/components/Toast';
import WalletConnect from '@/components/WalletConnect';
import BalanceDisplay from '@/components/BalanceDisplay';
import SendTransaction from '@/components/SendTransaction';
import TransactionHistory from '@/components/TransactionHistory';
import NetworkStatus from '@/components/NetworkStatus';

// Starfield loads client-side only (canvas API)
const Starfield = dynamic(() => import('@/components/Starfield'), { ssr: false });

function DApp() {
  const wallet = useFreighterWallet();
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [sessionStats, setSessionStats] = useState({ txCount: 0, totalSent: 0 });

  const handleTransactionComplete = () => {
    setRefreshTrigger((n) => n + 1);
    setSessionStats((prev) => ({
      txCount: prev.txCount + 1,
      totalSent: prev.totalSent,
    }));
  };

  return (
    <div
      className="min-h-screen relative"
      style={{
        background: 'linear-gradient(160deg, #030712 0%, #050814 50%, #060a1a 100%)',
      }}
    >
      <Starfield />

      {/* Ambient glow orbs */}
      <div
        className="glow-orb"
        style={{
          width: 500,
          height: 500,
          background: '#4FC3F7',
          top: '-100px',
          right: '-100px',
        }}
      />
      <div
        className="glow-orb"
        style={{
          width: 400,
          height: 400,
          background: '#d4a843',
          bottom: '10%',
          left: '-80px',
        }}
      />
      <div
        className="glow-orb"
        style={{
          width: 300,
          height: 300,
          background: '#9575CD',
          top: '40%',
          right: '10%',
        }}
      />

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Network status bar */}
        <NetworkStatus />

        {/* Header */}
        <header className="px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo mark */}
            <div className="relative w-9 h-9">
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: 'linear-gradient(135deg, #d4a843, #b8861a)',
                  opacity: 0.9,
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Star size={16} fill="#030712" style={{ color: '#030712' }} />
              </div>
            </div>
            <div>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '22px',
                  fontWeight: 400,
                  letterSpacing: '0.02em',
                }}
                className="gold-text"
              >
                StellarPay
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Session stats */}
            {wallet.isConnected && sessionStats.txCount > 0 && (
              <div
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                style={{
                  background: 'rgba(34,197,94,0.08)',
                  border: '1px solid rgba(34,197,94,0.15)',
                }}
              >
                <span
                  style={{
                    fontSize: '11px',
                    color: 'rgba(134,239,172,0.8)',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {sessionStats.txCount} TX{sessionStats.txCount > 1 ? 's' : ''} this session
                </span>
              </div>
            )}
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
              style={{
                background: 'rgba(5,8,20,0.8)',
                border: '1px solid rgba(212,168,67,0.15)',
              }}
            >
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: '#4FC3F7', boxShadow: '0 0 6px #4FC3F7' }}
              />
              <span
                style={{
                  fontSize: '11px',
                  color: 'rgba(148,163,184,0.7)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                TESTNET
              </span>
            </div>
          </div>
        </header>

        {/* Hero section */}
        <section className="px-6 pt-8 pb-12 text-center">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
            style={{
              background: 'rgba(212,168,67,0.07)',
              border: '1px solid rgba(212,168,67,0.18)',
            }}
          >
            <Zap size={12} style={{ color: '#d4a843' }} />
            <span
              style={{
                fontSize: '12px',
                color: '#d4a843',
                fontFamily: 'var(--font-mono)',
                letterSpacing: '0.06em',
              }}
            >
              WHITE BELT CHALLENGE · STELLAR TESTNET
            </span>
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(36px, 6vw, 64px)',
              fontWeight: 300,
              lineHeight: 1.1,
              letterSpacing: '-0.5px',
              marginBottom: 16,
            }}
          >
            <span style={{ color: 'rgba(226,232,240,0.9)' }}>Send XLM</span>
            <br />
            <span className="gold-text" style={{ fontStyle: 'italic' }}>
              across the cosmos
            </span>
          </h1>

          <p
            style={{
              fontSize: '15px',
              color: 'rgba(148,163,184,0.65)',
              maxWidth: 420,
              margin: '0 auto',
              lineHeight: 1.6,
            }}
          >
            A premium payment dApp built on Stellar Testnet.
            Connect your Freighter wallet and send XLM instantly.
          </p>
        </section>

        {/* Main content grid */}
        <main className="flex-1 px-4 pb-16 max-w-5xl mx-auto w-full">
          {!wallet.isConnected ? (
            /* Not connected: centered connect card */
            <div className="max-w-md mx-auto">
              <WalletConnect
                publicKey={wallet.publicKey}
                isConnected={wallet.isConnected}
                isLoading={wallet.isLoading}
                error={wallet.error}
                network={wallet.network}
                freighterInstalled={wallet.freighterInstalled}
                onConnect={wallet.connect}
                onDisconnect={wallet.disconnect}
              />

              {/* Feature pills */}
              <div className="flex flex-wrap justify-center gap-2 mt-8">
                {[
                  '⚡ Instant Settlement',
                  '🔒 Non-custodial',
                  '💸 Near-zero Fees',
                  '🌐 Testnet Safe',
                  '📇 Contact Book',
                  '📊 Live Stats',
                ].map((f) => (
                  <div
                    key={f}
                    className="px-3 py-1.5 rounded-full"
                    style={{
                      background: 'rgba(5,8,20,0.7)',
                      border: '1px solid rgba(212,168,67,0.1)',
                      fontSize: '12px',
                      color: 'rgba(148,163,184,0.6)',
                    }}
                  >
                    {f}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Connected: full app layout */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Left column: wallet + balance */}
              <div className="lg:col-span-1 flex flex-col gap-4">
                <WalletConnect
                  publicKey={wallet.publicKey}
                  isConnected={wallet.isConnected}
                  isLoading={wallet.isLoading}
                  error={wallet.error}
                  network={wallet.network}
                  freighterInstalled={wallet.freighterInstalled}
                  onConnect={wallet.connect}
                  onDisconnect={wallet.disconnect}
                />

                <BalanceDisplay publicKey={wallet.publicKey!} />
              </div>

              {/* Right column: send + history */}
              <div className="lg:col-span-2 flex flex-col gap-4">
                <SendTransaction
                  publicKey={wallet.publicKey!}
                  onSign={wallet.signTransaction}
                  onTransactionComplete={handleTransactionComplete}
                />

                <TransactionHistory
                  publicKey={wallet.publicKey!}
                  refreshTrigger={refreshTrigger}
                />
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer
          className="border-t px-6 py-6"
          style={{ borderColor: 'rgba(212,168,67,0.08)' }}
        >
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <p
              style={{
                fontSize: '11px',
                color: 'rgba(148,163,184,0.3)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              STELLAR TESTNET · FOR DEVELOPMENT USE ONLY · NO REAL VALUE
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://developers.stellar.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1"
                style={{
                  fontSize: '11px',
                  color: 'rgba(148,163,184,0.4)',
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                }}
              >
                <BookOpen size={10} />
                Docs
              </a>
              <a
                href="https://stellar.expert/explorer/testnet"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1"
                style={{
                  fontSize: '11px',
                  color: 'rgba(148,163,184,0.4)',
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                }}
              >
                <ExternalLink size={10} />
                Explorer
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1"
                style={{
                  fontSize: '11px',
                  color: 'rgba(148,163,184,0.4)',
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                }}
              >
                <Github size={10} />
                GitHub
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <ToastProvider>
      <DApp />
    </ToastProvider>
  );
}
