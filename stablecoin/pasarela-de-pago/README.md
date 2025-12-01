# 💳 Pasarela de Pago con ClpToken

Pasarela de pagos para realizar transacciones con ClpTokens entre clientes y comerciantes.

## 🚀 Características

- ✅ Conexión con MetaMask
- ✅ Verificación de saldo en tiempo real
- ✅ Procesamiento de pagos con ClpToken
- ✅ Manejo de errores completo
- ✅ Redirección automática después del pago
- ✅ Interfaz intuitiva y segura

## 📋 Uso

### Parámetros de URL

La pasarela acepta los siguientes parámetros en la URL:

```
http://localhost:3003/?
  merchant_address=0x...      # Dirección del comerciante (requerido)
  amount=100.50                # Monto en ClpT (requerido)
  invoice=INV-001              # ID de factura (requerido)
  date=2025-10-15              # Fecha (opcional)
  redirect=http://...          # URL de retorno (opcional)
```

### Ejemplo de Uso

```html
<!-- Desde tu tienda, redirige al usuario a la pasarela -->
<a href="http://localhost:3003/?merchant_address=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb&amount=100.50&invoice=INV-001&redirect=http://localhost:3001/checkout/success">
  Pagar con ClpToken
</a>
```

### Flujo de Pago

1. **Usuario es redirigido** desde la tienda con datos de pago
2. **Conecta MetaMask** para autenticarse
3. **Confirma monto y destinatario** - La pasarela muestra todos los detalles
4. **Verifica saldo** - Se comprueba automáticamente si tiene suficiente saldo
5. **Aprueba transferencia** - El usuario confirma la transacción en MetaMask
6. **Se ejecuta el pago** - Los tokens se transfieren directamente al comerciante
7. **Redirección** - Después de 3 segundos, redirige a la URL de retorno (si está configurada)

## 🔧 Configuración

### Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
# Blockchain
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_CHAIN_ID=31337

# Smart Contracts
NEXT_PUBLIC_CLP_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_ECOMMERCE_ADDRESS=0x...
```

### Obtener Direcciones de Contratos

Ejecuta el script de deploy para obtener las direcciones:

```bash
cd /home/bfuentes/codecrypto/ecommerce
./deploy-contracts.sh
cat .contracts.env >> stablecoin/pasarela-de-pago/.env.local
```

## 🛠️ Desarrollo

### Instalar Dependencias

```bash
npm install
```

### Ejecutar en Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en http://localhost:3003

## 📝 Parámetros de Retorno

Cuando se completa un pago exitoso, la pasarela redirige a la URL especificada en `redirect` con los siguientes parámetros:

- `status=success` - Estado del pago
- `tx_hash=0x...` - Hash de la transacción
- `invoice=INV-001` - ID de la factura

Ejemplo:
```
http://localhost:3001/checkout/success?status=success&tx_hash=0x123...&invoice=INV-001
```

## ⚠️ Manejo de Errores

La pasarela maneja los siguientes errores:

### Saldo Insuficiente
- Muestra un mensaje claro indicando el saldo actual y el requerido
- Proporciona un enlace para comprar más tokens

### Rechazo de Transacción
- El usuario puede intentar nuevamente
- Se muestra un mensaje de error claro

### Red Incorrecta
- Verifica que el usuario esté en la red correcta (Chain ID 31337)
- Muestra un mensaje si la red no coincide

### Timeout de Red
- Maneja errores de conexión con la blockchain
- Permite reintentar la operación

## 🔒 Seguridad

- Todas las transacciones se procesan directamente en la blockchain
- No se almacenan datos sensibles
- Las aprobaciones y transferencias son verificadas antes de ejecutarse
- El usuario tiene control total sobre sus tokens

## 📚 Integración con Tienda

Para integrar la pasarela en tu tienda:

```typescript
// Ejemplo en React/Next.js
function CheckoutButton({ order }) {
  const redirectToPayment = () => {
    const params = new URLSearchParams({
      merchant_address: '0x...', // Tu dirección
      amount: order.total.toString(),
      invoice: order.id,
      redirect: `${window.location.origin}/checkout/success`
    });
    
    window.location.href = `http://localhost:3003/?${params.toString()}`;
  };

  return (
    <button onClick={redirectToPayment}>
      Pagar con ClpToken
    </button>
  );
}
```

## 🧪 Testing

Para probar la pasarela:

1. Asegúrate de tener ClpTokens en tu wallet
2. Si no tienes, compra tokens en http://localhost:3002
3. Usa la URL de ejemplo con tus propios parámetros
4. Conecta MetaMask y procesa el pago

## 📄 Licencia

MIT


