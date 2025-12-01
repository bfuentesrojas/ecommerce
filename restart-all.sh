#!/bin/bash

# Script de deploy completo para el ecommerce con blockchain
# Este script inicializa todos los servicios necesarios

set -e

echo "🚀 Iniciando deploy completo del ecommerce con blockchain..."

# Colores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Función para verificar si un comando existe
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Verificar dependencias
echo -e "${BLUE}📦 Verificando dependencias...${NC}"

if ! command_exists foundryup; then
    echo -e "${YELLOW}⚠️  Foundry no está instalado. Instalando...${NC}"
    curl -L https://foundry.paradigm.xyz | bash
    foundryup
fi

if ! command_exists node; then
    echo -e "${YELLOW}⚠️  Node.js no está instalado. Por favor instálalo desde https://nodejs.org${NC}"
    exit 1
fi

# 1. Iniciar Anvil (blockchain local)
echo -e "${BLUE}⛓️  Iniciando Anvil (blockchain local)...${NC}"
pkill -f anvil || true
anvil --host 0.0.0.0 --port 8545 > anvil.log 2>&1 &
ANVIL_PID=$!
echo -e "${GREEN}✓ Anvil iniciado (PID: $ANVIL_PID)${NC}"
sleep 3

# 2. Compilar y desplegar smart contracts
echo -e "${BLUE}📝 Compilando smart contracts...${NC}"

# EuroToken
cd stablecoin/sc
if [ ! -d "lib" ]; then
    # Inicializar git si no existe (necesario para forge install)
    if [ ! -d ".git" ]; then
        echo -e "${YELLOW}⚠️  Inicializando git en stablecoin/sc (necesario para forge install)...${NC}"
        git init
        git config user.email "dev@example.com" || true
        git config user.name "Dev" || true
    fi
    forge install OpenZeppelin/openzeppelin-contracts
fi
forge build
echo -e "${GREEN}✓ EuroToken compilado${NC}"

# Ecommerce
cd ../../sc-ecommerce
if [ ! -d "lib" ]; then
    # Inicializar git si no existe (necesario para forge install)
    if [ ! -d ".git" ]; then
        echo -e "${YELLOW}⚠️  Inicializando git en sc-ecommerce (necesario para forge install)...${NC}"
        git init
        git config user.email "dev@example.com" || true
        git config user.name "Dev" || true
    fi
    forge install OpenZeppelin/openzeppelin-contracts
fi
forge build
echo -e "${GREEN}✓ Ecommerce compilado${NC}"

cd ..

# 3. Instalar dependencias de los proyectos Next.js
echo -e "${BLUE}📦 Instalando dependencias de Next.js...${NC}"

for dir in web-admin web-customer stablecoin/compra-stablecoin stablecoin/pasarela-de-pago; do
    if [ -d "$dir" ]; then
        echo -e "${BLUE}  Instalando dependencias en $dir...${NC}"
        cd "$dir"
        if [ ! -d "node_modules" ]; then
            npm install
        fi
        cd - > /dev/null
        echo -e "${GREEN}  ✓ $dir listo${NC}"
    fi
done

# 4. Iniciar servicios Next.js en background
echo -e "${BLUE}🌐 Iniciando aplicaciones Next.js...${NC}"

# Web Admin (puerto 3000)
cd web-admin
npm run dev > ../web-admin.log 2>&1 &
WEB_ADMIN_PID=$!
echo -e "${GREEN}✓ Web Admin iniciado en http://localhost:3000 (PID: $WEB_ADMIN_PID)${NC}"
cd ..

# Web Customer (puerto 3001)
cd web-customer
npm run dev > ../web-customer.log 2>&1 &
WEB_CUSTOMER_PID=$!
echo -e "${GREEN}✓ Web Customer iniciado en http://localhost:3001 (PID: $WEB_CUSTOMER_PID)${NC}"
cd ..

# Compra Stablecoin (puerto 3002)
cd stablecoin/compra-stablecoin
npm run dev > ../../compra-stablecoin.log 2>&1 &
COMPRA_STABLECOIN_PID=$!
echo -e "${GREEN}✓ Compra Stablecoin iniciado en http://localhost:3002 (PID: $COMPRA_STABLECOIN_PID)${NC}"
cd ../..

# Pasarela de Pago (puerto 3003)
cd stablecoin/pasarela-de-pago
npm run dev > ../../pasarela-de-pago.log 2>&1 &
PASARELA_PID=$!
echo -e "${GREEN}✓ Pasarela de Pago iniciado en http://localhost:3003 (PID: $PASARELA_PID)${NC}"
cd ../..

# Guardar PIDs en un archivo para poder detenerlos después
echo "$ANVIL_PID" > .pids
echo "$WEB_ADMIN_PID" >> .pids
echo "$WEB_CUSTOMER_PID" >> .pids
echo "$COMPRA_STABLECOIN_PID" >> .pids
echo "$PASARELA_PID" >> .pids

echo ""
echo -e "${GREEN}✅ Deploy completo finalizado!${NC}"
echo ""
echo -e "${BLUE}Servicios disponibles:${NC}"
echo -e "  • Anvil (Blockchain local): http://localhost:8545"
echo -e "  • Web Admin: http://localhost:3000"
echo -e "  • Web Customer: http://localhost:3001"
echo -e "  • Compra Stablecoin: http://localhost:3002"
echo -e "  • Pasarela de Pago: http://localhost:3003"
echo ""
echo -e "${YELLOW}Para detener todos los servicios, ejecuta: ./stop-all.sh${NC}"
echo -e "${YELLOW}Los logs están disponibles en: *.log${NC}"

