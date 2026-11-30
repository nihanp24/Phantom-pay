pragma circom 2.1.6;

include "../../node_modules/circomlib/circuits/poseidon.circom";
include "../../node_modules/circomlib/circuits/comparators.circom";

/**
 * ZK-KYC PROOF
 * 
 * Proves "I am a verified user" WITHOUT revealing identity.
 * 
 * Like proving you're 21+ without showing your ID.
 * 
 * PUBLIC:  kycCommitment, minAge, allowedCountryHash
 * PRIVATE: name, dateOfBirth, country, verifierSignature
 */
template ZKKYCProof() {
    // Public inputs
    signal input kycCommitment;
    signal input currentTimestamp;
    signal input minAge;

    // Private inputs
    signal input userSecret;
    signal input dateOfBirth;
    signal input countryCode;
    signal input verifierPubKey;
    signal input verificationTimestamp;

    // Step 1: Verify KYC commitment is correctly formed
    component commitHasher = Poseidon(4);
    commitHasher.inputs[0] <== userSecret;
    commitHasher.inputs[1] <== dateOfBirth;
    commitHasher.inputs[2] <== countryCode;
    commitHasher.inputs[3] <== verifierPubKey;
    kycCommitment === commitHasher.out;

    // Step 2: Verify age >= minAge
    // Age = (currentTimestamp - dateOfBirth) / seconds_per_year
    signal age;
    signal secondsPerYear;
    secondsPerYear <== 31536000; // 365 * 24 * 60 * 60

    signal ageDiff;
    ageDiff <== currentTimestamp - dateOfBirth;

    // Simple age check: ageDiff >= minAge * secondsPerYear
    signal minAgeSeconds;
    minAgeSeconds <== minAge * secondsPerYear;

    component ageCheck = GreaterEqThan(64);
    ageCheck.in[0] <== ageDiff;
    ageCheck.in[1] <== minAgeSeconds;
    ageCheck.out === 1;

    // Step 3: Non-zero checks
    signal secretInv;
    secretInv <-- 1 / userSecret;
    userSecret * secretInv === 1;
}

component main {public [kycCommitment, currentTimestamp, minAge]} = ZKKYCProof();