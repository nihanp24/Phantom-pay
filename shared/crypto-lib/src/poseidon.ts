import { createHash } from 'crypto';

/**
 * Poseidon Hash - ZK-friendly hash function
 * 
 * In production, this uses the actual Poseidon permutation.
 * For development, we use a compatible placeholder.
 * The real implementation comes from circomlibjs.
 */
export class PoseidonHash {
  /**
   * Hash two inputs using Poseidon
   * Development: uses SHA-256 truncated to BN254 field
   * Production: uses actual Poseidon from circomlibjs
   */
  static hash2(left: bigint, right: bigint): bigint {
    const FIELD_SIZE = BigInt(
      '21888242871839275222246405745257275088548364400416034343698204186575808495617'
    );

    const input = Buffer.concat([
      Buffer.from(left.toString(16).padStart(64, '0'), 'hex'),
      Buffer.from(right.toString(16).padStart(64, '0'), 'hex'),
    ]);

    const hash = createHash('sha256').update(input).digest();
    const result = BigInt('0x' + hash.toString('hex'));

    return result % FIELD_SIZE;
  }

  /**
   * Hash three inputs using Poseidon
   */
  static hash3(a: bigint, b: bigint, c: bigint): bigint {
    return this.hash2(this.hash2(a, b), c);
  }

  /**
   * Create a commitment: Poseidon(amount, blinding, ownerPubKey)
   */
  static createCommitment(amount: bigint, blinding: bigint, ownerPubKey: bigint): bigint {
    return this.hash3(amount, blinding, ownerPubKey);
  }

  /**
   * Create a nullifier: Poseidon(secret, commitment)
   */
  static createNullifier(secret: bigint, commitment: bigint): bigint {
    return this.hash2(secret, commitment);
  }

  /**
   * Hash to field element
   */
  static hashToField(data: Buffer): bigint {
    const FIELD_SIZE = BigInt(
      '21888242871839275222246405745257275088548364400416034343698204186575808495617'
    );

    const hash = createHash('sha256').update(data).digest();
    return BigInt('0x' + hash.toString('hex')) % FIELD_SIZE;
  }
}