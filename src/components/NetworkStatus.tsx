'use client';

import { useState, useEffect } from 'react';

interface NetworkStats {
  latestLedger: number;
  protocolVersion: number;
  baseFee: number;
}

export default function NetworkStatus() {
  const [stats, setStats] = useState<NetworkStats | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('https://horizon-testnet.stellar.org/fee_stats');
        const feeData = await res.json();

        const ledgerRes = await fetch('https://horizon-testnet.stellar.org/ledgers?order=desc&limit=1');
        const ledgerData = await ledgerRes.json();
        const latestLedger = ledgerData._embedded?.records?.[0];

        setStats({
          latestLedger: latestLedger?.sequence || 0,
          protocolVersion: latestLedger?.protocol_version || 0,
          baseFee: parseInt(feeData.last_ledger_base_fee || '100', 10),
        });
      } catch {
        // silently fail
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 15000);
    return () => clearInterval(interval);
  }, []);

  if (!stats) return null;

  return (
    <div className="network-bar">
      <div className="network-stat">
        <div className="live-dot" />
        <span className="network-stat-label">TESTNET</span>
      </div>
      <div className="network-stat">
        <span className="network-stat-label">LEDGER</span>
        <span className="network-stat-value">#{stats.latestLedger.toLocaleString()}</span>
      </div>
      <div className="network-stat">
        <span className="network-stat-label">PROTOCOL</span>
        <span className="network-stat-value">v{stats.protocolVersion}</span>
      </div>
      <div className="network-stat">
        <span className="network-stat-label">BASE FEE</span>
        <span className="network-stat-value">{stats.baseFee} stroops</span>
      </div>
    </div>
  );
}
