pragma circom 2.0.0;

template SimpleTransfer() {
    signal input commitment;
    signal input nullifierHash;

    signal input amount;
    signal input secret;
    signal input nullifier;

    signal computedCommitment;
    computedCommitment <== amount * secret;

    signal computedNullifier;
    computedNullifier <== nullifier * secret;

    commitment === computedCommitment;
    nullifierHash === computedNullifier;

    signal amountCheck;
    amountCheck <== amount * amount;
}

component main {public [commitment, nullifierHash]} = SimpleTransfer();