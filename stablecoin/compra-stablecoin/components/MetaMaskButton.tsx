'use client';

import { useState, useEffect } from 'react';
import { connectMetaMask, getAccountAddress, type WalletState } from '@/lib/metamask';
import { BrowserProvider } from 'ethers';

interface MetaMaskButtonProps {
  onConnect: (address: string, provider: BrowserProvider) => void;
  onDisconnect: () => void;
}

export default function MetaMaskButton({ onConnect, onDisconnect }: MetaMaskButtonProps) {
  const [wallet, setWallet] = useState<WalletState>({
    address: null,
    isConnected: false,
    provider: null,
  });
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // Marcar como montado para evitar errores de hidratación
    setIsMounted(true);
    
    // Escuchar cambios de cuenta en MetaMask
    if (typeof window !== 'undefined' && window.ethereum) {
      const ethereum = window.ethereum;
      ethereum.on('accountsChanged', handleAccountsChanged);
      ethereum.on('chainChanged', () => window.location.reload());

      return () => {
        ethereum.removeListener('accountsChanged', handleAccountsChanged);
      };
    }
  }, []);

  // Removido checkConnection automático - ahora solo se conecta cuando el usuario hace click

  const handleAccountsChanged = (accounts: string[]) => {
    if (accounts.length === 0) {
      setWallet({ address: null, isConnected: false, provider: null });
      onDisconnect();
    } else {
      // Si el usuario cambia de cuenta en MetaMask, desconectar y requerir nueva conexión
      setWallet({ address: null, isConnected: false, provider: null });
      onDisconnect();
    }
  };

  const handleConnect = async () => {
    setIsConnecting(true);
    setError(null);

    try {
      if (typeof window === 'undefined' || !window.ethereum) {
        throw new Error('MetaMask no está instalado. Por favor instálalo desde https://metamask.io');
      }

      const provider = await connectMetaMask();
      const address = await getAccountAddress(provider);

      setWallet({
        address,
        isConnected: true,
        provider,
      });

      onConnect(address, provider);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al conectar MetaMask';
      setError(errorMessage);
      console.error('Error connecting MetaMask:', err);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    setWallet({ address: null, isConnected: false, provider: null });
    onDisconnect();
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Evitar error de hidratación: solo renderizar después de montar en el cliente
  if (!isMounted) {
    return (
      <div className="space-y-2">
        <div className="w-full px-6 py-3 bg-gray-200 rounded-lg animate-pulse">
          <span className="text-gray-400">Cargando...</span>
        </div>
      </div>
    );
  }

  if (typeof window === 'undefined' || !window.ethereum) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800 text-sm">
          MetaMask no está instalado.{' '}
          <a
            href="https://metamask.io"
            target="_blank"
            rel="noopener noreferrer"
            className="underline font-medium"
          >
            Instalar MetaMask
          </a>
        </p>
      </div>
    );
  }

  if (wallet.isConnected && wallet.address) {
    return (
      <div className="space-y-2">
        <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex-1">
            <p className="text-sm text-green-800 font-medium">Conectado</p>
            <p className="text-xs text-green-600 font-mono">{formatAddress(wallet.address)}</p>
          </div>
          <button
            onClick={handleDisconnect}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm font-medium transition-colors"
          >
            Desconectar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        onClick={handleConnect}
        disabled={isConnecting}
        className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors flex items-center justify-center gap-2"
      >
        {isConnecting ? (
          <>
            <span className="animate-spin">⏳</span>
            Conectando...
          </>
        ) : (
          <>
            <span>🦊</span>
            Conectar MetaMask
          </>
        )}
      </button>
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}

