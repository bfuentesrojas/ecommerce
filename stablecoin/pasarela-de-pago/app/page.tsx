'use client';

import { Suspense } from 'react';
import PaymentGateway from '@/components/PaymentGateway';

function PaymentGatewayWrapper() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <Suspense fallback={
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          </div>
        </div>
      }>
        <PaymentGateway />
      </Suspense>
    </div>
  );
}

export default function Home() {
  return <PaymentGatewayWrapper />;
}

