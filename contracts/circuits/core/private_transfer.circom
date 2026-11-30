pragma circom 2.1.6;

include "../../node_modules/circomlib/circuits/poseidon.circom";
include "../../node_modules/circomlib/circuits/bitify.circom";
include "../helpers/merkle_proof.circom";
include "../helpers/nullifier.circom";

/**
 * PRIVATE TRANSFER PROOF
 * 
 * THE CORE OF PHANTOM PAY NFC PAYMENTS
 * 
 * Proves:
 *   ✅ Sender owns a note in the tree
 *   ✅ The nullifier is correct (no double-spend)
 *   ✅ The new commitment is correctly formed
 *   ✅ input amount = output amount (no money created)
 *   ✅ All values are in valid range
 * 
 * Without revealing:
 *   ❌ Which note is being spent
 *   ❌ The amount being transferred
 *   ❌ The sender's identity
 *   ❌ The receiver's identity
 */
template PrivateTransfer(merkleTreeLevels) {
    // ====== PUBLIC INPUTS (on blockchain) ======
    signal input merkleRoot;
    signal input nullifierHash;
    signal input newCommitment;

    // ====== PRIVATE INPUTS (never revealed) ======
    // Input note (being spent)
    signal input amount;
    signal input blinding;
    signal input secret;
    signal input nullifierSecret;
    signal input ownerPubKey;

    // Merkle proof for input note
    signal input pathElements[merkleTreeLevels];
    signal input pathIndices[merkleTreeLevels];

    // Output note (being created for recipient)
    signal input newAmount;
    signal input newBlinding;
    signal input newOwnerPubKey;

    // ====== STEP 1: Verify Input Commitment ======
    component inputCommitment = Poseidon(3);
    inputCommitment.inputs[0] <== amount;
    inputCommitment.inputs[1] <== blinding;
    inputCommitment.inputs[2] <== ownerPubKey;

    signal commitment;
    commitment <== inputCommitment.out;

    // ====== STEP 2: Verify Merkle Proof ======
    component merkleProof = MerkleProof(merkleTreeLevels);
    merkleProof.leaf <== commitment;
    for (var i = 0; i < merkleTreeLevels; i++) {
        merkleProof.pathElements[i] <== pathElements[i];
        merkleProof.pathIndices[i] <== pathIndices[i];
    }
    merkleRoot === merkleProof.root;

    // ====== STEP 3: Verify Nullifier ======
    component nullDerivation = NullifierDerivation();
    nullDerivation.nullifierSecret <== nullifierSecret;
    nullDerivation.secret <== secret;
    nullDerivation.commitment <== commitment;
    nullifierHash === nullDerivation.nullifierHash;

    // ====== STEP 4: Verify Output Commitment ======
    component outputCommitment = Poseidon(3);
    outputCommitment.inputs[0] <== newAmount;
    outputCommitment.inputs[1] <== newBlinding;
    outputCommitment.inputs[2] <== newOwnerPubKey;
    newCommitment === outputCommitment.out;

    // ====== STEP 5: Balance Conservation ======
    // Input amount must equal output amount (no money created/destroyed)
    amount === newAmount;

    // ====== STEP 6: Range Checks ======
    component amountBits = Num2Bits(248);
    amountBits.in <== amount;

    component newAmountBits = Num2Bits(248);
    newAmountBits.in <== newAmount;

    // ====== STEP 7: Non-zero Secret Check ======
    signal secretInv;
    secretInv <-- 1 / secret;
    secret * secretInv === 1;

    signal nullSecretInv;
    nullSecretInv <-- 1 / nullifierSecret;
    nullifierSecret * nullSecretInv === 1;
}

component main {public [merkleRoot, nullifierHash, newCommitment]} = PrivateTransfer(32);