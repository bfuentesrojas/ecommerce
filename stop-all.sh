#!/bin/bash

# Script para detener todos los servicios

echo "🛑 Deteniendo todos los servicios..."

if [ -f .pids ]; then
    while read pid; do
        if kill -0 "$pid" 2>/dev/null; then
            kill "$pid" 2>/dev/null || true
            echo "✓ Proceso $pid detenido"
        fi
    done < .pids
    rm .pids
fi

# Detener Anvil si está corriendo
pkill -f anvil || true

# Detener procesos de Next.js
pkill -f "next dev" || true

echo "✅ Todos los servicios han sido detenidos"

