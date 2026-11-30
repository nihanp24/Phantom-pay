pragma circom 2.1.6;

include "../../node_modules/circomlib/circuits/poseidon.circom";

/**
 * Derives a nullifier from secret values
 * nullifier = Poseidon(nullifierSecret, secret, commitment)
 * 
 * The nullifier prevents double-spending
 * without revealing which note is being spent
 */
template NullifierDerivation() {
    signal input nullifierSecret;
    signal input secret;
    signal input commitment;
    signal output nullifierHash;

    component hasher = Poseidon(3);
    hasher.inputs[0] <== nullifierSecret;
    hasher.inputs[1] <== secret;
    hasher.inputs[2] <== commitment;

    nullifierHash <== hasher.out;
}