# Ecommerce con Blockchain

Aplicación completa de ecommerce con blockchain utilizando Ethereum, smart contracts y Next.js.

## 🏗️ Arquitectura del Proyecto

```
ecommerce/
├── stablecoin/
│   ├── sc/                          # Smart Contract EuroToken (ERC20)
│   ├── compra-stablecoin/           # App para comprar tokens con Stripe
│   └── pasarela-de-pago/            # Pasarela de pagos con tokens
├── sc-ecommerce/                    # Smart Contract E-commerce
├── web-admin/                        # Panel de administración
├── web-customer/                     # Tienda online para clientes
└── restart-all.sh                    # Script de deploy completo
```

## 🛠️ Tecnologías Utilizadas

### Blockchain y Smart Contracts
- **Solidity**: Lenguaje para smart contracts
- **Foundry/Forge**: Framework de desarrollo y testing
- **Anvil**: Blockchain local para desarrollo
- **Ethers.js v6**: Librería para interactuar con Ethereum

### Frontend
- **Next.js 15**: Framework React con App Router
- **TypeScript**: Tipado estático
- **Tailwind CSS**: Estilos
- **MetaMask**: Wallet de criptomonedas

### Pagos
- **Stripe**: Procesamiento de pagos fiat
- **ERC20**: Estándar de token para EuroToken

## 🚀 Inicio Rápido

### Prerrequisitos

1. **Node.js** (v18 o superior)
2. **Foundry** - Instalar con:
   ```bash
   curl -L https://foundry.paradigm.xyz | bash
   foundryup
   ```

### Instalación y Deploy

1. **Ejecutar el script de deploy completo:**
   ```bash
   ./restart-all.sh
   ```

   Este script:
   - Inicia Anvil (blockchain local)
   - Compila los smart contracts
   - Instala dependencias de Next.js
   - Inicia todas las aplicaciones

2. **Servicios disponibles:**
   - Anvil (Blockchain local): http://localhost:8545
   - Web Admin: http://localhost:3000
   - Web Customer: http://localhost:3001
   - Compra Stablecoin: http://localhost:3002
   - Pasarela de Pago: http://localhost:3003

3. **Detener todos los servicios:**
   ```bash
   ./stop-all.sh
   ```

## 📁 Estructura de Proyectos

### Smart Contracts

#### `stablecoin/sc/` - EuroToken (ERC20)
Token ERC20 estándar para el ecommerce.

**Comandos:**
```bash
cd stablecoin/sc
forge build          # Compilar
forge test           # Ejecutar tests
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
```

#### `sc-ecommerce/` - Contrato E-commerce
Smart contract principal para gestionar productos, órdenes y pagos.

**Comandos:**
```bash
cd sc-ecommerce
forge build          # Compilar
forge test           # Ejecutar tests
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
```

### Aplicaciones Frontend

#### `web-admin/` - Panel de Administración
Panel para administradores para gestionar productos y órdenes.

**Comandos:**
```bash
cd web-admin
npm install
npm run dev          # http://localhost:3000
```

#### `web-customer/` - Tienda Online
Tienda para clientes finales.

**Comandos:**
```bash
cd web-customer
npm install
npm run dev          # http://localhost:3001
```

#### `stablecoin/compra-stablecoin/` - Compra de Tokens
Aplicación para comprar EuroToken con Stripe.

**Comandos:**
```bash
cd stablecoin/compra-stablecoin
npm install
npm run dev          # http://localhost:3002
```

#### `stablecoin/pasarela-de-pago/` - Pasarela de Pago
Pasarela para realizar pagos con tokens.

**Comandos:**
```bash
cd stablecoin/pasarela-de-pago
npm install
npm run dev          # http://localhost:3003
```

## 🔧 Configuración

### Variables de Entorno

Cada proyecto Next.js necesita un archivo `.env.local` con las siguientes variables:

```env
# Blockchain
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_CHAIN_ID=31337

# Smart Contracts
NEXT_PUBLIC_EURO_TOKEN_ADDRESS=<dirección del contrato>
NEXT_PUBLIC_ECOMMERCE_ADDRESS=<dirección del contrato>

# Stripe (solo para compra-stablecoin)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=<tu clave pública de Stripe>
STRIPE_SECRET_KEY=<tu clave secreta de Stripe>
```

## 🧪 Testing

### Smart Contracts
```bash
# En cada directorio de smart contract
forge test
forge test -vvv  # Modo verbose
```

## 📝 Desarrollo

### Workflow Recomendado

1. Iniciar Anvil en una terminal:
   ```bash
   anvil
   ```

2. Desplegar contratos:
   ```bash
   cd stablecoin/sc
   forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
   
   cd ../../sc-ecommerce
   forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
   ```

3. Copiar direcciones de contratos a los archivos `.env.local` de los proyectos Next.js

4. Iniciar aplicaciones frontend según necesidad

## 📄 Licencia

MIT

