//teljesen atalakitott state.js
import Complex from './complex.js';

let quantumStates = new Map();
let activeStateId = null;

//megkulonboztothetoseg miatt, amugy at is lehet mar nevezni oket
let stateCounter = 1;

//egyetlen gomb amit megnyomhatsz az elejen
function addNewState() {
    const id = crypto.randomUUID(); //random id
    const newState = {
        name: `Állapot ${stateCounter++}`,
        state: {
            alpha: new Complex(1, 0), // |0⟩ allapottal indul automatikusan
            beta: new Complex(0, 0)
        }
    };
    quantumStates.set(id, newState); //mapba bele
    setActiveState(id); //rogton aktivva valik
    return { id, ...newState };
}

//torles funkcio
function deleteState(id) {
    quantumStates.delete(id);
    
    //ha azt toroltuk, ami ki volt valasztva (aktiv volt)
    if (activeStateId === id) {
        //masik state aktivva valasztasa (leghamarabb felvett a statet valasztja, ha van ha nincs akkor sotetulunk)
        activeStateId = quantumStates.keys().next().value || null;
    }
}

//aktiv allapot beallitasa
function setActiveState(id) {
    if (quantumStates.has(id)) {
        activeStateId = id;
    }
}

//state atnevezese
function renameState(id, newName) {
    const stateData = quantumStates.get(id);
    if (stateData) {
        // szokoz trimming + ne legyen ures a nev
        stateData.name = newName.trim() || `Állapot ${id.substring(0, 4)}`;
    }
}

//getter aktiv allapot id-ja
function getActiveStateId() {
    return activeStateId;
}

//getter aktiv allapot objektuma
function getActiveState() {
    return activeStateId ? quantumStates.get(activeStateId).state : null;
}

//getter osszes allapot
function getAllStates() {
    return quantumStates;
}

//eppen aktiv allapotra alkalmazza a megnyomott kaput
function applyGate(gate) {
    const state = getActiveState(); //aktiv allapot lekerdezese
    if (!state) return; //nincs aktiv, semmi

    //regi ertekek atadasa
    const oldAlpha = state.alpha;
    const oldBeta = state.beta;

    //matrix szorzas elvegzese
    const newAlpha = gate[0][0].multiply(oldAlpha).add(gate[0][1].multiply(oldBeta));
    const newBeta = gate[1][0].multiply(oldAlpha).add(gate[1][1].multiply(oldBeta));

    //uj ertekek atadasa
    state.alpha = newAlpha;
    state.beta = newBeta;

    normalizeState(); //normalizalas
}

//aktualisan aktiv allapotvektor hosszanak 1-nek kell lennie
function normalizeState() {
    const state = getActiveState(); //aktiv allapot lekerdezese
    if (!state) return; //nincs aktiv, semmi

    const magAlpha = state.alpha.magnitude();
    const magBeta = state.beta.magnitude();
    let totalMag = Math.sqrt(magAlpha * magAlpha + magBeta * magBeta); //gyok alatt alpha negyzete + beta negyzet bla bla bla

    if (totalMag === 0) {
        state.alpha = new Complex(1, 0); //ha valami nem okes (nincs nagyon ilyen), vissza kat0ba
        state.beta = new Complex(0, 0);
        totalMag = 1; 
    }

    //console.log(totalMag);

    //normalizalas
    state.alpha.real /= totalMag;
    state.alpha.imag /= totalMag;
    state.beta.real /= totalMag;
    state.beta.imag /= totalMag;
}

//komplex to gombi (ezt nem ertem annyira baratom csinalta...)
function convertStateToAngles(stateObj = null) {
    // Ha nem adtunk meg állapotot, az aktívat használja
    const state = stateObj || getActiveState();
    if (!state) return { theta: 0, phi: 0 }; // Alapértelmezett, ha nincs állapot

    const alpha = state.alpha;
    const beta = state.beta;

    const globalPhase = alpha.phase();
    const cosPhase = Math.cos(-globalPhase);
    const sinPhase = Math.sin(-globalPhase);
    const beta_prime = beta.multiply(new Complex(cosPhase, sinPhase));

    const theta = 2 * Math.atan2(beta.magnitude(), alpha.magnitude());
    const phi = beta_prime.phase();
    
    return { theta, phi };
}

//gombi koordinata descartes koordinataba
function sphericalToCartesian(theta, phi) {
    return {
        x: Math.sin(theta) * Math.cos(phi),
        y: Math.sin(theta) * Math.sin(phi),
        z: Math.cos(theta)
    };
}

//fgvenyek exportalasa tobbieknek
export {
    addNewState,
    deleteState,
    setActiveState,
    getActiveStateId,
    getActiveState,
    getAllStates,
    applyGate,
    normalizeState,
    convertStateToAngles,
    sphericalToCartesian,
    renameState 
};