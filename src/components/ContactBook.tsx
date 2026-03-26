'use client';

import { useState, useEffect, useCallback } from 'react';
import { BookUser, Plus, Trash2, X, Copy, CheckCircle } from 'lucide-react';
import { isValidPublicKey, shortenAddress } from '@/lib/stellar';

interface Contact {
  id: string;
  name: string;
  address: string;
}

interface ContactBookProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (address: string) => void;
}

const STORAGE_KEY = 'stellar_contacts';

function loadContacts(): Contact[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveContacts(contacts: Contact[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
}

export default function ContactBook({ isOpen, onClose, onSelect }: ContactBookProps) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) setContacts(loadContacts());
  }, [isOpen]);

  const handleAdd = useCallback(() => {
    setError('');
    if (!newName.trim()) {
      setError('Please enter a name');
      return;
    }
    if (!isValidPublicKey(newAddress.trim())) {
      setError('Invalid Stellar public key');
      return;
    }
    const updated = [
      ...contacts,
      { id: `c-${Date.now()}`, name: newName.trim(), address: newAddress.trim() },
    ];
    setContacts(updated);
    saveContacts(updated);
    setNewName('');
    setNewAddress('');
    setShowAdd(false);
  }, [contacts, newName, newAddress]);

  const handleDelete = useCallback(
    (id: string) => {
      const updated = contacts.filter((c) => c.id !== id);
      setContacts(updated);
      saveContacts(updated);
    },
    [contacts]
  );

  const handleCopy = useCallback(async (id: string, address: string) => {
    await navigator.clipboard.writeText(address);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }, []);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <BookUser size={18} style={{ color: '#d4a843' }} />
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '20px',
                color: 'rgba(226,232,240,0.9)',
              }}
            >
              Contact Book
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

        {/* Contact list */}
        {contacts.length === 0 && !showAdd ? (
          <div className="text-center py-8">
            <BookUser size={32} style={{ color: 'rgba(148,163,184,0.2)', margin: '0 auto 12px' }} />
            <p style={{ fontSize: '13px', color: 'rgba(148,163,184,0.4)' }}>No saved contacts</p>
            <p style={{ fontSize: '11px', color: 'rgba(148,163,184,0.3)', marginTop: 4 }}>
              Save addresses for quick sending
            </p>
          </div>
        ) : (
          <div className="space-y-2 mb-4" style={{ maxHeight: '240px', overflowY: 'auto' }}>
            {contacts.map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-3 p-3 rounded-lg"
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.05)',
                }}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{
                    background: 'rgba(212,168,67,0.12)',
                    border: '1px solid rgba(212,168,67,0.2)',
                    fontSize: '13px',
                    color: '#d4a843',
                    fontWeight: 600,
                  }}
                >
                  {c.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    style={{
                      fontSize: '13px',
                      color: 'rgba(226,232,240,0.85)',
                      fontWeight: 500,
                    }}
                  >
                    {c.name}
                  </p>
                  <p
                    style={{
                      fontSize: '10px',
                      color: 'rgba(148,163,184,0.5)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {shortenAddress(c.address, 8)}
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(c.id, c.address)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 4,
                  }}
                  title="Copy address"
                >
                  {copiedId === c.id ? (
                    <CheckCircle size={13} style={{ color: '#4ade80' }} />
                  ) : (
                    <Copy size={13} style={{ color: 'rgba(148,163,184,0.4)' }} />
                  )}
                </button>
                <button
                  onClick={() => {
                    onSelect(c.address);
                    onClose();
                  }}
                  className="btn-gold rounded-lg"
                  style={{ padding: '5px 12px', fontSize: '11px' }}
                >
                  Select
                </button>
                <button
                  onClick={() => handleDelete(c.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 4,
                  }}
                  title="Delete"
                >
                  <Trash2 size={13} style={{ color: 'rgba(239,68,68,0.5)' }} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add contact form */}
        {showAdd ? (
          <div
            className="p-4 rounded-lg mt-2 animate-fade-in"
            style={{
              background: 'rgba(5,8,20,0.5)',
              border: '1px solid rgba(212,168,67,0.15)',
            }}
          >
            <input
              className="stellar-input mb-2"
              placeholder="Name (e.g. Alice)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              style={{ fontSize: '12px' }}
            />
            <input
              className="stellar-input mb-2"
              placeholder="G... (Stellar public key)"
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value.trim())}
              style={{ fontSize: '12px' }}
            />
            {error && (
              <p style={{ fontSize: '11px', color: '#fca5a5', marginBottom: 8 }}>{error}</p>
            )}
            <div className="flex gap-2">
              <button
                onClick={handleAdd}
                className="btn-gold flex-1 py-2 rounded-lg"
                style={{ fontSize: '12px' }}
              >
                Save Contact
              </button>
              <button
                onClick={() => {
                  setShowAdd(false);
                  setError('');
                }}
                className="btn-outline flex-1 py-2 rounded-lg"
                style={{ fontSize: '12px' }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowAdd(true)}
            className="btn-outline w-full py-2.5 rounded-lg flex items-center justify-center gap-2 mt-2"
            style={{ fontSize: '12px', fontFamily: 'var(--font-body)' }}
          >
            <Plus size={14} />
            Add Contact
          </button>
        )}
      </div>
    </div>
  );
}
