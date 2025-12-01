# Configuración de Variables de Entorno

## ✅ Variables ya configuradas

El archivo `.env.local` ya tiene configuradas las siguientes variables:

- ✅ `NEXT_PUBLIC_RPC_URL` - http://localhost:8545
- ✅ `NEXT_PUBLIC_CHAIN_ID` - 31337
- ✅ `NEXT_PUBLIC_CLP_TOKEN_ADDRESS` - 0x5FbDB2315678afecb367f032d93F642f64180aa3
- ✅ `CONTRACT_OWNER_PRIVATE_KEY` - Clave privada del owner (primera cuenta de Anvil)

## 🔑 Configurar Stripe

### Paso 1: Crear cuenta en Stripe

1. Ve a https://stripe.com y crea una cuenta
2. Activa el modo de prueba (Test mode)

### Paso 2: Obtener API Keys

1. Ve a https://dashboard.stripe.com/test/apikeys
2. Copia las siguientes claves:

**Publishable key** (empieza con `pk_test_`):
```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51Q...
```

**Secret key** (empieza con `sk_test_`):
```
STRIPE_SECRET_KEY=sk_test_51Q...
```

### Paso 3: Configurar Webhook (Opcional pero recomendado)

1. Ve a https://dashboard.stripe.com/test/webhooks
2. Click en "Add endpoint"
3. URL del endpoint: `http://localhost:3002/api/webhook` (para desarrollo local)
   - Para producción: `https://tu-dominio.com/api/webhook`
4. Selecciona eventos:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
5. Copia el "Signing secret" (empieza con `whsec_`):
```
STRIPE_WEBHOOK_SECRET=stripe listen --forward-to localhost:4242/webhook
```

### Paso 4: Actualizar .env.local

Edita el archivo `.env.local` y reemplaza los valores de ejemplo con tus claves reales:

```bash
cd stablecoin/compra-stablecoin
nano .env.local  # o usa tu editor preferido
```

## 📝 Verificación

Después de configurar, verifica que todas las variables estén correctas:

```bash
cd stablecoin/compra-stablecoin
cat .env.local | grep -v "^#" | grep -v "^$"
```

Deberías ver:
- `NEXT_PUBLIC_RPC_URL=http://localhost:8545`
- `NEXT_PUBLIC_CHAIN_ID=31337`
- `NEXT_PUBLIC_CLP_TOKEN_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...` (tu clave real)
- `STRIPE_SECRET_KEY=sk_test_...` (tu clave real)
- `STRIPE_WEBHOOK_SECRET=whsec_...` (opcional)
- `CONTRACT_OWNER_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

## 🧪 Probar la configuración

1. Asegúrate de que Anvil esté corriendo:
```bash
anvil
```

2. Inicia la aplicación:
```bash
cd stablecoin/compra-stablecoin
npm run dev
```

3. Abre http://localhost:3002 en tu navegador

4. Prueba con tarjetas de prueba de Stripe:
   - **Pago exitoso**: `4242 4242 4242 4242`
   - **Pago rechazado**: `4000 0000 0000 0002`
   - Fecha: cualquier fecha futura
   - CVC: cualquier 3 dígitos

## ⚠️ Notas Importantes

- **NUNCA** subas el archivo `.env.local` a Git (ya está en .gitignore)
- Las claves de prueba (`pk_test_`, `sk_test_`) son seguras para desarrollo
- Para producción, usa claves de producción (`pk_live_`, `sk_live_`)
- El `CONTRACT_OWNER_PRIVATE_KEY` debe ser la clave del owner del contrato ClpToken

