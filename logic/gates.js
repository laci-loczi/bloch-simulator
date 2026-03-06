import Complex from './complex.js';

//kvantumkapuk definialasa
const GATES = {
    X: [
        [new Complex(0, 0), new Complex(1, 0)],
        [new Complex(1, 0), new Complex(0, 0)]
        
    ],
    Y: [
        [new Complex(0, 0), new Complex(0, -1)],
        [new Complex(0, 1), new Complex(0, 0)]
    ],
    Z: [
        [new Complex(1, 0), new Complex(0, 0)],
        [new Complex(0, 0), new Complex(-1, 0)]
    ],
    H: [
        [new Complex(1 / Math.SQRT2, 0), new Complex(1 / Math.SQRT2, 0)],
        [new Complex(1 / Math.SQRT2, 0), new Complex(-1 / Math.SQRT2, 0)]
    ],
    S: [
        [new Complex(1, 0), new Complex(0, 0)],
        [new Complex(0, 0), new Complex(0, 1)]
    ],
    SDG: [
        [new Complex(1, 0), new Complex(0, 0)],
        [new Complex(0, 0), new Complex(0, -1)]
    ],
    T: [
        [new Complex(1, 0), new Complex(0, 0)],
        [new Complex(0, 0), new Complex(Math.cos(Math.PI / 4), Math.sin(Math.PI / 4))]
    ],
    TDG: [
        [new Complex(1, 0), new Complex(0, 0)],
        [new Complex(0, 0), new Complex(Math.cos(-Math.PI / 4), Math.sin(-Math.PI / 4))]
    ],

    //
    //H * Y * H = -Y miatt 
    Y_NEG: [
        [new Complex(0, 0), new Complex(0, 1)],
        [new Complex(0, -1), new Complex(0, 0)]
    ]

};

export { GATES };