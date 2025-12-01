import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-11-20.acacia',
});

export async function POST(request: NextRequest) {
  try {
    const { amount, walletAddress } = await request.json();

    // Validaciones
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'La cantidad debe ser mayor a 0' },
        { status: 400 }
      );
    }

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'La dirección de wallet es requerida' },
        { status: 400 }
      );
    }

    // Crear Payment Intent en Stripe
    // Nota: Stripe usa centavos, pero como 1 ClpT = 1 CLP, convertimos directamente
    // En producción, deberías tener una tasa de conversión CLP/USD
    const amountInCents = Math.round(amount * 100); // Convertir CLP a centavos (asumiendo 1 CLP = 1 centavo USD para desarrollo)

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'usd', // En producción, usar 'clp' si Stripe lo soporta en tu región
      metadata: {
        walletAddress,
        clpAmount: amount.toString(),
        type: 'clp_token_purchase',
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    
    if (error instanceof Stripe.errors.StripeError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}


