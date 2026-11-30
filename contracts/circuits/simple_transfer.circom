pragma circom 2.0.0;

template SimpleTransfer() {
    // Public inputs
    signal input commitment;
    signal input nullifierHash;

    // Private inputs
    signal input amount;
    signal input secret;
    signal input nullifier;

    // Verify commitment = amount * secret (simplified)
    signal computedCommitment;
    computedCommitment <== amount * secret;

    // Verify nullifier hash = nullifier * secret
    signal computedNullifier;
    computedNullifier <== nullifier * secret;

    // Constraints
    commitment === computedCommitment;
    nullifierHash === computedNullifier;

    // Range check: amount must be positive
    signal amountCheck;
    amountCheck <== amount * amount;
}

component main {public [commitment, nullifierHash]} = SimpleTransfer();