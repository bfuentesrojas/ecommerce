# 💰 Cómo Verificar el Balance de ClpTokens

## 📍 Dónde se Almacena el Balance

El balance de ClpTokens se almacena en el **Smart Contract ClpToken** en la blockchain:

- **Contrato**: `0x5FbDB2315678afecb367f032d93F642f64180aa3`
- **Red**: Local (Anvil) - Chain ID: 31337
- **Almacenamiento**: En el mapping `balanceOf(address => uint256)` del contrato

## 🔍 Verificar Balance desde Terminal

### Opción 1: Usando Cast (Foundry)

```bash
# Reemplaza <TU_DIRECCION> con tu dirección de wallet
cast call 0x5FbDB2315678afecb367f032d93F642f64180aa3 \
  "balanceOf(address)(uint256)" \
  <TU_DIRECCION> \
  --rpc-url http://localhost:8545
```

**Ejemplo:**
```bash
cast call 0x5FbDB2315678afecb367f032d93F642f64180aa3 \
  "balanceOf(address)(uint256)" \
  0x1804c8AB1F12E6bbf3894d4083f33e07309d1f38 \
  --rpc-url http://localhost:8545
```

El resultado estará en unidades base (6 decimales). Para convertir a ClpT:
- Si el resultado es `5000000000`, eso es `5000 ClpT` (5000000000 / 1000000 = 5000)

### Opción 2: Convertir a ClpT

```bash
BALANCE=$(cast call 0x5FbDB2315678afecb367f032d93F642f64180aa3 \
  "balanceOf(address)(uint256)" \
  <TU_DIRECCION> \
  --rpc-url http://localhost:8545 2>/dev/null | grep -oE '[0-9]+' | head -1)

echo "Balance: $(echo "scale=2; $BALANCE / 1000000" | bc) ClpT"
```

## 🦊 Ver Balance en MetaMask

### Paso 1: Agregar el Token a MetaMask

1. **Abre MetaMask**
2. **Asegúrate de estar en la red local**:
   - Network: `Localhost 8545`
   - Chain ID: `31337`

3. **Agrega el token**:
   - Click en "Import tokens" (abajo de la lista de tokens)
   - O ve a: Settings → Networks → Localhost 8545 → Add Token
   - **Token Contract Address**: `0x5FbDB2315678afecb367f032d93F642f64180aa3`
   - **Token Symbol**: `ClpT` (se detecta automáticamente)
   - **Decimals**: `6` (se detecta automáticamente)
   - Click en "Add Custom Token"

4. **Verifica el balance**:
   - El token aparecerá en tu wallet
   - Deberías ver: `5000 ClpT` (o la cantidad que compraste)

### Paso 2: Verificar en la Aplicación

La aplicación web también muestra el balance:
- Abre: http://localhost:3002
- Conecta tu wallet
- Verás el balance en la sección "Balance de ClpT"

## 📊 Verificar Transacciones

### Ver la Transacción de Mint

```bash
# Obtener el hash de la transacción desde los logs de la aplicación
# O buscar en Anvil:
cast tx <TX_HASH> --rpc-url http://localhost:8545
```

### Ver Eventos del Contrato

```bash
# Ver eventos de mint
cast logs --from-block 0 \
  "TokensMinted(address,uint256,address)" \
  --address 0x5FbDB2315678afecb367f032d93F642f64180aa3 \
  --rpc-url http://localhost:8545
```

## 🔢 Conversión de Unidades

El contrato usa **6 decimales**, por lo que:

- **1 ClpT** = `1,000,000` unidades base
- **5000 ClpT** = `5,000,000,000` unidades base
- **0.5 ClpT** = `500,000` unidades base

### Ejemplo de Conversión

```bash
# Si el balance es 5000000000 (unidades base)
# Dividir por 1,000,000 para obtener ClpT
# 5000000000 / 1000000 = 5000 ClpT
```

## ✅ Verificación Rápida

### Script de Verificación

```bash
#!/bin/bash
CONTRACT="0x5FbDB2315678afecb367f032d93F642f64180aa3"
ADDRESS="<TU_DIRECCION>"  # Reemplaza con tu dirección

echo "Verificando balance de ClpTokens..."
BALANCE=$(cast call $CONTRACT "balanceOf(address)(uint256)" $ADDRESS --rpc-url http://localhost:8545 2>/dev/null | grep -oE '[0-9]+' | head -1)

if [ ! -z "$BALANCE" ]; then
  CLPT=$(echo "scale=2; $BALANCE / 1000000" | bc)
  echo "✅ Balance: $CLPT ClpT"
  echo "   (Unidades base: $BALANCE)"
else
  echo "❌ No se pudo obtener el balance"
fi
```

## 🐛 Solución de Problemas

### El balance no aparece en MetaMask

1. **Verifica la red**: Debe ser "Localhost 8545" (Chain ID: 31337)
2. **Verifica la dirección del contrato**: `0x5FbDB2315678afecb367f032d93F642f64180aa3`
3. **Agrega el token manualmente** (ver Paso 1 arriba)
4. **Verifica el balance desde terminal** para confirmar que existe

### El balance es 0 después de comprar

1. **Verifica la transacción de mint**:
   ```bash
   # Busca en los logs de la aplicación o en Anvil
   # Debe haber una transacción exitosa
   ```

2. **Verifica que el mint se ejecutó**:
   - Revisa los logs de `/api/mint-tokens`
   - Debe mostrar `success: true` y un `txHash`

3. **Verifica la dirección de wallet**:
   - Asegúrate de que la dirección que usaste para comprar sea la misma que estás verificando

## 📝 Notas Importantes

- **El balance está en la blockchain**: No depende de MetaMask, está en el contrato
- **MetaMask solo muestra**: MetaMask lee el balance del contrato, no lo almacena
- **Persistencia**: El balance persiste mientras Anvil esté corriendo (en desarrollo local)
- **Producción**: En producción, el balance persiste permanentemente en la blockchain



