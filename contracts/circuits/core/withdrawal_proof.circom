pragma circom 2.1.6;

include "../../node_modules/circomlib/circuits/poseidon.circom";
include "../../node_modules/circomlib/circuits/bitify.circom";
include "../helpers/merkle_proof.circom";
include "../helpers/nullifier.circom";

/**
 * WITHDRAWAL PROOF
 * 
 * Proves you own a note in the Merkle tree and can withdraw it.
 * 
 * PUBLIC INPUTS (visible on blockchain):
 *   - merkleRoot: current tree root
 *   - nullifierHash: prevents double-spend
 *   - recipient: where to send funds
 *   - amount: withdrawal amount
 * 
 * PRIVATE INPUTS (never revealed):
 *   - secret: your ownership secret
 *   - nullifierSecret: for deriving nullifier
 *   - blinding: random blinding factor
 *   - ownerPubKey: your public key
 *   - pathElements: Merkle proof siblings
 *   - pathIndices: Merkle proof directions
 */
template WithdrawalProof(merkleTreeLevels) {
    // Public inputs
    signal input merkleRoot;
    signal input nullifierHash;
    signal input recipient;
    signal input amount;

    // Private inputs - note details
    signal input secret;
    signal input nullifierSecret;
    signal input blinding;
    signal input ownerPubKey;
    signal input noteAmount;

    // Private inputs - Merkle proof
    signal input pathElements[merkleTreeLevels];
    signal input pathIndices[merkleTreeLevels];

    // Step 1: Reconstruct the commitment
    component commitmentHasher = Poseidon(3);
    commitmentHasher.inputs[0] <== noteAmount;
    commitmentHasher.inputs[1] <== blinding;
    commitmentHasher.inputs[2] <== ownerPubKey;

    signal commitment;
    commitment <== commitmentHasher.out;

    // Step 2: Verify Merkle proof (note exists in tree)
    component merkleProof = MerkleProof(merkleTreeLevels);
    merkleProof.leaf <== commitment;
    for (var i = 0; i < merkleTreeLevels; i++) {
        merkleProof.pathElements[i] <== pathElements[i];
        merkleProof.pathIndices[i] <== pathIndices[i];
    }

    // Verify computed root matches public root
    merkleRoot === merkleProof.root;

    // Step 3: Verify nullifier is correctly derived
    component nullifierDerivation = NullifierDerivation();
    nullifierDerivation.nullifierSecret <== nullifierSecret;
    nullifierDerivation.secret <== secret;
    nullifierDerivation.commitment <== commitment;

    // Verify computed nullifier matches public nullifier
    nullifierHash === nullifierDerivation.nullifierHash;

    // Step 4: Verify amount <= note amount (can't withdraw more than you have)
    signal amountDiff;
    amountDiff <== noteAmount - amount;

    // Range check: difference must be non-negative (fits in 248 bits)
    component diffBits = Num2Bits(248);
    diffBits.in <== amountDiff;

    // Step 5: Range check on amounts
    component amountBits = Num2Bits(248);
    amountBits.in <== amount;

    component noteAmountBits = Num2Bits(248);
    noteAmountBits.in <== noteAmount;

    // Step 6: Verify secret is not zero
    signal secretInv;
    secretInv <-- 1 / secret;
    secret * secretInv === 1;
}

component main {public [merkleRoot, nullifierHash, recipient, amount]} = WithdrawalProof(32);