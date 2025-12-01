'use client';

import { useState, useEffect, useCallback } from 'react';
import { BrowserProvider } from 'ethers';
import MetaMaskButton from './MetaMaskButton';
import { getClpTokenBalance, parseClpAmount, formatClpAmount } from '@/lib/metamask';
import { checkBalance, processPayment } from '@/lib/contract';
import { CONFIG } from '@/lib/constants';

interface PaymentDetails {
  merchantAddress: string;
  amount: string;
  invoice: string;
  date: string;
  redirect: string;
}

type PaymentStatus = 'idle' | 'checking_balance' | 'processing' | 'success' | 'error';

export default function PaymentGateway() {
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletProvider, setWalletProvider] = useState<BrowserProvider | null>(null);
  const [clpBalance, setClpBalance] = useState<string>('0');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [isLoadingBalance, setIsLoadingBalance] = useState(false);
  const [exampleUrl, setExampleUrl] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [paramsLoaded, setParamsLoaded] = useState(false);

  // Marcar como montado y cargar parámetros
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    setIsMounted(true);
    
    // Preparar URL de ejemplo
    const url = new URL(window.location.href);
    url.searchParams.set('merchant_address', '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb');
    url.searchParams.set('amount', '100.50');
    url.searchParams.set('invoice', 'INV-001');
    url.searchParams.set('date', new Date().toISOString().split('T')[0]);
    url.searchParams.set('redirect', 'http://localhost:3001/checkout/success');
    setExampleUrl(url.toString());

    // Función para leer y procesar parámetros
    const loadParams = () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const merchantAddress = urlParams.get('merchant_address');
        const amount = urlParams.get('amount');
        const invoice = urlParams.get('invoice');
        const date = urlParams.get('date');
        const redirect = urlParams.get('redirect');

        console.log('=== DEBUG PARÁMETROS ===');
        console.log('URL completa:', window.location.href);
        console.log('Query string:', window.location.search);
        console.log('Parámetros recibidos:', { merchantAddress, amount, invoice, date, redirect });
        console.log('Todos los parámetros:', Array.from(urlParams.entries()));

        // Marcar como cargado siempre, incluso si no hay parámetros
        setParamsLoaded(true);

        // Si no hay parámetros, no establecer error (se mostrará la pantalla de ayuda)
        if (!merchantAddress || !amount || !invoice) {
          console.log('Faltan parámetros requeridos');
          return;
        }

        // Validar formato de dirección - más flexible
        const trimmedAddress = merchantAddress.trim();
        console.log('Dirección procesada:', { original: merchantAddress, trimmed: trimmedAddress, length: trimmedAddress.length });
        
        if (!trimmedAddress.startsWith('0x')) {
          setError(`La dirección del comerciante debe comenzar con "0x". Valor recibido: "${trimmedAddress}"`);
          return;
        }
        
        if (trimmedAddress.length !== 42) {
          setError(`La dirección del comerciante debe tener 42 caracteres (incluyendo "0x"). Longitud actual: ${trimmedAddress.length}. Valor: "${trimmedAddress}"`);
          return;
        }

        // Validar que sea hexadecimal
        const hexPattern = /^0x[a-fA-F0-9]{40}$/;
        if (!hexPattern.test(trimmedAddress)) {
          setError(`La dirección del comerciante contiene caracteres inválidos. Debe ser hexadecimal (0-9, a-f, A-F). Valor: "${trimmedAddress}"`);
          return;
        }

        // Validar que el monto sea un número válido
        const amountNum = parseFloat(amount);
        if (isNaN(amountNum) || amountNum <= 0) {
          setError(`El monto debe ser un número mayor a 0. Valor recibido: "${amount}"`);
          return;
        }

        // Decodificar redirect si está codificado
        const decodedRedirect = redirect ? decodeURIComponent(redirect) : '';

        setPaymentDetails({
          merchantAddress: trimmedAddress, // Usar la dirección validada y recortada
          amount,
          invoice,
          date: date || new Date().toISOString().split('T')[0],
          redirect: decodedRedirect,
        });
        setError(null); // Limpiar errores previos
        console.log('✅ Payment details establecidos correctamente');
      } catch (err) {
        console.error('❌ Error al procesar parámetros:', err);
        setError(`Error al procesar los parámetros: ${err instanceof Error ? err.message : 'Error desconocido'}`);
        setParamsLoaded(true); // Marcar como cargado incluso si hay error
      }
    };

    // Cargar parámetros inmediatamente
    loadParams();
    
    // También intentar después de un pequeño delay por si acaso
    const timeoutId = setTimeout(() => {
      if (!paymentDetails && !paramsLoaded) {
        console.log('Reintentando cargar parámetros...');
        loadParams();
      }
    }, 100);
    
    return () => clearTimeout(timeoutId);
  }, [isMounted]);

  // Cargar balance cuando se conecta la wallet
  const loadBalance = useCallback(async () => {
    if (!walletAddress || !walletProvider || !CONFIG.CLP_TOKEN_ADDRESS) return;

    setIsLoadingBalance(true);
    setError(null);

    try {
      const network = await walletProvider.getNetwork();
      if (Number(network.chainId) !== CONFIG.CHAIN_ID) {
        throw new Error(`Red incorrecta. Por favor, cambia a la red con Chain ID ${CONFIG.CHAIN_ID} (Anvil local)`);
      }

      const balance = await getClpTokenBalance(
        walletProvider,
        CONFIG.CLP_TOKEN_ADDRESS,
        walletAddress
      );
      setClpBalance(balance);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar el balance';
      setError(errorMessage);
      console.error('Error loading balance:', err);
      setClpBalance('0');
    } finally {
      setIsLoadingBalance(false);
    }
  }, [walletAddress, walletProvider]);

  useEffect(() => {
    if (walletAddress && walletProvider) {
      loadBalance();
    } else {
      setClpBalance('0');
    }
  }, [walletAddress, walletProvider, loadBalance]);

  const handleConnect = (address: string, provider: BrowserProvider) => {
    setWalletAddress(address);
    setWalletProvider(provider);
  };

  const handleDisconnect = () => {
    setWalletAddress(null);
    setWalletProvider(null);
    setClpBalance('0');
    setPaymentStatus('idle');
    setError(null);
  };

  const handlePayment = async () => {
    if (!walletAddress || !walletProvider || !paymentDetails) return;

    setPaymentStatus('checking_balance');
    setError(null);

    try {
      // Verificar red
      const network = await walletProvider.getNetwork();
      if (Number(network.chainId) !== CONFIG.CHAIN_ID) {
        throw new Error(`Red incorrecta. Por favor, cambia a la red con Chain ID ${CONFIG.CHAIN_ID}`);
      }

      // Convertir monto a unidades base
      const amountInWei = parseClpAmount(paymentDetails.amount);

      // Verificar saldo
      const { sufficient, balance } = await checkBalance(
        walletProvider,
        walletAddress,
        amountInWei
      );

      if (!sufficient) {
        const balanceFormatted = formatClpAmount(balance);
        throw new Error(
          `Saldo insuficiente. Tienes ${balanceFormatted} ClpT pero necesitas ${paymentDetails.amount} ClpT.`
        );
      }

      // Procesar pago
      setPaymentStatus('processing');
      const hash = await processPayment(
        walletProvider,
        paymentDetails.merchantAddress,
        amountInWei
      );

      setTxHash(hash);
      setPaymentStatus('success');

      // Recargar balance
      await loadBalance();

      // Redirigir después de 3 segundos
      if (paymentDetails.redirect) {
        setTimeout(() => {
          const redirectUrl = new URL(paymentDetails.redirect);
          redirectUrl.searchParams.set('status', 'success');
          redirectUrl.searchParams.set('tx_hash', hash);
          redirectUrl.searchParams.set('invoice', paymentDetails.invoice);
          window.location.href = redirectUrl.toString();
        }, 3000);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al procesar el pago';
      setError(errorMessage);
      setPaymentStatus('error');
      console.error('Error processing payment:', err);
    }
  };

  // Solo mostrar pantalla de ayuda si no hay parámetros Y ya se intentó cargarlos
  if (!paymentDetails && paramsLoaded) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Pasarela de Pago</h1>
          <p className="text-gray-600 mb-6">Paga con tus ClpTokens de forma segura</p>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-yellow-800 mb-2">⚠️ Faltan Parámetros</h2>
          <p className="text-yellow-700 mb-4">
            Para usar la pasarela de pagos, necesitas proporcionar los siguientes parámetros en la URL:
          </p>
          <div className="bg-white rounded p-4 mb-4">
            <ul className="list-disc list-inside space-y-2 text-sm text-gray-700">
              <li><strong>merchant_address</strong> (requerido) - Dirección del comerciante</li>
              <li><strong>amount</strong> (requerido) - Monto en ClpT</li>
              <li><strong>invoice</strong> (requerido) - ID de factura</li>
              <li><strong>date</strong> (opcional) - Fecha del pago</li>
              <li><strong>redirect</strong> (opcional) - URL de retorno después del pago</li>
            </ul>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-3">📝 Ejemplo de URL</h3>
          {isMounted && exampleUrl && (
            <>
              <div className="bg-white rounded p-4 mb-4">
                <code className="text-xs break-all text-gray-800">
                  {exampleUrl}
                </code>
              </div>
              <button
                onClick={() => {
                  if (typeof window !== 'undefined' && exampleUrl) {
                    window.location.href = exampleUrl;
                  }
                }}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors"
              >
                Probar con Ejemplo
              </button>
            </>
          )}
          {!isMounted && (
            <div className="bg-white rounded p-4 mb-4">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-full"></div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">🔗 Cómo Integrar</h3>
          <p className="text-sm text-gray-600 mb-4">
            Desde tu tienda, redirige al usuario a la pasarela con los parámetros necesarios:
          </p>
          <div className="bg-gray-800 rounded p-4 overflow-x-auto">
            <pre className="text-xs text-green-400">
{`// Ejemplo en JavaScript/TypeScript
const redirectToPayment = (order) => {
  const params = new URLSearchParams({
    merchant_address: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
    amount: order.total.toString(),
    invoice: order.id,
    date: new Date().toISOString().split('T')[0],
    redirect: window.location.origin + '/checkout/success'
  });
  
  window.location.href = \`http://localhost:3003/?\${params.toString()}\`;
};`}
            </pre>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}
      </div>
    );
  }

  // Verificar que paymentDetails existe antes de usarlo
  if (!paymentDetails) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        </div>
      </div>
    );
  }

  const amountNum = parseFloat(paymentDetails.amount);
  const balanceNum = parseFloat(clpBalance);
  const hasSufficientBalance = balanceNum >= amountNum;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Pasarela de Pago</h1>
        <p className="text-gray-600">Paga con tus ClpTokens de forma segura</p>
      </div>

      {/* Detalles del pago */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Detalles del Pago</h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Comerciante:</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm">{paymentDetails.merchantAddress.slice(0, 6)}...{paymentDetails.merchantAddress.slice(-4)}</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(paymentDetails.merchantAddress);
                }}
                className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600"
                title="Copiar dirección completa"
              >
                📋
              </button>
            </div>
          </div>
          <div className="bg-gray-50 rounded p-2">
            <p className="text-xs text-gray-500 font-mono break-all">{paymentDetails.merchantAddress}</p>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Monto:</span>
            <span className="font-semibold text-lg">{paymentDetails.amount} ClpT</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Factura:</span>
            <span className="font-medium">{paymentDetails.invoice}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Fecha:</span>
            <span>{paymentDetails.date}</span>
          </div>
        </div>
      </div>

      {/* Conexión MetaMask */}
      {!walletAddress && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">1. Conectar Wallet</h2>
          <MetaMaskButton onConnect={handleConnect} onDisconnect={handleDisconnect} />
        </div>
      )}

      {/* Balance y verificación */}
      {walletAddress && (
        <>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-800">
                  <span className="font-medium">Tu Balance:</span>{' '}
                  {isLoadingBalance ? (
                    <span className="text-blue-600">Cargando...</span>
                  ) : (
                    <span className="font-mono text-lg">{balanceNum.toLocaleString('es-CL')} ClpT</span>
                  )}
                </p>
                {!isLoadingBalance && !hasSufficientBalance && (
                  <p className="text-sm text-red-600 mt-2">
                    ⚠️ Saldo insuficiente. Necesitas {paymentDetails.amount} ClpT
                  </p>
                )}
              </div>
              <button
                onClick={loadBalance}
                className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                title="Actualizar balance"
              >
                🔄
              </button>
            </div>
          </div>

          {/* Botón de pago */}
          {paymentStatus === 'idle' && (
            <div className="bg-white rounded-lg shadow p-6">
              <button
                onClick={handlePayment}
                disabled={!hasSufficientBalance || isLoadingBalance}
                className="w-full px-6 py-4 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium text-lg transition-colors"
              >
                {!hasSufficientBalance
                  ? 'Saldo Insuficiente'
                  : `Pagar ${paymentDetails.amount} ClpT`}
              </button>
              {!hasSufficientBalance && (
                <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-yellow-800 mb-2">
                    No tienes suficiente saldo para realizar este pago.
                  </p>
                  <a
                    href="http://localhost:3002"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline font-medium"
                  >
                    → Comprar ClpTokens aquí
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Estado de procesamiento */}
          {paymentStatus === 'checking_balance' && (
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-center gap-3">
                <span className="animate-spin text-2xl">⏳</span>
                <p className="text-lg font-medium">Verificando saldo...</p>
              </div>
            </div>
          )}

          {paymentStatus === 'processing' && (
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-center gap-3">
                <span className="animate-spin text-2xl">⏳</span>
                <p className="text-lg font-medium">Procesando pago...</p>
              </div>
              <p className="text-sm text-gray-600 text-center mt-2">
                Por favor, confirma la transacción en MetaMask
              </p>
            </div>
          )}

          {paymentStatus === 'success' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <div className="text-center">
                <div className="text-4xl mb-4">✅</div>
                <h2 className="text-xl font-semibold text-green-800 mb-2">¡Pago Exitoso!</h2>
                <p className="text-green-700 mb-4">
                  Tu pago de {paymentDetails.amount} ClpT ha sido procesado correctamente.
                </p>
                {txHash && (
                  <div className="bg-white rounded p-3 mb-4">
                    <p className="text-xs text-gray-600 mb-1">Hash de transacción:</p>
                    <p className="font-mono text-sm break-all">{txHash}</p>
                  </div>
                )}
                {paymentDetails.redirect && (
                  <p className="text-sm text-green-600">
                    Serás redirigido automáticamente en unos segundos...
                  </p>
                )}
              </div>
            </div>
          )}

          {paymentStatus === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-red-800 mb-2">Error en el Pago</h2>
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={() => {
                  setPaymentStatus('idle');
                  setError(null);
                }}
                className="w-full px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 font-medium transition-colors"
              >
                Intentar Nuevamente
              </button>
            </div>
          )}
        </>
      )}

      {/* Mensajes de error generales */}
      {error && paymentStatus === 'idle' && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {/* Información adicional */}
      <div className="bg-gray-50 rounded-lg p-4">
        <p className="text-xs text-gray-600 text-center">
          🔒 Tus pagos son procesados de forma segura en la blockchain
        </p>
      </div>
    </div>
  );
}

