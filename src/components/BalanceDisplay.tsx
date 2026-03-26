'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, Droplets, ExternalLink, TrendingUp } from 'lucide-react';
import { fetchBalance, fundTestnetAccount } from '@/lib/stellar';
import { useToast } from './Toast';

interface BalanceDisplayProps {
  publicKey: string;
}

// Animated counter hook
function useAnimatedNumber(target: number, duration = 800) {
  const [value, setValue] = useState(0);
  const rafRef = useRef<number>();
  const startRef = useRef(0);
  const fromRef = useRef(0);

  useEffect(() => {
    fromRef.current = value;
    startRef.current = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = fromRef.current + (target - fromRef.current) * eased;
      setValue(current);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  return value;
}

export default function BalanceDisplay({ publicKey }: BalanceDisplayProps) {
  const [balance, setBalance] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [funding, setFunding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const { addToast } = useToast();

  const balanceNum = balance ? parseFloat(balance) : 0;
  const animatedBalance = useAnimatedNumber(balanceNum);

  // Approximate USD value (hardcoded for testnet display purposes)
  const approxUSD = (balanceNum * 0.12).toFixed(2);

  const loadBalance = useCallback(async () => {
    if (!publicKey) return;
    setLoading(true);
    setError(null);
    try {
      const bal = await fetchBalance(publicKey);
      setBalance(bal);
      setLastRefreshed(new Date());
    } catch (err: any) {
      setError(err.message || 'Failed to load balance');
      setBalance(null);
    } finally {
      setLoading(false);
    }
  }, [publicKey]);

  useEffect(() => {
    loadBalance();
    const interval = setInterval(loadBalance, 30000);
    return () => clearInterval(interval);
  }, [loadBalance]);

  const handleFund = async () => {
    setFunding(true);
    try {
      const success = await fundTestnetAccount(publicKey);
      if (success) {
        addToast('success', 'Account Funded!', '10,000 XLM added via Friendbot');
        await loadBalance();
      } else {
        addToast('error', 'Funding Failed', 'Could not fund via Friendbot. Try again.');
      }
    } catch {
      addToast('error', 'Funding Failed', 'Network error. Try again.');
    } finally {
      setFunding(false);
    }
  };

  const formatBalance = (num: number) => {
    if (num >= 1000) {
      return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return num.toFixed(4);
  };

  return (
    <div className="glass-card p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <TrendingUp size={14} style={{ color: '#d4a843' }} />
          <h3
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '18px',
              color: 'rgba(226,232,240,0.9)',
            }}
          >
            Account Balance
          </h3>
        </div>
        <button
          onClick={loadBalance}
          disabled={loading}
          className="p-2 rounded-lg transition-all"
          style={{
            background: 'rgba(212,168,67,0.08)',
            border: '1px solid rgba(212,168,67,0.15)',
          }}
          title="Refresh balance"
        >
          <RefreshCw
            size={13}
            style={{
              color: '#d4a843',
              animation: loading ? 'spin 0.8s linear infinite' : 'none',
            }}
          />
        </button>
      </div>

      {/* Balance display */}
      <div className="text-center py-4">
        {loading && !balance ? (
          <div
            className="flex items-center justify-center gap-2"
            style={{ height: 80 }}
          >
            <div className="spinner" />
            <span style={{ color: 'rgba(148,163,184,0.6)', fontSize: '14px' }}>
              Loading...
            </span>
          </div>
        ) : error ? (
          <div>
            <p style={{ fontSize: '13px', color: '#fca5a5', marginBottom: 12 }}>
              {error}
            </p>
            <button
              onClick={handleFund}
              disabled={funding}
              className="btn-gold py-2 px-4 rounded-lg flex items-center gap-2 mx-auto text-sm"
              style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
            >
              <Droplets size={14} />
              {funding ? 'Funding...' : 'Fund with Friendbot'}
            </button>
          </div>
        ) : (
          <>
            {/* Animated balance */}
            <div className="flex items-end justify-center gap-2 mb-1">
              <span
                className="gold-text balance-counter"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '52px',
                  fontWeight: 300,
                  lineHeight: 1,
                  letterSpacing: '-1px',
                }}
              >
                {formatBalance(animatedBalance)}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '16px',
                  color: 'rgba(212,168,67,0.6)',
                  marginBottom: '8px',
                  letterSpacing: '0.05em',
                }}
              >
                XLM
              </span>
            </div>

            {/* USD estimate */}
            <p
              style={{
                fontSize: '13px',
                color: 'rgba(148,163,184,0.5)',
                fontFamily: 'var(--font-mono)',
                marginBottom: 4,
              }}
            >
              ≈ ${approxUSD} USD
            </p>

            {/* Balance bar visualization */}
            <div className="relative mt-4 mb-3">
              <div
                className="h-1 rounded-full"
                style={{ background: 'rgba(212,168,67,0.1)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{
                    width: `${Math.min((balanceNum / 10000) * 100, 100)}%`,
                    background:
                      'linear-gradient(90deg, #b8861a, #d4a843, #f0cc7a)',
                    boxShadow: '0 0 8px rgba(212,168,67,0.4)',
                  }}
                />
              </div>
              <div
                className="flex justify-between mt-1"
                style={{
                  fontSize: '9px',
                  color: 'rgba(148,163,184,0.25)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <span>0</span>
                <span>10,000 XLM</span>
              </div>
            </div>

            {lastRefreshed && (
              <p
                style={{
                  fontSize: '11px',
                  color: 'rgba(148,163,184,0.4)',
                  marginTop: 8,
                }}
              >
                Refreshed {lastRefreshed.toLocaleTimeString()}
              </p>
            )}
          </>
        )}
      </div>

      <div className="gold-divider" />

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={handleFund}
          disabled={funding || loading}
          className="btn-outline flex-1 py-2 rounded-lg flex items-center justify-center gap-2"
          style={{ fontSize: '12px', fontFamily: 'var(--font-body)' }}
        >
          <Droplets size={12} />
          {funding ? 'Funding...' : 'Get Test XLM'}
        </button>
        <a
          href={`https://stellar.expert/explorer/testnet/account/${publicKey}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline flex-1 py-2 rounded-lg flex items-center justify-center gap-2"
          style={{
            fontSize: '12px',
            fontFamily: 'var(--font-body)',
            color: '#d4a843',
            textDecoration: 'none',
          }}
        >
          <ExternalLink size={12} />
          Explorer
        </a>
      </div>
    </div>
  );
}
