'use client';

import { useState, useEffect, useCallback } from 'react';
import { loadStripe, StripeElementsOptions } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { BrowserProvider } from 'ethers';
import MetaMaskButton from './MetaMaskButton';
import { getClpTokenBalance } from '@/lib/metamask';
import { CONFIG } from '@/lib/constants';

const stripePromise = loadStripe(CONFIG.STRIPE_PUBLISHABLE_KEY);

interface ClpTokenPurchaseProps {}

export default function ClpTokenPurchase({}: ClpTokenPurchaseProps) {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletProvider, setWalletProvider] = useState<BrowserProvider | null>(null);
  const [clpAmount, setClpAmount] = useState<string>('');
  const [clpBalance, setClpBalance] = useState<string>('0');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingBalance, setIsLoadingBalance] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);
  const [isAmountFocused, setIsAmountFocused] = useState(false);

  const loadBalance = useCallback(async () => {
    if (!walletAddress || !walletProvider) {
      setClpBalance('0');
      return;
    }

    if (!CONFIG.CLP_TOKEN_ADDRESS || CONFIG.CLP_TOKEN_ADDRESS.trim() === '') {
      setError('La dirección del contrato ClpToken no está configurada. Por favor, configura NEXT_PUBLIC_CLP_TOKEN_ADDRESS en tu archivo .env.local');
      setClpBalance('0');
      return;
    }

    setIsLoadingBalance(true);
    setError(null); // Limpiar errores previos antes de intentar cargar

    try {
      // Verificar que estemos en la red correcta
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
      console.log(`Balance de ClpTokens cargado: ${balance} ClpT`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido al cargar el balance';
      setError(errorMessage);
      console.error('Error loading balance:', err);
      setClpBalance('0'); // Resetear balance en caso de error
    } finally {
      setIsLoadingBalance(false);
    }
  }, [walletAddress, walletProvider]);

  // Cargar balance automáticamente cuando se conecta la wallet
  useEffect(() => {
    if (walletAddress && walletProvider) {
      loadBalance();
    } else {
      // Resetear balance cuando se desconecta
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
    setClientSecret(null);
    setPaymentIntentId(null);
    setClpAmount(''); // Limpiar cantidad al desconectar
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Solo permitir números y punto decimal
    if (/^\d*\.?\d*$/.test(value)) {
      setClpAmount(value);
    }
  };

  const handleAmountFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsAmountFocused(true);
    // Seleccionar todo el texto para facilitar la edición
    e.target.select();
  };

  const handleAmountBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsAmountFocused(false);
    // No hacer nada al perder el focus
  };

  const handleCreatePaymentIntent = async () => {
    if (!walletAddress) {
      setError('Por favor conecta tu wallet primero');
      return;
    }

    if (!clpAmount || parseFloat(clpAmount) <= 0) {
      setError('Por favor ingresa una cantidad válida');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: parseFloat(clpAmount),
          walletAddress: walletAddress,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al crear la intención de pago');
      }

      setClientSecret(data.clientSecret);
      setPaymentIntentId(data.paymentIntentId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      console.error('Error creating payment intent:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentSuccess = async () => {
    // Recargar balance después del pago exitoso
    if (walletAddress && walletProvider) {
      // Esperar un poco para que la transacción se confirme
      setTimeout(async () => {
        await loadBalance();
      }, 2000);
    }
    // Limpiar estado
    setClientSecret(null);
    setPaymentIntentId(null);
    setClpAmount(''); // Limpiar cantidad después del pago exitoso
  };

  const options: StripeElementsOptions = {
    clientSecret,
    appearance: {
      theme: 'stripe',
    },
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Sección de conexión MetaMask */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">1. Conectar Wallet</h2>
        <MetaMaskButton onConnect={handleConnect} onDisconnect={handleDisconnect} />
      </div>

      {/* Balance de tokens */}
      {walletAddress && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-800">
                <span className="font-medium">Balance de ClpT:</span>{' '}
                {isLoadingBalance ? (
                  <span className="text-blue-600">Cargando...</span>
                ) : (
                  <span className="font-mono text-lg">{parseFloat(clpBalance).toLocaleString('es-CL')} ClpT</span>
                )}
              </p>
            </div>
            {!isLoadingBalance && (
              <button
                onClick={loadBalance}
                className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                title="Actualizar balance"
              >
                🔄
              </button>
            )}
          </div>
        </div>
      )}

      {/* Formulario de compra */}
      {walletAddress && !clientSecret && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">2. Ingresar Cantidad</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                Cantidad de ClpT a comprar
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="amount"
                  value={clpAmount}
                  onChange={handleAmountChange}
                  onFocus={handleAmountFocus}
                  onBlur={handleAmountBlur}
                  placeholder="100"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                  ClpT
                </span>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                {clpAmount ? `Equivalente a ${clpAmount} CLP (1 ClpT = 1 CLP)` : 'Ingresa la cantidad de ClpT que deseas comprar'}
              </p>
            </div>

            <button
              onClick={handleCreatePaymentIntent}
              disabled={isLoading || !clpAmount || parseFloat(clpAmount) <= 0 || isNaN(parseFloat(clpAmount))}
              className="w-full px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors"
            >
              {isLoading ? 'Procesando...' : 'Continuar con el Pago'}
            </button>
          </div>
        </div>
      )}

      {/* Formulario de pago Stripe */}
      {clientSecret && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">3. Completar Pago</h2>
          <Elements stripe={stripePromise} options={options}>
            <CheckoutForm
              onSuccess={handlePaymentSuccess}
              clpAmount={clpAmount}
              paymentIntentId={paymentIntentId}
            />
          </Elements>
        </div>
      )}

      {/* Mensajes de error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}

// Componente interno para el formulario de pago
function CheckoutForm({
  onSuccess,
  clpAmount,
  paymentIntentId,
}: {
  onSuccess: () => void;
  clpAmount: string;
  paymentIntentId: string | null;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const { error: submitError } = await elements.submit();
      if (submitError) {
        setError(submitError.message || 'Error al procesar el formulario');
        setIsProcessing(false);
        return;
      }

      const { error: confirmError } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/success`,
        },
        redirect: 'if_required',
      });

      if (confirmError) {
        setError(confirmError.message || 'Error al procesar el pago');
        setIsProcessing(false);
        return;
      }

      // Pago exitoso, hacer mint de tokens
      if (paymentIntentId) {
        const mintResponse = await fetch('/api/mint-tokens', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            paymentIntentId,
            amount: clpAmount,
          }),
        });

        const mintData = await mintResponse.json();

        if (!mintResponse.ok) {
          throw new Error(mintData.error || 'Error al mintear tokens');
        }

        // Éxito
        onSuccess();
        alert(`¡Pago exitoso! Se han minteado ${clpAmount} ClpT a tu wallet.`);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      console.error('Error processing payment:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}
      <button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors"
      >
        {isProcessing ? 'Procesando...' : `Pagar ${clpAmount} CLP`}
      </button>
    </form>
  );
}

