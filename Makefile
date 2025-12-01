.PHONY: help install build test deploy start stop clean

help: ## Mostrar esta ayuda
	@echo "Comandos disponibles:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'

install: ## Instalar todas las dependencias
	@echo "📦 Instalando dependencias..."
	@cd stablecoin/sc && ([ -d .git ] || (git init && git config user.email "dev@example.com" && git config user.name "Dev")) && forge install OpenZeppelin/openzeppelin-contracts || true
	@cd sc-ecommerce && ([ -d .git ] || (git init && git config user.email "dev@example.com" && git config user.name "Dev")) && forge install OpenZeppelin/openzeppelin-contracts || true
	@cd web-admin && npm install
	@cd web-customer && npm install
	@cd stablecoin/compra-stablecoin && npm install
	@cd stablecoin/pasarela-de-pago && npm install
	@echo "✅ Dependencias instaladas"

build: ## Compilar todos los smart contracts
	@echo "🔨 Compilando smart contracts..."
	@cd stablecoin/sc && forge build
	@cd sc-ecommerce && forge build
	@echo "✅ Compilación completada"

test: ## Ejecutar tests de smart contracts
	@echo "🧪 Ejecutando tests..."
	@cd stablecoin/sc && forge test
	@cd sc-ecommerce && forge test
	@echo "✅ Tests completados"

deploy: ## Desplegar todos los servicios (equivalente a ./restart-all.sh)
	@./restart-all.sh

start: deploy ## Alias para deploy

stop: ## Detener todos los servicios
	@./stop-all.sh

clean: ## Limpiar archivos generados
	@echo "🧹 Limpiando archivos..."
	@rm -rf stablecoin/sc/out stablecoin/sc/cache stablecoin/sc/lib
	@rm -rf sc-ecommerce/out sc-ecommerce/cache sc-ecommerce/lib
	@rm -rf web-admin/.next web-admin/node_modules
	@rm -rf web-customer/.next web-customer/node_modules
	@rm -rf stablecoin/compra-stablecoin/.next stablecoin/compra-stablecoin/node_modules
	@rm -rf stablecoin/pasarela-de-pago/.next stablecoin/pasarela-de-pago/node_modules
	@rm -f *.log .pids
	@echo "✅ Limpieza completada"

