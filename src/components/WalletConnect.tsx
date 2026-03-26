'use client';

import { useState } from 'react';
import { Wallet, LogOut, ExternalLink, Copy, CheckCircle, AlertCircle, QrCode } from 'lucide-react';
import { shortenAddress } from '@/lib/stellar';
import QRCodeModal from './QRCode';

interface WalletConnectProps {
  publicKey: string | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  network: string | null;
  freighterInstalled: boolean | null;
  onConnect: () => void;
  onDisconnect: () => void;
}

export default function WalletConnect({
  publicKey,
  isConnected,
  isLoading,
  error,
  network,
  freighterInstalled,
  onConnect,
  onDisconnect,
}: WalletConnectProps) {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState(false);

  const copyAddress = async () => {
    if (!publicKey) return;
    await navigator.clipboard.writeText(publicKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isConnected) {
    return (
      <div className="glass-card-bright p-6 animate-slide-up">
        <div className="flex items-center gap-3 mb-4">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{
              background: 'rgba(212,168,67,0.15)',
              border: '1px solid rgba(212,168,67,0.3)',
            }}
          >
            <Wallet size={18} style={{ color: '#d4a843' }} />
          </div>
          <div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '20px',
                color: '#f0cc7a',
                lineHeight: 1.2,
              }}
            >
              Connect Wallet
            </h2>
            <p style={{ fontSize: '12px', color: 'rgba(148,163,184,0.7)', marginTop: 2 }}>
              Freighter · Stellar Testnet
            </p>
          </div>
        </div>

        {freighterInstalled === false && (
          <div
            className="mb-4 p-3 rounded-lg flex items-start gap-2"
            style={{
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.2)',
            }}
          >
            <AlertCircle
              size={14}
              style={{ color: '#fca5a5', marginTop: 2, flexShrink: 0 }}
            />
            <div>
              <p style={{ fontSize: '12px', color: '#fca5a5', marginBottom: 4 }}>
                Freighter wallet not detected
              </p>
              <a
                href="https://www.freighter.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1"
                style={{ fontSize: '12px', color: '#4FC3F7', textDecoration: 'none' }}
              >
                Install Freighter <ExternalLink size={10} />
              </a>
            </div>
          </div>
        )}

        {error && (
          <div
            className="mb-4 p-3 rounded-lg"
            style={{
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.2)',
            }}
          >
            <p style={{ fontSize: '12px', color: '#fca5a5' }}>{error}</p>
          </div>
        )}

        <button
          onClick={onConnect}
          disabled={isLoading || freighterInstalled === false}
          className="btn-gold w-full py-3 rounded-xl flex items-center justify-center gap-2"
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
            letterSpacing: '0.02em',
          }}
        >
          {isLoading ? (
            <>
              <div className="spinner" style={{ width: 16, height: 16 }} />
              <span className="pulse-ripple" style={{ display: 'inline' }}>
                Connecting...
              </span>
            </>
          ) : (
            <>
              <Wallet size={16} />
              Connect Freighter
            </>
          )}
        </button>

        <p
          style={{
            fontSize: '11px',
            color: 'rgba(148,163,184,0.4)',
            textAlign: 'center',
            marginTop: 12,
          }}
        >
          Make sure you are on Stellar Testnet in Freighter
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="glass-card-bright p-5 animate-fade-in">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div
              className="w-2 h-2 rounded-full"
              style={{ background: '#4ade80', boxShadow: '0 0 8px #4ade80' }}
            />
            <span
              style={{
                fontSize: '12px',
                color: '#86efac',
                fontFamily: 'var(--font-mono)',
              }}
            >
              Connected
            </span>
          </div>
          <div className="badge-pending">{network || 'TESTNET'}</div>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <div
            className="address-chip flex-1"
            onClick={copyAddress}
            style={{ cursor: 'pointer' }}
          >
            <span>{publicKey ? shortenAddress(publicKey, 10) : ''}</span>
          </div>
          <button
            onClick={copyAddress}
            className="p-2 rounded-lg transition-all"
            style={{
              background: 'rgba(79,195,247,0.08)',
              border: '1px solid rgba(79,195,247,0.15)',
            }}
            title="Copy address"
          >
            {copied ? (
              <CheckCircle size={14} style={{ color: '#4ade80' }} />
            ) : (
              <Copy size={14} style={{ color: '#4FC3F7' }} />
            )}
          </button>
          <button
            onClick={() => setShowQR(true)}
            className="p-2 rounded-lg transition-all"
            style={{
              background: 'rgba(212,168,67,0.08)',
              border: '1px solid rgba(212,168,67,0.15)',
            }}
            title="Show QR code"
          >
            <QrCode size={14} style={{ color: '#d4a843' }} />
          </button>
          <a
            href={`https://stellar.expert/explorer/testnet/account/${publicKey}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg transition-all"
            style={{
              background: 'rgba(79,195,247,0.08)',
              border: '1px solid rgba(79,195,247,0.15)',
              display: 'flex',
              alignItems: 'center',
            }}
            title="View on explorer"
          >
            <ExternalLink size={14} style={{ color: '#4FC3F7' }} />
          </a>
        </div>

        {/* Disconnect with confirmation */}
        {showDisconnectConfirm ? (
          <div className="flex gap-2 animate-fade-in">
            <button
              onClick={() => {
                onDisconnect();
                setShowDisconnectConfirm(false);
              }}
              className="flex-1 py-2 rounded-lg flex items-center justify-center gap-2"
              style={{
                background: 'rgba(239,68,68,0.12)',
                border: '1px solid rgba(239,68,68,0.3)',
                color: '#fca5a5',
                fontFamily: 'var(--font-body)',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              <LogOut size={12} />
              Confirm
            </button>
            <button
              onClick={() => setShowDisconnectConfirm(false)}
              className="btn-outline flex-1 py-2 rounded-lg"
              style={{ fontSize: '12px', fontFamily: 'var(--font-body)' }}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowDisconnectConfirm(true)}
            className="btn-outline w-full py-2 rounded-lg flex items-center justify-center gap-2 text-sm"
            style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
          >
            <LogOut size={13} />
            Disconnect
          </button>
        )}
      </div>

      <QRCodeModal
        isOpen={showQR}
        onClose={() => setShowQR(false)}
        address={publicKey || ''}
      />
    </>
  );
}
