pragma circom 2.1.6;

include "../../node_modules/circomlib/circuits/poseidon.circom";
include "../../node_modules/circomlib/circuits/bitify.circom";

/**
 * DEPOSIT PROOF
 * 
 * Proves that a deposit commitment is correctly formed.
 * commitment = Poseidon(amount, blinding, ownerPubKey)
 * 
 * PUBLIC:  commitment (goes on blockchain)
 * PRIVATE: amount, blinding, ownerPubKey (stays secret)
 */
template DepositProof() {
    // Public inputs
    signal input commitment;

    // Private inputs
    signal input amount;
    signal input blinding;
    signal input ownerPubKey;

    // Step 1: Compute commitment from private inputs
    component hasher = Poseidon(3);
    hasher.inputs[0] <== amount;
    hasher.inputs[1] <== blinding;
    hasher.inputs[2] <== ownerPubKey;

    // Step 2: Verify computed commitment matches public input
    commitment === hasher.out;

    // Step 3: Range check - amount must be positive and fit in 248 bits
    component amountBits = Num2Bits(248);
    amountBits.in <== amount;

    // Step 4: Ensure blinding is not zero
    signal blindingInv;
    blindingInv <-- 1 / blinding;
    blinding * blindingInv === 1;
}

component main {public [commitment]} = DepositProof();