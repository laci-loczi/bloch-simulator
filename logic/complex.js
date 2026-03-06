//komplex szam osztaly

export default class Complex {

    //konstruktor, valos es kepzetes resz
    constructor(real = 0, imag = 0) {
        this.real = real;
        this.imag = imag;
    }

    //ket komplex szam osszeadasa
    add(c) {
        return new Complex(this.real + c.real, this.imag + c.imag);
    }

    //ket komplex szam szorzata
    multiply(c) {
        const real = this.real * c.real - this.imag * c.imag;
        const imag = this.real * c.imag + this.imag * c.real;
        return new Complex(real, imag);
    }

    //komplex szam hossza (abszolut erteke)
    magnitude() {
        return Math.sqrt(this.real * this.real + this.imag * this.imag);
    }

    //komplex szam szoge (fazisa)
    phase() {
        return Math.atan2(this.imag, this.real);
    }

    //stringge formazas
    toString() {
        if (Math.abs(this.imag) < 1e-6) return this.real.toFixed(3);
        if (Math.abs(this.real) < 1e-6) return `${this.imag.toFixed(3)}i`;
        const sign = this.imag > 0 ? '+' : '-';
        return `${this.real.toFixed(2)} ${sign} ${Math.abs(this.imag).toFixed(2)}i`;
    }
}