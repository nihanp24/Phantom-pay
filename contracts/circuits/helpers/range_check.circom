pragma circom 2.1.6;

include "../../node_modules/circomlib/circuits/bitify.circom";
include "../../node_modules/circomlib/circuits/comparators.circom";

/**
 * Checks that a value is within a valid range
 * Prevents overflow attacks where someone creates money from nothing
 */
template RangeCheck(bits) {
    signal input value;

    // Converting to bits proves the value fits in N bits
    // If value is negative or too large, this fails
    component toBits = Num2Bits(bits);
    toBits.in <== value;
}

/**
 * Checks that a >= b (both positive)
 */
template GreaterOrEqual() {
    signal input a;
    signal input b;
    signal output out;

    component gte = GreaterEqThan(252);
    gte.in[0] <== a;
    gte.in[1] <== b;
    out <== gte.out;
}