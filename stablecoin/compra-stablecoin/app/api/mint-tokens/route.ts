import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { JsonRpcProvider, Wallet, Contract, parseUnits } from 'ethers';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-11-20.acacia',
});

const CLP_TOKEN_ABI = [
  'function mint(address to, uint256 amount)',
];

export async function POST(request: NextRequest) {
  try {
    const { paymentIntentId, amount } = await request.json();

    if (!paymentIntentId) {
      return NextResponse.json(
        { error: 'paymentIntentId es requerido' },
        { status: 400 }
      );
    }

    if (!amount) {
      return NextResponse.json(
        { error: 'La cantidad es requerida' },
        { status: 400 }
      );
    }

    // Verificar que el pago fue exitoso
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return NextResponse.json(
        { error: 'El pago no ha sido completado exitosamente' },
        { status: 400 }
      );
    }

    // Verificar que no se haya minteado ya (usando metadata)
    if (paymentIntent.metadata.minted === 'true') {
      return NextResponse.json(
        { error: 'Los tokens ya han sido minteados para este pago' },
        { status: 400 }
      );
    }

    const walletAddress = paymentIntent.metadata.walletAddress;
    if (!walletAddress) {
      return NextResponse.json(
        { error: 'Dirección de wallet no encontrada en el pago' },
        { status: 400 }
      );
    }

    // Obtener el owner del contrato (quien puede hacer mint)
    const ownerPrivateKey = process.env.CONTRACT_OWNER_PRIVATE_KEY;
    if (!ownerPrivateKey) {
      return NextResponse.json(
        { error: 'Configuración del owner no encontrada' },
        { status: 500 }
      );
    }

    const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL || 'http://localhost:8545';
    const contractAddress = process.env.NEXT_PUBLIC_CLP_TOKEN_ADDRESS;

    if (!contractAddress) {
      return NextResponse.json(
        { error: 'Dirección del contrato no configurada' },
        { status: 500 }
      );
    }

    // Conectar a la blockchain y hacer mint
    const provider = new JsonRpcProvider(rpcUrl);
    const wallet = new Wallet(ownerPrivateKey, provider);
    const contract = new Contract(contractAddress, CLP_TOKEN_ABI, wallet);

    // Convertir cantidad a unidades base (6 decimales)
    const amountInWei = parseUnits(amount, 6);

    // Ejecutar mint
    const tx = await contract.mint(walletAddress, amountInWei);
    await tx.wait(); // Esperar confirmación

    // Marcar como minteado en Stripe
    await stripe.paymentIntents.update(paymentIntentId, {
      metadata: {
        ...paymentIntent.metadata,
        minted: 'true',
        mintTxHash: tx.hash,
      },
    });

    return NextResponse.json({
      success: true,
      txHash: tx.hash,
      amount,
      walletAddress,
    });
  } catch (error) {
    console.error('Error minting tokens:', error);
    
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Error al mintear tokens' },
      { status: 500 }
    );
  }
}

