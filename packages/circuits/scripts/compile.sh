#!/bin/bash
# ============================================================
# ZK Circuit Compilation Script
# Compiles the Vote circuit using circom
# ============================================================

set -e

CIRCUIT_NAME="vote"
BUILD_DIR="../build"
SRC_DIR="../src"

echo "🔧 ZK-Voting Circuit Compiler"
echo "=============================="

# Create build directory
mkdir -p "$BUILD_DIR"

# Check if circom is installed
if ! command -v circom &> /dev/null; then
    echo "❌ circom is not installed."
    echo "   Install it from: https://docs.circom.io/getting-started/installation/"
    echo ""
    echo "   Quick install:"
    echo "   curl --proto '=https' --tlsv1.2 https://sh.rustup.rs -sSf | sh"
    echo "   git clone https://github.com/iden3/circom.git"
    echo "   cd circom && cargo build --release"
    echo "   cargo install --path circom"
    exit 1
fi

echo ""
echo "📦 Compiling circuit: ${CIRCUIT_NAME}.circom"
echo "   Output directory: ${BUILD_DIR}"
echo ""

circom "$SRC_DIR/${CIRCUIT_NAME}.circom" \
    --r1cs \
    --wasm \
    --sym \
    --output "$BUILD_DIR" \
    -l ../node_modules

echo ""
echo "✅ Compilation successful!"
echo ""
echo "Generated files:"
echo "   📄 ${BUILD_DIR}/${CIRCUIT_NAME}.r1cs          (R1CS constraint system)"
echo "   📄 ${BUILD_DIR}/${CIRCUIT_NAME}_js/            (WASM witness generator)"
echo "   📄 ${BUILD_DIR}/${CIRCUIT_NAME}.sym            (Symbol file for debugging)"
echo ""
echo "Next step: Run 'bash scripts/setup.sh' to perform the trusted setup."
