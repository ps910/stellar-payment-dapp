'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  isConnected as freighterIsConnected,
  requestAccess,
  getPublicKey,
  getNetworkDetails,
  signTransaction as freighterSignTransaction,
} from '@stellar/freighter-api';

export interface WalletState {
  publicKey: string | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  network: string | null;
}

export function useFreighterWallet() {
  const [state, setState] = useState<WalletState>({
    publicKey: null,
    isConnected: false,
    isLoading: false,
    error: null,
    network: null,
  });

  const [freighterInstalled, setFreighterInstalled] = useState<boolean | null>(null);

  // Check if Freighter is installed
  useEffect(() => {
    const checkFreighter = async () => {
      try {
        const connected = await freighterIsConnected();
        // If this call succeeds without error, Freighter is installed
        setFreighterInstalled(true);
      } catch {
        // Also check window.freighter as fallback
        setFreighterInstalled(!!window.freighter);
      }
    };

    // Give time for extension to inject
    const timer = setTimeout(checkFreighter, 800);
    return () => clearTimeout(timer);
  }, []);

  // Auto-reconnect if previously connected
  useEffect(() => {
    const autoReconnect = async () => {
      const savedKey = localStorage.getItem('stellar_public_key');
      if (savedKey && freighterInstalled) {
        try {
          // Verify the key is still valid by checking Freighter
          const currentKey = await getPublicKey();
          if (currentKey === savedKey) {
            let network = 'TESTNET';
            try {
              const netDetails = await getNetworkDetails();
              network = netDetails.network || 'TESTNET';
            } catch {
              // ignore
            }
            setState({
              publicKey: currentKey,
              isConnected: true,
              isLoading: false,
              error: null,
              network,
            });
          } else {
            // Key changed, update storage
            localStorage.setItem('stellar_public_key', currentKey);
            setState({
              publicKey: currentKey,
              isConnected: true,
              isLoading: false,
              error: null,
              network: 'TESTNET',
            });
          }
        } catch {
          // Freighter not accessible, use saved key as fallback
          setState((prev) => ({
            ...prev,
            publicKey: savedKey,
            isConnected: true,
          }));
        }
      }
    };

    if (freighterInstalled) {
      autoReconnect();
    }
  }, [freighterInstalled]);

  const connect = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      // First check if Freighter is available
      let isAvailable = false;
      try {
        await freighterIsConnected();
        isAvailable = true;
      } catch {
        isAvailable = !!window.freighter;
      }

      if (!isAvailable) {
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: 'Freighter wallet is not installed. Please install it from freighter.app',
        }));
        return;
      }

      // Request access (prompts user if needed)
      const publicKey = await requestAccess();

      // Get network info
      let network = 'TESTNET';
      try {
        const netDetails = await getNetworkDetails();
        network = netDetails.network || 'TESTNET';
      } catch {
        // ignore
      }

      localStorage.setItem('stellar_public_key', publicKey);

      setState({
        publicKey,
        isConnected: true,
        isLoading: false,
        error: null,
        network,
      });

      setFreighterInstalled(true);
    } catch (err: any) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: err?.message || 'Failed to connect wallet. Please try again.',
      }));
    }
  }, []);

  const disconnect = useCallback(() => {
    localStorage.removeItem('stellar_public_key');
    setState({
      publicKey: null,
      isConnected: false,
      isLoading: false,
      error: null,
      network: null,
    });
  }, []);

  const signTransaction = useCallback(async (xdr: string): Promise<string> => {
    const signedXDR = await freighterSignTransaction(xdr, {
      network: 'TESTNET',
      networkPassphrase: 'Test SDF Network ; September 2015',
    });
    return signedXDR;
  }, []);

  return {
    ...state,
    freighterInstalled,
    connect,
    disconnect,
    signTransaction,
  };
}
