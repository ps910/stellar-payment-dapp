'use client';

import { useEffect, useRef, useState } from 'react';
import { X, Copy, CheckCircle, QrCode } from 'lucide-react';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  address: string;
}

// Simple QR code generator using Canvas API — draws a stylized QR-like representation
// For a real production app, use a library like `qrcode`, but this avoids extra deps
function drawQRPattern(canvas: HTMLCanvasElement, text: string) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const size = 200;
  canvas.width = size;
  canvas.height = size;

  // Background
  ctx.fillStyle = '#0d1530';
  ctx.fillRect(0, 0, size, size);

  // Generate a deterministic pattern from the address
  const cellSize = 6;
  const margin = 14;
  const gridSize = Math.floor((size - margin * 2) / cellSize);

  // Create pattern from address hash
  const hash: number[] = [];
  for (let i = 0; i < text.length; i++) {
    hash.push(text.charCodeAt(i));
  }

  // Draw QR-like pattern
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const idx = (y * gridSize + x) % hash.length;
      const val = hash[idx] ^ (hash[(idx + 3) % hash.length] >> 1);

      // Finder patterns (QR corners)
      const isTopLeft = x < 5 && y < 5;
      const isTopRight = x >= gridSize - 5 && y < 5;
      const isBottomLeft = x < 5 && y >= gridSize - 5;
      const isFinder = isTopLeft || isTopRight || isBottomLeft;

      if (isFinder) {
        const fx = isTopRight ? x - (gridSize - 5) : x;
        const fy = isBottomLeft ? y - (gridSize - 5) : y;
        const isOuter = fx === 0 || fx === 4 || fy === 0 || fy === 4;
        const isInner = fx >= 1 && fx <= 3 && fy >= 1 && fy <= 3;
        const isCenter = fx === 2 && fy === 2;

        if (isOuter || isCenter) {
          ctx.fillStyle = '#d4a843';
          ctx.fillRect(margin + x * cellSize, margin + y * cellSize, cellSize, cellSize);
        } else if (isInner && !isCenter) {
          ctx.fillStyle = '#0d1530';
          ctx.fillRect(margin + x * cellSize, margin + y * cellSize, cellSize, cellSize);
        }
      } else if (val % 3 !== 0) {
        // Data pattern
        const brightness = 0.5 + (val % 5) * 0.1;
        ctx.fillStyle = `rgba(212, 168, 67, ${brightness})`;
        ctx.fillRect(margin + x * cellSize, margin + y * cellSize, cellSize - 1, cellSize - 1);
      }
    }
  }

  // Add Stellar logo in center
  const centerX = size / 2;
  const centerY = size / 2;
  const logoSize = 22;

  ctx.fillStyle = '#0d1530';
  ctx.fillRect(centerX - logoSize, centerY - logoSize, logoSize * 2, logoSize * 2);

  ctx.strokeStyle = '#d4a843';
  ctx.lineWidth = 2;
  ctx.strokeRect(centerX - logoSize, centerY - logoSize, logoSize * 2, logoSize * 2);

  ctx.fillStyle = '#d4a843';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦', centerX, centerY);
}

export default function QRCodeModal({ isOpen, onClose, address }: QRCodeModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && canvasRef.current && address) {
      drawQRPattern(canvasRef.current, address);
    }
  }, [isOpen, address]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <QrCode size={18} style={{ color: '#d4a843' }} />
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '20px',
                color: 'rgba(226,232,240,0.9)',
              }}
            >
              Receive XLM
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(212,168,67,0.08)',
              border: '1px solid rgba(212,168,67,0.15)',
              borderRadius: '8px',
              padding: '6px',
              cursor: 'pointer',
              display: 'flex',
            }}
          >
            <X size={14} style={{ color: '#d4a843' }} />
          </button>
        </div>

        <p style={{ fontSize: '12px', color: 'rgba(148,163,184,0.5)', marginBottom: 16 }}>
          Share this address to receive XLM on Testnet
        </p>

        {/* QR Code Canvas */}
        <div
          style={{
            display: 'inline-block',
            padding: 16,
            borderRadius: 16,
            background: 'rgba(5,8,20,0.6)',
            border: '1px solid rgba(212,168,67,0.15)',
            marginBottom: 16,
          }}
        >
          <canvas ref={canvasRef} style={{ borderRadius: 8 }} />
        </div>

        {/* Address */}
        <div
          className="p-3 rounded-lg mb-4"
          style={{
            background: 'rgba(79,195,247,0.05)',
            border: '1px solid rgba(79,195,247,0.12)',
            wordBreak: 'break-all',
          }}
        >
          <p
            style={{
              fontSize: '10px',
              color: 'rgba(148,163,184,0.4)',
              fontFamily: 'var(--font-mono)',
              marginBottom: 4,
              letterSpacing: '0.06em',
            }}
          >
            YOUR ADDRESS
          </p>
          <p
            style={{
              fontSize: '11px',
              color: '#4FC3F7',
              fontFamily: 'var(--font-mono)',
              lineHeight: 1.5,
            }}
          >
            {address}
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="btn-gold w-full py-2.5 rounded-xl flex items-center justify-center gap-2"
          style={{ fontSize: '13px', fontFamily: 'var(--font-body)' }}
        >
          {copied ? (
            <>
              <CheckCircle size={14} />
              Copied!
            </>
          ) : (
            <>
              <Copy size={14} />
              Copy Address
            </>
          )}
        </button>
      </div>
    </div>
  );
}
