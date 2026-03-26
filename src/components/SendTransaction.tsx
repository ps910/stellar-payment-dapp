'use client';

import { useState } from 'react';
import {
  Send,
  CheckCircle,
  XCircle,
  ExternalLink,
  ArrowRight,
  AlertCircle,
  BookUser,
  Check,
} from 'lucide-react';
import {
  buildPaymentTransaction,
  submitTransaction,
  isValidPublicKey,
  getExplorerUrl,
  shortenAddress,
} from '@/lib/stellar';
import { useToast } from './Toast';
import ContactBook from './ContactBook';
import Confetti from './Confetti';

interface SendTransactionProps {
  publicKey: string;
  onSign: (xdr: string) => Promise<string>;
  onTransactionComplete?: () => void;
}

type TxStatus = 'idle' | 'building' | 'signing' | 'submitting' | 'success' | 'error';

interface TxResult {
  hash: string;
  ledger?: number;
}

const STEPS = [
  { key: 'building', label: 'Build' },
  { key: 'signing', label: 'Sign' },
  { key: 'submitting', label: 'Submit' },
];

function StepProgress({ currentStatus }: { currentStatus: TxStatus }) {
  const stepOrder = ['building', 'signing', 'submitting'];
  const currentIdx = stepOrder.indexOf(currentStatus);

  return (
    <div className="step-progress">
      {STEPS.map((step, i) => {
        let dotClass = 'step-dot step-dot-inactive';
        if (i < currentIdx) dotClass = 'step-dot step-dot-complete';
        else if (i === currentIdx) dotClass = 'step-dot step-dot-active';

        return (
          <div key={step.key} style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            {i > 0 && (
              <div
                className={`step-line ${
                  i <= currentIdx ? 'step-line-complete' : 'step-line-inactive'
                }${i === currentIdx ? ' step-line-active' : ''}`}
              />
            )}
            <div className={dotClass}>
              {i < currentIdx ? <Check size={14} /> : <span>{i + 1}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function SendTransaction({
  publicKey,
  onSign,
  onTransactionComplete,
}: SendTransactionProps) {
  const [destination, setDestination] = useState('');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [status, setStatus] = useState<TxStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TxResult | null>(null);
  const [showContacts, setShowContacts] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { addToast } = useToast();

  const isValidDest = destination.length > 0 && isValidPublicKey(destination);
  const isValidAmount = parseFloat(amount) > 0;
  const canSubmit = isValidDest && isValidAmount && status === 'idle';

  const handleSend = async () => {
    setError(null);
    setResult(null);

    if (!isValidPublicKey(destination)) {
      setError('Invalid destination address. Please enter a valid Stellar public key.');
      return;
    }

    if (destination === publicKey) {
      setError('You cannot send XLM to yourself.');
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }

    try {
      // Step 1: Build
      setStatus('building');
      const xdr = await buildPaymentTransaction(publicKey, destination, amount, memo);

      // Step 2: Sign
      setStatus('signing');
      const signedXDR = await onSign(xdr);

      // Step 3: Submit
      setStatus('submitting');
      const txResult = await submitTransaction(signedXDR);

      if (txResult.successful) {
        setResult({ hash: txResult.hash, ledger: txResult.ledger });
        setStatus('success');
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 4000);
        addToast('success', 'Transaction Sent!', `${amount} XLM sent successfully`);
        onTransactionComplete?.();
        setDestination('');
        setAmount('');
        setMemo('');
      } else {
        throw new Error('Transaction failed. Please try again.');
      }
    } catch (err: any) {
      setStatus('error');
      let msg = err?.message || 'Transaction failed';
      if (msg.includes('User declined'))
        msg = 'Transaction rejected in Freighter. Please approve the transaction.';
      if (msg.includes('insufficient'))
        msg = 'Insufficient balance. Please ensure you have enough XLM.';
      if (msg.includes('bad sequence'))
        msg = 'Sequence number error. Please try again.';
      setError(msg);
      addToast('error', 'Transaction Failed', msg);
    }
  };

  const reset = () => {
    setStatus('idle');
    setError(null);
    setResult(null);
  };

  const getStatusText = () => {
    switch (status) {
      case 'building':
        return 'Building transaction...';
      case 'signing':
        return 'Waiting for Freighter signature...';
      case 'submitting':
        return 'Submitting to Stellar network...';
      default:
        return '';
    }
  };

  // Success state
  if (status === 'success' && result) {
    return (
      <>
        <Confetti active={showConfetti} />
        <div
          className="glass-card p-6 animate-fade-in"
          style={{ animationDelay: '0.2s' }}
        >
          <div className="text-center py-4">
            <div
              className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
              style={{
                background: 'rgba(34,197,94,0.1)',
                border: '2px solid rgba(34,197,94,0.3)',
              }}
            >
              <CheckCircle size={32} style={{ color: '#4ade80' }} />
            </div>

            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '24px',
                color: '#86efac',
                marginBottom: 8,
              }}
            >
              Transaction Sent!
            </h3>
            <p
              style={{
                fontSize: '13px',
                color: 'rgba(148,163,184,0.7)',
                marginBottom: 20,
              }}
            >
              Your XLM has been successfully delivered on the Stellar Testnet.
            </p>

            <div
              className="p-3 rounded-lg mb-4 text-left"
              style={{
                background: 'rgba(34,197,94,0.05)',
                border: '1px solid rgba(34,197,94,0.15)',
              }}
            >
              <p
                style={{
                  fontSize: '11px',
                  color: 'rgba(148,163,184,0.5)',
                  marginBottom: 4,
                  fontFamily: 'var(--font-mono)',
                }}
              >
                TRANSACTION HASH
              </p>
              <p
                style={{
                  fontSize: '11px',
                  color: '#86efac',
                  fontFamily: 'var(--font-mono)',
                  wordBreak: 'break-all',
                }}
              >
                {result.hash}
              </p>
              {result.ledger && (
                <>
                  <p
                    style={{
                      fontSize: '11px',
                      color: 'rgba(148,163,184,0.5)',
                      marginTop: 10,
                      marginBottom: 4,
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    LEDGER
                  </p>
                  <p
                    style={{
                      fontSize: '11px',
                      color: '#86efac',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    #{result.ledger}
                  </p>
                </>
              )}
            </div>

            <div className="flex gap-2">
              <a
                href={getExplorerUrl(result.hash)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold flex-1 py-2 rounded-lg flex items-center justify-center gap-2"
                style={{
                  fontSize: '13px',
                  fontFamily: 'var(--font-body)',
                  textDecoration: 'none',
                }}
              >
                <ExternalLink size={13} />
                View on Explorer
              </a>
              <button
                onClick={reset}
                className="btn-outline flex-1 py-2 rounded-lg flex items-center justify-center gap-2"
                style={{ fontSize: '13px', fontFamily: 'var(--font-body)' }}
              >
                Send Again
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div
        className="glass-card p-6 animate-slide-up"
        style={{ animationDelay: '0.2s' }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{
              background: 'rgba(212,168,67,0.12)',
              border: '1px solid rgba(212,168,67,0.25)',
            }}
          >
            <Send size={16} style={{ color: '#d4a843' }} />
          </div>
          <div className="flex-1">
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '20px',
                color: 'rgba(226,232,240,0.9)',
                lineHeight: 1.2,
              }}
            >
              Send XLM
            </h3>
            <p
              style={{
                fontSize: '12px',
                color: 'rgba(148,163,184,0.6)',
                marginTop: 2,
              }}
            >
              Stellar Testnet · Instant settlement
            </p>
          </div>
          <button
            onClick={() => setShowContacts(true)}
            className="p-2 rounded-lg transition-all"
            style={{
              background: 'rgba(212,168,67,0.08)',
              border: '1px solid rgba(212,168,67,0.15)',
            }}
            title="Contact Book"
          >
            <BookUser size={16} style={{ color: '#d4a843' }} />
          </button>
        </div>

        {/* Step progress (visible during transaction) */}
        {status !== 'idle' && status !== 'success' && status !== 'error' && (
          <div className="mb-4 animate-fade-in">
            <StepProgress currentStatus={status} />
            <p
              style={{
                fontSize: '12px',
                color: '#d4a843',
                textAlign: 'center',
                marginTop: 4,
              }}
            >
              {getStatusText()}
            </p>
          </div>
        )}

        {/* Form */}
        <div className="space-y-4">
          {/* Destination */}
          <div>
            <label
              style={{
                fontSize: '11px',
                color: 'rgba(148,163,184,0.6)',
                display: 'block',
                marginBottom: 6,
                fontFamily: 'var(--font-mono)',
                letterSpacing: '0.08em',
              }}
            >
              DESTINATION ADDRESS
            </label>
            <div className="relative">
              <input
                type="text"
                className="stellar-input"
                placeholder="G... (Stellar public key)"
                value={destination}
                onChange={(e) => setDestination(e.target.value.trim())}
                disabled={status !== 'idle'}
              />
              {destination.length > 10 && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {isValidDest ? (
                    <CheckCircle size={14} style={{ color: '#4ade80' }} />
                  ) : (
                    <XCircle size={14} style={{ color: '#f87171' }} />
                  )}
                </div>
              )}
            </div>
            {destination.length > 10 && !isValidDest && (
              <p style={{ fontSize: '11px', color: '#fca5a5', marginTop: 4 }}>
                Invalid Stellar public key format
              </p>
            )}
          </div>

          {/* Amount */}
          <div>
            <label
              style={{
                fontSize: '11px',
                color: 'rgba(148,163,184,0.6)',
                display: 'block',
                marginBottom: 6,
                fontFamily: 'var(--font-mono)',
                letterSpacing: '0.08em',
              }}
            >
              AMOUNT (XLM)
            </label>
            <div className="relative">
              <input
                type="number"
                className="stellar-input"
                placeholder="0.0000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="0.0001"
                step="0.0001"
                disabled={status !== 'idle'}
                style={{ paddingRight: '52px' }}
              />
              <span
                style={{
                  position: 'absolute',
                  right: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontSize: '12px',
                  color: 'rgba(212,168,67,0.6)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                XLM
              </span>
            </div>
            {/* Quick amount buttons */}
            <div className="flex gap-2 mt-2">
              {['1', '10', '100', '500'].map((val) => (
                <button
                  key={val}
                  onClick={() => setAmount(val)}
                  disabled={status !== 'idle'}
                  style={{
                    padding: '3px 10px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    background:
                      amount === val
                        ? 'rgba(212,168,67,0.2)'
                        : 'rgba(212,168,67,0.06)',
                    border: `1px solid ${
                      amount === val
                        ? 'rgba(212,168,67,0.4)'
                        : 'rgba(212,168,67,0.15)'
                    }`,
                    color: '#d4a843',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-mono)',
                    transition: 'all 0.2s',
                  }}
                >
                  {val} XLM
                </button>
              ))}
            </div>
          </div>

          {/* Memo */}
          <div>
            <label
              style={{
                fontSize: '11px',
                color: 'rgba(148,163,184,0.6)',
                display: 'block',
                marginBottom: 6,
                fontFamily: 'var(--font-mono)',
                letterSpacing: '0.08em',
              }}
            >
              MEMO{' '}
              <span style={{ color: 'rgba(148,163,184,0.3)' }}>(OPTIONAL)</span>
            </label>
            <input
              type="text"
              className="stellar-input"
              placeholder="Add a note..."
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              maxLength={28}
              disabled={status !== 'idle'}
            />
            <p
              style={{
                fontSize: '10px',
                color: 'rgba(148,163,184,0.3)',
                marginTop: 4,
              }}
            >
              Max 28 characters
            </p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            className="mt-4 p-3 rounded-lg flex items-start gap-2 animate-fade-in"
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
              <p style={{ fontSize: '12px', color: '#fca5a5' }}>{error}</p>
              <button
                onClick={reset}
                style={{
                  fontSize: '11px',
                  color: '#4FC3F7',
                  marginTop: 4,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Transaction preview */}
        {isValidDest && isValidAmount && status === 'idle' && (
          <div
            className="mt-4 p-3 rounded-lg animate-fade-in"
            style={{
              background: 'rgba(79,195,247,0.05)',
              border: '1px solid rgba(79,195,247,0.12)',
            }}
          >
            <p
              style={{
                fontSize: '11px',
                color: 'rgba(148,163,184,0.5)',
                marginBottom: 6,
                fontFamily: 'var(--font-mono)',
              }}
            >
              TRANSACTION PREVIEW
            </p>
            <div className="flex items-center gap-2">
              <span
                style={{
                  fontSize: '11px',
                  color: 'rgba(148,163,184,0.7)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {shortenAddress(publicKey, 6)}
              </span>
              <ArrowRight size={12} style={{ color: '#d4a843' }} />
              <span
                style={{
                  fontSize: '11px',
                  color: 'rgba(148,163,184,0.7)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {shortenAddress(destination, 6)}
              </span>
              <span
                style={{
                  marginLeft: 'auto',
                  fontSize: '13px',
                  color: '#d4a843',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {amount} XLM
              </span>
            </div>
            <p
              style={{
                fontSize: '10px',
                color: 'rgba(148,163,184,0.35)',
                marginTop: 6,
                fontFamily: 'var(--font-mono)',
              }}
            >
              Est. fee: ~0.00001 XLM
            </p>
          </div>
        )}

        <div className="gold-divider" />

        <button
          onClick={handleSend}
          disabled={!canSubmit}
          className="btn-gold w-full py-3 rounded-xl flex items-center justify-center gap-2"
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
            letterSpacing: '0.02em',
            marginTop: 4,
          }}
        >
          <Send size={15} />
          Send XLM
        </button>

        <p
          style={{
            fontSize: '11px',
            color: 'rgba(148,163,184,0.3)',
            textAlign: 'center',
            marginTop: 10,
          }}
        >
          Transaction fee: ~0.00001 XLM · Testnet only
        </p>
      </div>

      <ContactBook
        isOpen={showContacts}
        onClose={() => setShowContacts(false)}
        onSelect={(addr) => setDestination(addr)}
      />
    </>
  );
}
