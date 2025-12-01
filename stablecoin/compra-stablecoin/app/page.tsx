import ClpTokenPurchase from '@/components/ClpTokenPurchase';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            Compra ClpToken
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Compra tokens ClpT usando tu tarjeta de crédito (1 ClpT = 1 CLP)
          </p>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ClpTokenPurchase />
      </main>
    </div>
  );
}

