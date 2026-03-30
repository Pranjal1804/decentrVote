#!/bin/bash
# ============================================================
# Trusted Setup Script (Powers of Tau + Phase 2)
# Generates the proving and verification keys for the circuit
# ============================================================

set -e

CIRCUIT_NAME="vote"
BUILD_DIR="../build"
PTAU_DIR="../ptau"
KEYS_DIR="../keys"

echo "🔐 ZK-Voting Trusted Setup"
echo "==========================="

# Create directories
mkdir -p "$PTAU_DIR"
mkdir -p "$KEYS_DIR"

# Check if snarkjs is available
if ! npx snarkjs --version &> /dev/null 2>&1; then
    echo "❌ snarkjs is not installed. Run: npm install snarkjs"
    exit 1
fi

# Check if circuit is compiled
if [ ! -f "$BUILD_DIR/${CIRCUIT_NAME}.r1cs" ]; then
    echo "❌ Circuit not compiled. Run 'bash scripts/compile.sh' first."
    exit 1
fi

echo ""
echo "═══════════════════════════════════════"
echo "  Phase 1: Powers of Tau Ceremony"
echo "═══════════════════════════════════════"
echo ""

# Start a new Powers of Tau ceremony (BN128 curve, 2^20 constraints)
echo "📌 Step 1/4: Starting new Powers of Tau ceremony..."
npx snarkjs powersoftau new bn128 20 "$PTAU_DIR/pot20_0000.ptau" -v

echo "📌 Step 2/4: Contributing to the ceremony..."
npx snarkjs powersoftau contribute "$PTAU_DIR/pot20_0000.ptau" \
    "$PTAU_DIR/pot20_0001.ptau" \
    --name="First contribution" -v -e="random entropy for zk-voting setup $(date +%s)"

echo "📌 Step 3/4: Preparing Phase 2..."
npx snarkjs powersoftau prepare phase2 "$PTAU_DIR/pot20_0001.ptau" \
    "$PTAU_DIR/pot20_final.ptau" -v

echo "📌 Step 4/4: Verifying the ceremony..."
npx snarkjs powersoftau verify "$PTAU_DIR/pot20_final.ptau"

echo ""
echo "═══════════════════════════════════════"
echo "  Phase 2: Circuit-Specific Setup"
echo "═══════════════════════════════════════"
echo ""

echo "📌 Step 1/4: Setting up Groth16..."
npx snarkjs groth16 setup "$BUILD_DIR/${CIRCUIT_NAME}.r1cs" \
    "$PTAU_DIR/pot20_final.ptau" \
    "$KEYS_DIR/${CIRCUIT_NAME}_0000.zkey"

echo "📌 Step 2/4: Contributing to Phase 2..."
npx snarkjs zkey contribute "$KEYS_DIR/${CIRCUIT_NAME}_0000.zkey" \
    "$KEYS_DIR/${CIRCUIT_NAME}_final.zkey" \
    --name="Voting circuit contribution" -v -e="additional entropy $(date +%s)"

echo "📌 Step 3/4: Exporting verification key..."
npx snarkjs zkey export verificationkey "$KEYS_DIR/${CIRCUIT_NAME}_final.zkey" \
    "$KEYS_DIR/verification_key.json"

echo "📌 Step 4/4: Generating Solidity verifier..."
npx snarkjs zkey export solidityverifier "$KEYS_DIR/${CIRCUIT_NAME}_final.zkey" \
    "$KEYS_DIR/Verifier.sol"

echo ""
echo "✅ Trusted setup complete!"
echo ""
echo "Generated files:"
echo "   🔑 ${KEYS_DIR}/${CIRCUIT_NAME}_final.zkey     (Proving key)"
echo "   🔑 ${KEYS_DIR}/verification_key.json          (Verification key)"
echo "   📄 ${KEYS_DIR}/Verifier.sol                    (Solidity verifier contract)"
echo ""
echo "⚠️  IMPORTANT: Copy Verifier.sol to contracts package:"
echo "   cp ${KEYS_DIR}/Verifier.sol ../contracts/contracts/Verifier.sol"
