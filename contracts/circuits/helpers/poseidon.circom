pragma circom 2.1.6;

// We use the Poseidon hash from circomlib
// It's 100x more efficient than SHA-256 inside ZK proofs
include "../../node_modules/circomlib/circuits/poseidon.circom"