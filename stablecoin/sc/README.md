# ClpToken - Chilean Peso Token

Token ERC20 que representa pesos chilenos digitales (1 ClpT = 1 Clp).

## Características

- **Estándar**: ERC20
- **Decimales**: 6 (para representar centavos de peso)
- **Funcionalidad de Mint**: Solo el owner puede crear nuevos tokens
- **Funcionalidad de Burn**: Los usuarios pueden quemar sus propios tokens
- **Eventos de Auditoría**: Eventos para rastrear mints y burns

## Estructura del Contrato

```solidity
contract ClpToken is ERC20, Ownable, ERC20Burnable {
    // Decimales: 6
    // Mint: Solo owner
    // Burn: Cualquier usuario puede quemar sus tokens
}
```

## Instalación

1. Instalar dependencias de Foundry:
```bash
forge install OpenZeppelin/openzeppelin-contracts
```

## Compilación

```bash
forge build
```

## Testing

Ejecutar todos los tests:
```bash
forge test
```

Ejecutar tests con output detallado:
```bash
forge test -vvv
```

### Tests Incluidos

- ✅ Test de deploy
- ✅ Test de mint por owner
- ✅ Test de mint por no-owner (debe fallar)
- ✅ Test de transferencias entre cuentas
- ✅ Test de approve y transferFrom
- ✅ Test de burn
- ✅ Test de burnFrom
- ✅ Test de múltiples mints
- ✅ Test de mint inicial (1,000,000 tokens)

## Deploy

### Deploy en Anvil (Red Local)

1. Iniciar Anvil:
```bash
anvil
```

2. Configurar variable de entorno con la clave privada de Anvil:
```bash
export PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

3. Deployar el contrato:
```bash
forge script script/Deploy.s.sol:DeployClpToken --rpc-url http://localhost:8545 --broadcast
```

O usando el script alternativo:
```bash
forge script script/DeployClpToken.s.sol:DeployClpTokenAlt --rpc-url http://localhost:8545 --broadcast
```

### Deploy en otras redes

Para deployar en otras redes, simplemente cambia el `--rpc-url`:

```bash
# Sepolia Testnet
forge script script/Deploy.s.sol:DeployClpToken \
  --rpc-url $SEPOLIA_RPC_URL \
  --broadcast \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY
```

## Funciones Principales

### `mint(address to, uint256 amount)`
Crea nuevos tokens. Solo puede ser ejecutada por el owner.

**Parámetros:**
- `to`: Dirección que recibirá los tokens
- `amount`: Cantidad de tokens a mintear (en unidades más pequeñas, considerando 6 decimales)

**Ejemplo:**
```solidity
// Mintear 1000 ClpT (considerando 6 decimales)
clpToken.mint(userAddress, 1000 * 10**6);
```

### `burn(uint256 amount)`
Quema tokens del caller.

**Parámetros:**
- `amount`: Cantidad de tokens a quemar

### `burnFrom(address account, uint256 amount)`
Quema tokens de otra cuenta (requiere aprobación previa).

**Parámetros:**
- `account`: Cuenta de la cual se queman los tokens
- `amount`: Cantidad de tokens a quemar

## Eventos

### `TokensMinted(address indexed to, uint256 amount, address indexed minter)`
Emitido cuando se mintean nuevos tokens.

### `TokensBurned(address indexed from, uint256 amount)`
Emitido cuando se queman tokens.

## Mint Inicial

El script de deploy automáticamente hace un mint inicial de **1,000,000 ClpT** al deployer.

## Conversión de Unidades

El token usa 6 decimales, por lo que:
- 1 ClpT = 1,000,000 unidades más pequeñas
- Para representar 100 ClpT: `100 * 10**6`
- Para representar 0.5 ClpT: `500000` (0.5 * 10**6)

## Licencia

MIT

