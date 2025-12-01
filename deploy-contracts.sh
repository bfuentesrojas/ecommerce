#!/bin/bash

# Script para desplegar los smart contracts en Anvil
# Guarda las direcciones en .contracts.env para usar en las apps

set -e

# Colores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Desplegando smart contracts en Anvil...${NC}"

# Verificar que Anvil esté corriendo
if ! curl -s http://localhost:8545 > /dev/null 2>&1; then
    echo -e "${RED}❌ Error: Anvil no está corriendo en http://localhost:8545${NC}"
    echo -e "${YELLOW}Por favor, inicia Anvil primero o ejecuta ./restart-all.sh${NC}"
    exit 1
fi

# Clave privada por defecto de Anvil (primera cuenta)
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
export PRIVATE_KEY

# 1. Desplegar ClpToken
echo -e "${BLUE}📝 Desplegando ClpToken...${NC}"
cd stablecoin/sc

# Compilar si es necesario
forge build > /dev/null 2>&1 || forge build

# Desplegar y capturar la dirección
DEPLOY_OUTPUT=$(forge script script/Deploy.s.sol:DeployClpToken --rpc-url http://localhost:8545 --broadcast --private-key $PRIVATE_KEY 2>&1)
CLP_TOKEN_ADDRESS=$(echo "$DEPLOY_OUTPUT" | grep -oP 'ClpToken deployed at:\s*\K0x[a-fA-F0-9]{40}' || echo "")

if [ -z "$CLP_TOKEN_ADDRESS" ]; then
    # Intentar extraer de otra forma
    CLP_TOKEN_ADDRESS=$(echo "$DEPLOY_OUTPUT" | grep -oP 'Contract Address:\s*\K0x[a-fA-F0-9]{40}' || echo "")
fi

if [ -z "$CLP_TOKEN_ADDRESS" ]; then
    echo -e "${RED}❌ Error: No se pudo obtener la dirección del contrato ClpToken${NC}"
    echo -e "${YELLOW}Output del deploy:${NC}"
    echo "$DEPLOY_OUTPUT"
    exit 1
fi

echo -e "${GREEN}✓ ClpToken desplegado en: $CLP_TOKEN_ADDRESS${NC}"
cd ../..

# 2. Desplegar Ecommerce (si existe el script y tenemos la dirección del token)
if [ -f "sc-ecommerce/script/Deploy.s.sol" ] && [ ! -z "$CLP_TOKEN_ADDRESS" ]; then
    echo -e "${BLUE}📝 Desplegando Ecommerce...${NC}"
    cd sc-ecommerce
    
    # Compilar si es necesario
    forge build > /dev/null 2>&1 || forge build
    
    # Desplegar usando la dirección del ClpToken como payment token
    export PAYMENT_TOKEN_ADDRESS=$CLP_TOKEN_ADDRESS
    DEPLOY_OUTPUT=$(forge script script/Deploy.s.sol:DeployScript --rpc-url http://localhost:8545 --broadcast --private-key $PRIVATE_KEY 2>&1)
    ECOMMERCE_ADDRESS=$(echo "$DEPLOY_OUTPUT" | grep -oP 'Ecommerce deployed at:\s*\K0x[a-fA-F0-9]{40}' || echo "")
    
    if [ -z "$ECOMMERCE_ADDRESS" ]; then
        ECOMMERCE_ADDRESS=$(echo "$DEPLOY_OUTPUT" | grep -oP 'Contract Address:\s*\K0x[a-fA-F0-9]{40}' || echo "")
    fi
    
    if [ -z "$ECOMMERCE_ADDRESS" ]; then
        echo -e "${YELLOW}⚠️  No se pudo obtener la dirección del contrato Ecommerce${NC}"
        ECOMMERCE_ADDRESS=""
    else
        echo -e "${GREEN}✓ Ecommerce desplegado en: $ECOMMERCE_ADDRESS${NC}"
    fi
    cd ..
else
    if [ -z "$CLP_TOKEN_ADDRESS" ]; then
        echo -e "${YELLOW}⚠️  No se puede desplegar Ecommerce sin la dirección de ClpToken${NC}"
    else
        echo -e "${YELLOW}⚠️  Script de deploy de Ecommerce no encontrado, omitiendo...${NC}"
    fi
    ECOMMERCE_ADDRESS=""
fi

# 3. Guardar direcciones en archivo
echo -e "${BLUE}💾 Guardando direcciones de contratos...${NC}"
cat > .contracts.env << EOF
# Direcciones de contratos desplegados en Anvil (Chain ID: 31337)
# Generado automáticamente por deploy-contracts.sh
# Fecha: $(date)

# ClpToken
NEXT_PUBLIC_CLP_TOKEN_ADDRESS=$CLP_TOKEN_ADDRESS

# Ecommerce
NEXT_PUBLIC_ECOMMERCE_ADDRESS=$ECOMMERCE_ADDRESS

# Configuración de red
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_CHAIN_ID=31337
EOF

echo -e "${GREEN}✅ Contratos desplegados exitosamente!${NC}"
echo ""
echo -e "${BLUE}📋 Direcciones de contratos:${NC}"
echo -e "  • ClpToken: ${GREEN}$CLP_TOKEN_ADDRESS${NC}"
if [ ! -z "$ECOMMERCE_ADDRESS" ]; then
    echo -e "  • Ecommerce: ${GREEN}$ECOMMERCE_ADDRESS${NC}"
fi
echo ""
echo -e "${YELLOW}💡 Las direcciones se han guardado en .contracts.env${NC}"
echo -e "${YELLOW}   Puedes copiar estas variables a tus archivos .env.local${NC}"
echo ""
echo -e "${BLUE}Para actualizar las variables de entorno automáticamente:${NC}"
echo -e "  ${GREEN}cat .contracts.env >> stablecoin/compra-stablecoin/.env.local${NC}"

