# 🚀 Guía de Deploy de Contratos

Esta guía te ayudará a desplegar los smart contracts y configurar las aplicaciones.

## 📋 Pasos Rápidos

### 1. Iniciar Anvil (Blockchain Local)

```bash
# Opción 1: Usar el script completo (recomendado)
./restart-all.sh

# Opción 2: Solo iniciar Anvil
anvil --host 0.0.0.0 --port 8545
```

### 2. Desplegar Contratos

```bash
# Desplegar todos los contratos automáticamente
./deploy-contracts.sh
```

Este script:
- ✅ Despliega ClpToken
- ✅ Despliega Ecommerce (usando ClpToken como payment token)
- ✅ Guarda las direcciones en `.contracts.env`

### 3. Configurar Variables de Entorno

Después del deploy, copia las direcciones a tus archivos `.env.local`:

```bash
# Para compra-stablecoin
cat .contracts.env >> stablecoin/compra-stablecoin/.env.local

# Para otras apps (si las necesitas)
cat .contracts.env >> web-admin/.env.local
cat .contracts.env >> web-customer/.env.local
```

O manualmente, agrega estas líneas a tu `.env.local`:

```env
# Blockchain
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_CHAIN_ID=31337

# Smart Contracts (obtener de .contracts.env después del deploy)
NEXT_PUBLIC_CLP_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_ECOMMERCE_ADDRESS=0x...

# Stripe (solo para compra-stablecoin)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
CONTRACT_OWNER_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

## 🔍 Verificar Deploy

### Verificar que los contratos están desplegados:

```bash
# Verificar ClpToken
cast code <CLP_TOKEN_ADDRESS> --rpc-url http://localhost:8545

# Debería mostrar código (no "0x")
```

### Verificar balance en MetaMask:

1. Conecta MetaMask a la red local (Chain ID: 31337)
2. Agrega el token ClpT con la dirección del contrato
3. Deberías ver tu balance de tokens

## 🐛 Solución de Problemas

### Error: "could not decode result data"

**Causa**: El contrato no está desplegado o la dirección es incorrecta.

**Solución**:
1. Verifica que Anvil esté corriendo: `curl http://localhost:8545`
2. Despliega los contratos: `./deploy-contracts.sh`
3. Verifica que `.env.local` tenga la dirección correcta
4. Reinicia la aplicación Next.js

### Error: "La dirección del contrato ClpToken no está configurada"

**Causa**: Falta la variable `NEXT_PUBLIC_CLP_TOKEN_ADDRESS` en `.env.local`.

**Solución**:
1. Ejecuta `./deploy-contracts.sh` para obtener las direcciones
2. Copia las variables a tu `.env.local`
3. Reinicia la aplicación

### Error: "No se encontró un contrato en la dirección"

**Causa**: La dirección está mal configurada o el contrato no está desplegado.

**Solución**:
1. Verifica la dirección en `.contracts.env`
2. Verifica que el contrato esté desplegado: `cast code <ADDRESS> --rpc-url http://localhost:8545`
3. Si no hay código, despliega nuevamente: `./deploy-contracts.sh`

## 📝 Deploy Manual

Si prefieres desplegar manualmente:

### ClpToken

```bash
cd stablecoin/sc
export PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
forge script script/Deploy.s.sol:DeployClpToken --rpc-url http://localhost:8545 --broadcast
```

### Ecommerce

```bash
cd sc-ecommerce
export PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
export PAYMENT_TOKEN_ADDRESS=<CLP_TOKEN_ADDRESS>
forge script script/Deploy.s.sol:DeployScript --rpc-url http://localhost:8545 --broadcast
```

## 🔄 Reiniciar Todo

Si necesitas empezar de cero:

```bash
# Detener todos los servicios
./stop-all.sh

# Limpiar contratos desplegados (si es necesario)
# Anvil se reinicia limpio cada vez

# Reiniciar todo
./restart-all.sh

# Desplegar contratos nuevamente
./deploy-contracts.sh
```

## 📚 Más Información

- Ver balance de tokens: Ver `stablecoin/compra-stablecoin/VERIFICAR_BALANCE.md`
- Configuración de Stripe: Ver `stablecoin/compra-stablecoin/SETUP.md`
- Documentación de contratos: Ver `stablecoin/sc/README.md`


