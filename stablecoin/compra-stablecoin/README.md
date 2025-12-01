# Compra ClpToken con Stripe

Aplicación para comprar tokens ClpT usando tarjeta de crédito a través de Stripe.

## 🚀 Características

- ✅ Conexión con MetaMask
- ✅ Compra de tokens con tarjeta de crédito (Stripe)
- ✅ Mint automático de tokens después del pago
- ✅ Visualización de balance de tokens
- ✅ Webhooks para confirmación de pagos

## 📋 Prerrequisitos

1. **Cuenta de Stripe** (modo prueba o producción)
2. **MetaMask** instalado en el navegador
3. **Anvil** corriendo (blockchain local)
4. **Contrato ClpToken** desplegado

## 🔧 Configuración

### 1. Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
# Blockchain
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_CHAIN_ID=31337

# Smart Contract Address (obtener del deploy)
NEXT_PUBLIC_CLP_TOKEN_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3

# Stripe Keys (obtener de https://dashboard.stripe.com/apikeys)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Contract Owner Private Key (clave privada del owner del contrato)
CONTRACT_OWNER_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

### 2. Configurar Stripe

1. **Crear cuenta en Stripe**: https://stripe.com
2. **Obtener API Keys**:
   - Ve a https://dashboard.stripe.com/test/apikeys
   - Copia la "Publishable key" y "Secret key"
3. **Configurar Webhook** (opcional pero recomendado):
   - Ve a https://dashboard.stripe.com/test/webhooks
   - Agrega endpoint: `https://tu-dominio.com/api/webhook`
   - Selecciona eventos: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copia el "Signing secret"

### 3. Instalar Dependencias

```bash
npm install
```

## 🏃 Ejecutar

```bash
npm run dev
```

La aplicación estará disponible en http://localhost:3002

## 💳 Tarjetas de Prueba de Stripe

Para testing, usa estas tarjetas:

- **Pago exitoso**: `4242 4242 4242 4242`
- **Pago rechazado**: `4000 0000 0000 0002`
- **Requiere autenticación**: `4000 0025 0000 3155`

Fecha de expiración: cualquier fecha futura  
CVC: cualquier 3 dígitos  
Código postal: cualquier código válido

## 🔄 Flujo de Compra

1. **Usuario conecta MetaMask**
   - Se muestra el botón de conexión
   - Al conectar, se muestra la dirección y balance

2. **Usuario ingresa cantidad**
   - Ingresa cantidad de ClpT a comprar
   - Equivalente en CLP (1 ClpT = 1 CLP)

3. **Crear Payment Intent**
   - Frontend llama a `/api/create-payment-intent`
   - Backend crea Payment Intent en Stripe
   - Retorna `clientSecret`

4. **Procesar Pago**
   - Usuario completa formulario de Stripe Elements
   - Stripe procesa el pago

5. **Mint de Tokens**
   - Frontend llama a `/api/mint-tokens`
   - Backend verifica que el pago fue exitoso
   - Ejecuta mint en el contrato ClpToken
   - Marca el pago como minteado

## 🔒 Seguridad

- ✅ Validación de pagos antes de mint
- ✅ Prevención de doble mint (verificación en metadata)
- ✅ Verificación de estado del Payment Intent
- ✅ Claves privadas solo en servidor (nunca en frontend)

## 🧪 Testing

1. Inicia Anvil:
```bash
anvil
```

2. Despliega el contrato ClpToken (ver `stablecoin/sc/README.md`)

3. Configura las variables de entorno

4. Inicia la aplicación:
```bash
npm run dev
```

5. Prueba el flujo completo:
   - Conecta MetaMask
   - Ingresa cantidad
   - Usa tarjeta de prueba de Stripe
   - Verifica que los tokens se mintearon

## 📝 Notas Importantes

- **En producción**: Cambia a claves de producción de Stripe
- **Tasa de conversión**: Actualmente asume 1 CLP = 1 centavo USD. Ajusta según necesidad
- **Webhooks**: Configura webhooks en producción para mejor confiabilidad
- **Gas fees**: El owner del contrato paga los gas fees del mint

## 🐛 Troubleshooting

### Error: "MetaMask no está instalado"
- Instala MetaMask desde https://metamask.io

### Error: "Error al crear payment intent"
- Verifica que `STRIPE_SECRET_KEY` esté configurado correctamente
- Verifica que la clave sea válida (no esté revocada)

### Error: "Error al mintear tokens"
- Verifica que `CONTRACT_OWNER_PRIVATE_KEY` sea la clave del owner
- Verifica que el contrato esté desplegado en la red correcta
- Verifica que Anvil esté corriendo

### Tokens no aparecen en MetaMask
- Agrega el token manualmente usando la dirección del contrato
- Verifica que estés en la red correcta (localhost:8545)



