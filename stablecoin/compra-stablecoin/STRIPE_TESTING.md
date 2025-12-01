# 🧪 Datos de Prueba de Stripe

## 📋 Tarjetas de Prueba

Stripe proporciona tarjetas de prueba predefinidas. Usa estas en el formulario de pago:

### ✅ Pago Exitoso
```
Número: 4242 4242 4242 4242
Fecha: Cualquier fecha futura (ej: 12/25)
CVC: Cualquier 3 dígitos (ej: 123)
Código Postal: Cualquier código válido (ej: 12345)
```

### ❌ Pago Rechazado
```
Número: 4000 0000 0000 0002
Fecha: Cualquier fecha futura
CVC: Cualquier 3 dígitos
Código Postal: Cualquier código válido
```

### 🔐 Requiere Autenticación 3D Secure
```
Número: 4000 0025 0000 3155
Fecha: Cualquier fecha futura
CVC: Cualquier 3 dígitos
Código Postal: Cualquier código válido
```

### 💳 Otras Tarjetas de Prueba
- **Visa**: `4242 4242 4242 4242`
- **Visa (débito)**: `4000 0566 5566 5556`
- **Mastercard**: `5555 5555 5555 4444`
- **American Express**: `3782 822463 10005`
- **Discover**: `6011 1111 1111 1117`

## 🔑 Obtener Claves de Prueba de Stripe

### Paso 1: Crear Cuenta en Stripe

1. Ve a https://stripe.com
2. Crea una cuenta (es gratis)
3. Activa el **modo de prueba** (Test mode)

### Paso 2: Obtener API Keys

1. Ve a https://dashboard.stripe.com/test/apikeys
2. Copia las claves:

**Publishable key** (empieza con `pk_test_`):
```
pk_test_51Q...
```

**Secret key** (empieza con `sk_test_`):
```
sk_test_51Q...
```

⚠️ **IMPORTANTE**: Haz click en "Reveal test key" para ver la clave secreta completa.

### Paso 3: Configurar en .env.local

Edita `stablecoin/compra-stablecoin/.env.local`:

```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51Q... (tu clave real)
STRIPE_SECRET_KEY=sk_test_51Q... (tu clave real)
```

## 🔔 Configurar Webhook para Pruebas Locales

### Opción 1: Usar Stripe CLI (Recomendado)

1. **Instalar Stripe CLI**:
```bash
# Linux
wget https://github.com/stripe/stripe-cli/releases/latest/download/stripe_*_linux_x86_64.tar.gz
tar -xvf stripe_*_linux_x86_64.tar.gz
sudo mv stripe /usr/local/bin/
```

2. **Autenticar**:
```bash
stripe login
```

3. **Iniciar webhook forwarding**:
```bash
stripe listen --forward-to localhost:3002/api/webhook
```

Esto te dará un **Signing secret** que empieza con `whsec_`. Cópialo y agrégalo a `.env.local`:
```env
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Opción 2: Usar ngrok (Alternativa)

1. **Instalar ngrok**: https://ngrok.com/download
2. **Iniciar túnel**:
```bash
ngrok http 3002
```
3. **Copiar la URL** (ej: `https://abc123.ngrok.io`)
4. **Configurar en Stripe Dashboard**:
   - Ve a https://dashboard.stripe.com/test/webhooks
   - Click en "Add endpoint"
   - URL: `https://tu-url-ngrok.ngrok.io/api/webhook`
   - Selecciona eventos: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copia el "Signing secret"

## 📝 Datos de Prueba Completos

### Información de Tarjeta (para formulario)
```
Número: 4242 4242 4242 4242
Fecha: 12/25 (cualquier fecha futura)
CVC: 123 (cualquier 3 dígitos)
Nombre: Test User
Email: test@example.com
Código Postal: 12345
```

### Información de Cuenta Stripe
- **Email de prueba**: Cualquier email válido
- **País**: Cualquier país
- **Moneda**: USD (por defecto en modo prueba)

## 🧪 Probar el Flujo Completo

1. **Inicia el servicio**:
```bash
cd stablecoin/compra-stablecoin
npm run dev
```

2. **Abre**: http://localhost:3002

3. **Conecta MetaMask**:
   - Asegúrate de estar en la red local (localhost:8545)
   - Conecta tu wallet

4. **Ingresa cantidad**: Ej: 100 ClpT

5. **Usa tarjeta de prueba**: `4242 4242 4242 4242`

6. **Verifica**:
   - El pago se procesa exitosamente
   - Los tokens se mintean a tu wallet
   - El balance se actualiza

## 🔍 Verificar Pagos en Stripe Dashboard

1. Ve a https://dashboard.stripe.com/test/payments
2. Verás todos los pagos de prueba realizados
3. Puedes ver detalles, reembolsos, etc.

## ⚠️ Notas Importantes

- **Modo Prueba**: Asegúrate de estar en "Test mode" (no "Live mode")
- **No se cobra dinero real**: Las tarjetas de prueba no realizan cargos reales
- **Claves de prueba**: Solo funcionan en modo prueba, no en producción
- **Webhook local**: Necesitas Stripe CLI o ngrok para recibir webhooks en desarrollo

## 🚀 Comandos Rápidos

```bash
# Iniciar Stripe CLI para webhooks
stripe listen --forward-to localhost:3002/api/webhook

# Ver eventos en tiempo real
stripe listen --print-json

# Probar un pago manualmente
stripe trigger payment_intent.succeeded
```


