'use client';

import { useState, useEffect, useCallback } from 'react';
import { Clock, ArrowUpRight, ArrowDownLeft, ExternalLink, ChevronDown, Loader2 } from 'lucide-react';
import { fetchRecentTransactions, getExplorerUrl, shortenAddress } from '@/lib/stellar';

interface TransactionHistoryProps {
  publicKey: string;
  refreshTrigger?: number;
}

type FilterType = 'all' | 'sent' | 'received';

function timeAgo(isoStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(isoStr).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function TransactionHistory({ publicKey, refreshTrigger }: TransactionHistoryProps) {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [limit, setLimit] = useState(8);

  const loadTransactions = useCallback(async (count: number) => {
    setLoading(true);
    try {
      const txs = await fetchRecentTransactions(publicKey, count);
      setTransactions(txs);
    } catch {
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, [publicKey]);

  useEffect(() => {
    setLimit(8);
    loadTransactions(8);
  }, [publicKey, refreshTrigger, loadTransactions]);

  const handleLoadMore = async () => {
    const newLimit = limit + 8;
    setLoadingMore(true);
    try {
      const txs = await fetchRecentTransactions(publicKey, newLimit);
      setTransactions(txs);
      setLimit(newLimit);
    } catch {
      // keep current
    } finally {
      setLoadingMore(false);
    }
  };

  const isOutgoing = (tx: any) => tx.from === publicKey;

  const filtered = transactions.filter((tx) => {
    if (filter === 'sent') return isOutgoing(tx);
    if (filter === 'received') return !isOutgoing(tx);
    return true;
  });

  return (
    <div className="glass-card p-5 animate-slide-up" style={{ animationDelay: '0.3s' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock size={14} style={{ color: '#d4a843' }} />
          <h3
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '17px',
              color: 'rgba(226,232,240,0.85)',
            }}
          >
            Recent Activity
          </h3>
        </div>
        <span
          style={{
            fontSize: '10px',
            color: 'rgba(148,163,184,0.4)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {transactions.length} ops
        </span>
      </div>

      {/* Filter tabs */}
      <div className="filter-tabs mb-4">
        {([
          { key: 'all', label: 'All' },
          { key: 'sent', label: 'Sent' },
          { key: 'received', label: 'Received' },
        ] as { key: FilterType; label: string }[]).map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`filter-tab ${filter === f.key ? 'filter-tab-active' : ''}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-6 gap-2">
          <div className="spinner" />
          <span style={{ fontSize: '13px', color: 'rgba(148,163,184,0.5)' }}>
            Loading...
          </span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-6">
          <p style={{ fontSize: '13px', color: 'rgba(148,163,184,0.4)' }}>
            {filter === 'all'
              ? 'No transactions yet'
              : `No ${filter} transactions`}
          </p>
          <p
            style={{
              fontSize: '11px',
              color: 'rgba(148,163,184,0.3)',
              marginTop: 4,
            }}
          >
            {filter === 'all'
              ? 'Send your first transaction above'
              : 'Try changing the filter'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((tx) => {
            const out = isOutgoing(tx);
            const isExpanded = expandedId === tx.id;

            return (
              <div key={tx.id}>
                <div
                  className="flex items-center gap-3 p-3 rounded-lg transition-all"
                  style={{
                    background: isExpanded
                      ? 'rgba(255,255,255,0.04)'
                      : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${
                      isExpanded
                        ? 'rgba(212,168,67,0.15)'
                        : 'rgba(255,255,255,0.04)'
                    }`,
                    cursor: 'pointer',
                  }}
                  onClick={() => setExpandedId(isExpanded ? null : tx.id)}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      background: out
                        ? 'rgba(239,68,68,0.1)'
                        : 'rgba(34,197,94,0.1)',
                      border: `1px solid ${
                        out ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'
                      }`,
                    }}
                  >
                    {out ? (
                      <ArrowUpRight size={12} style={{ color: '#f87171' }} />
                    ) : (
                      <ArrowDownLeft size={12} style={{ color: '#4ade80' }} />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        style={{
                          fontSize: '12px',
                          color: 'rgba(226,232,240,0.8)',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        {out
                          ? `→ ${shortenAddress(tx.to, 5)}`
                          : `← ${shortenAddress(tx.from, 5)}`}
                      </span>
                      {tx.amount && (
                        <span
                          style={{
                            fontSize: '12px',
                            color: out ? '#f87171' : '#4ade80',
                            fontFamily: 'var(--font-mono)',
                            marginLeft: 'auto',
                            flexShrink: 0,
                          }}
                        >
                          {out ? '-' : '+'}
                          {parseFloat(tx.amount).toFixed(2)} XLM
                        </span>
                      )}
                    </div>
                    <p
                      style={{
                        fontSize: '10px',
                        color: 'rgba(148,163,184,0.4)',
                        marginTop: 2,
                      }}
                    >
                      {timeAgo(tx.createdAt)}
                    </p>
                  </div>

                  <ChevronDown
                    size={12}
                    style={{
                      color: 'rgba(148,163,184,0.3)',
                      transition: 'transform 0.2s ease',
                      transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)',
                      flexShrink: 0,
                    }}
                  />
                </div>

                {/* Expanded detail */}
                <div
                  className={`tx-expand ${isExpanded ? 'tx-expand-open' : ''}`}
                >
                  {isExpanded && (
                    <div
                      className="p-3 rounded-b-lg animate-fade-in"
                      style={{
                        background: 'rgba(255,255,255,0.02)',
                        borderLeft: '1px solid rgba(212,168,67,0.1)',
                        borderRight: '1px solid rgba(212,168,67,0.1)',
                        borderBottom: '1px solid rgba(212,168,67,0.1)',
                        fontSize: '11px',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      <div className="flex justify-between mb-2">
                        <span style={{ color: 'rgba(148,163,184,0.4)' }}>
                          Type
                        </span>
                        <span style={{ color: 'rgba(226,232,240,0.7)' }}>
                          {tx.type}
                        </span>
                      </div>
                      <div className="flex justify-between mb-2">
                        <span style={{ color: 'rgba(148,163,184,0.4)' }}>
                          From
                        </span>
                        <span style={{ color: '#4FC3F7' }}>
                          {shortenAddress(tx.from, 6)}
                        </span>
                      </div>
                      <div className="flex justify-between mb-2">
                        <span style={{ color: 'rgba(148,163,184,0.4)' }}>
                          To
                        </span>
                        <span style={{ color: '#4FC3F7' }}>
                          {shortenAddress(tx.to, 6)}
                        </span>
                      </div>
                      <div className="flex justify-between mb-2">
                        <span style={{ color: 'rgba(148,163,184,0.4)' }}>
                          Date
                        </span>
                        <span style={{ color: 'rgba(226,232,240,0.7)' }}>
                          {new Date(tx.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <a
                        href={`https://stellar.expert/explorer/testnet/op/${tx.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1 mt-2 py-1.5 rounded-md"
                        style={{
                          background: 'rgba(79,195,247,0.06)',
                          border: '1px solid rgba(79,195,247,0.12)',
                          color: '#4FC3F7',
                          textDecoration: 'none',
                          fontSize: '10px',
                        }}
                      >
                        <ExternalLink size={10} />
                        View on Stellar Expert
                      </a>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Load more */}
      {filtered.length > 0 && transactions.length >= limit && (
        <button
          onClick={handleLoadMore}
          disabled={loadingMore}
          className="btn-outline w-full py-2 rounded-lg flex items-center justify-center gap-2 mt-3"
          style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}
        >
          {loadingMore ? (
            <>
              <Loader2
                size={12}
                style={{ animation: 'spin 0.8s linear infinite' }}
              />
              Loading...
            </>
          ) : (
            'Load More'
          )}
        </button>
      )}
    </div>
  );
}
