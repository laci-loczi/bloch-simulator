import Complex from './logic/complex.js';
import * as QuantumState from './logic/state.js';
import { GATES } from './logic/gates.js';
import * as Visualization from './visual.js';

//szinek a kulon allapotvektorokhoz
const STATE_COLORS = [
    '#FFFF00', 
    '#00FF00', 
    '#FF00FF', 
    '#00FFFF', 
    '#FF6347', 
    '#47FF63', 
    '#6347FF', 
];
let colorIndex = 0;

//QuantumState id-ja -> Visualization 3D objektum osszekotesehez
let visualStates = new Map();

//aktualis base kezdetben Z
let currentBasis = 'Z';

//html statek
const stateListContainer = document.getElementById('state-list-container');
const btnAddState = document.getElementById('btn-add-state');

//bazisvalto gombok
const btnToggleBasis = document.getElementById('btn-toggle-basis');
const currentBasisDisplay = document.getElementById('current-basis-display');

//fieldset elkerese a html-tol
const mainControlsFieldset = document.getElementById('main-controls-fieldset');

//htmles gombok
const stateDisplay = document.getElementById('state-display');
const anglesDisplay = document.getElementById('angles-display');
const btnSetState = document.getElementById('btn-set-state');

const btnResetStateKat0 = document.getElementById('reset-state-kat0');
const btnResetStateKat1 = document.getElementById('reset-state-kat1');
const btnResetStateKatPlus = document.getElementById('reset-state-katplus');
const btnResetStateKatMinus = document.getElementById('reset-state-katminus');

const btnMeasure = document.getElementById('btn-measure');
const measurementResultDisplay = document.getElementById('measurement-result');

//input mezok
const inputAlphaReal = document.getElementById('set-alpha-real');
const inputAlphaImag = document.getElementById('set-alpha-imag');
const inputBetaReal = document.getElementById('set-beta-real');
const inputBetaImag = document.getElementById('set-beta-imag');


//2x2 es matrixokhoz segedfuggveny
function matrixMultiply(A, B) {
    const C = [
        [new Complex(0, 0), new Complex(0, 0)],
        [new Complex(0, 0), new Complex(0, 0)]
    ];
    // C[0][0] = A[0][0]*B[0][0] + A[0][1]*B[1][0]
    C[0][0] = A[0][0].multiply(B[0][0]).add(A[0][1].multiply(B[1][0]));
    // C[0][1] = A[0][0]*B[0][1] + A[0][1]*B[1][1]
    C[0][1] = A[0][0].multiply(B[0][1]).add(A[0][1].multiply(B[1][1]));
    // C[1][0] = A[1][0]*B[0][0] + A[1][1]*B[1][0]
    C[1][0] = A[1][0].multiply(B[0][0]).add(A[1][1].multiply(B[1][0]));
    // C[1][1] = A[1][0]*B[0][1] + A[1][1]*B[1][1]
    C[1][1] = A[1][0].multiply(B[0][1]).add(A[1][1].multiply(B[1][1]));
    return C;
}

//QuantumState adatok alapjan html ujraepitese
function renderStateListUI() {
    stateListContainer.innerHTML = ''; // listat kiuritese
    const allStates = QuantumState.getAllStates();
    const activeId = QuantumState.getActiveStateId();

    if (allStates.size === 0) {
        stateListContainer.innerHTML = '<p class="text-gray-400 text-sm">Nincsenek állapotok. Adj hozzá egyet!</p>';
        return;
    }

    allStates.forEach((stateData, id) => {
        const visuals = visualStates.get(id);
        const isActive = (id === activeId);

        const item = document.createElement('div');
        item.className = `state-item ${isActive ? 'active' : ''}`;
        item.dataset.id = id;
        
        //gombok a kis cumok mellett
        item.innerHTML = `
            <div class="state-color-swatch" style="background-color: ${visuals.color};"></div>
            <span class="state-name">${stateData.name}</span>
            
            <button class="state-edit-btn" data-id="${id}">E</button>

            <button class="state-delete-btn" data-id="${id}">X</button>
        `;

        //torles gomb az allapoton
        const deleteBtn = item.querySelector('.state-delete-btn');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            handleDeleteState(id);
        });

        //edit gomb az allapoton
        const editBtn = item.querySelector('.state-edit-btn');
        const stateNameSpan = item.querySelector('.state-name');
        
        editBtn.addEventListener('click', (e) => {
            e.stopPropagation(); //ne legyen kivalasztva az allapot
            //logikai fuggveny hivasa
            handleRenameState(id, stateNameSpan, stateData.name);
        });

        //kivalasztas
        item.addEventListener('click', () => {
            handleSelectState(id);
        });
        
        stateListContainer.appendChild(item);
    });
}

//3d jelenet frissitese
function updateAllVisuals() {
    const allStates = QuantumState.getAllStates();
    const activeId = QuantumState.getActiveStateId();

    allStates.forEach((stateData, id) => {
        const visuals = visualStates.get(id);
        if (!visuals) return;

        const state = stateData.state;
        const isActive = (id === activeId);
        
        //koordinatak kiszamolasa
        const { theta, phi } = QuantumState.convertStateToAngles(state);
        const { x, y, z } = QuantumState.sphericalToCartesian(theta, phi);

        //kis szoveg formatting
        const alphaStr = `(${state.alpha.toString()})`;
        const betaStr = `(${state.beta.toString()})`;
        const stateText = `${stateData.name}: ${alphaStr}|0⟩ + ${betaStr}|1⟩`;

        //3d object frissites
        Visualization.updateVisualState(visuals, stateText, x, y, z);
        
        //halvanyitas/erosites beallitas
        Visualization.setVisualStateActive(visuals, isActive);
    });
}

//
function updateUIForActiveState() {
    const state = QuantumState.getActiveState();

    //bazis kijelzo frissites jobb felul
    if (currentBasis === 'Z') {
        currentBasisDisplay.innerHTML = `Számítási (Z)`;
        btnToggleBasis.innerHTML = `Váltás Hadamard (X) Bázisra`;
        btnMeasure.innerHTML = `Mérés (Z-bázis)`;
    } else {
        currentBasisDisplay.innerHTML = `Hadamard (X)`;
        btnToggleBasis.innerHTML = `Váltás Számítási (Z) Bázisra`;
        btnMeasure.innerHTML = `Mérés (X-bázis)`;
    }

    if (state) {
        //engedelyezzuk a fieldsetet ha van aktiv allapot
        mainControlsFieldset.disabled = false;

        //kijelzok frissitese az aktiv allapot alapjan
        const { theta, phi } = QuantumState.convertStateToAngles();
        const alphaStr = `(${state.alpha.toString()})`;
        const betaStr = `(${state.beta.toString()})`;
        stateDisplay.innerHTML = `|Ψ⟩ = ${alphaStr}|0⟩ + ${betaStr}|1⟩`;

        const thetaDeg = (theta * 180 / Math.PI).toFixed(2);
        const phiDeg = (phi * 180 / Math.PI).toFixed(2);
        anglesDisplay.innerHTML = `θ: ${thetaDeg}°, φ: ${phiDeg}°`;

        if (currentBasis === 'Z') {
            // Z bazis: (a, b)
            updateInputFields(state.alpha, state.beta);
        } else {
            // X bazis : [a', b'] = H * [a, b] (azthiszem)
            const H = GATES.H;
            const alpha_prime = H[0][0].multiply(state.alpha).add(H[0][1].multiply(state.beta));
            const beta_prime = H[1][0].multiply(state.alpha).add(H[1][1].multiply(state.beta));
            updateInputFields(alpha_prime, beta_prime);
        }

    } else {
        //nincs aktiv allapot, nincs fieldset seme
        mainControlsFieldset.disabled = true;

        //kijelzo nullazas
        stateDisplay.innerHTML = `Válassz ki egy állapotot...`;
        anglesDisplay.innerHTML = `θ: --, φ: --`;
        
        //input mezo nullazas
        updateInputFields(new Complex(0,0), new Complex(0,0));
        inputAlphaReal.value = "";
        inputAlphaImag.value = "";
        inputBetaReal.value = "";
        inputBetaImag.value = "";

    }

    renderStateListUI();
    updateAllVisuals();
}


//3 tizedesjegyre kerekites segedfuggveny inputnal
function updateInputFields(alpha, beta) {
    inputAlphaReal.value = alpha.real.toFixed(3);
    inputAlphaImag.value = alpha.imag.toFixed(3);
    inputBetaReal.value = beta.real.toFixed(3);
    inputBetaImag.value = beta.imag.toFixed(3);
}

//uj allapot hozzaadasa
function handleAddState() {
    // logikailag letrehozas
    const { id, state, name } = QuantumState.addNewState();

    //vizualisan letrehozas
    const color = STATE_COLORS[colorIndex % STATE_COLORS.length];
    colorIndex++; //colorindex novelese
    
    const visuals = Visualization.createVisualState(color);
    
    //osszekapcsolom a visualStates terkeppel
    visualStates.set(id, { ...visuals, color: color });


    //x bazisban converteles
    if (currentBasis === 'X') {
        QuantumState.applyGate(GATES.H); //aktiv allapotra hat mindig
    }

    //ui frissit 
    updateUIForActiveState();
}

//allapot torles logika
function handleDeleteState(id) {
    //vizualisan torles id alapjan
    const visuals = visualStates.get(id);
    Visualization.removeVisualState(visuals);
    visualStates.delete(id);

    //logikailag is torlod
    QuantumState.deleteState(id);

    //ui frissites
    updateUIForActiveState();
}

//aktiv allapot kivalasztasa
function handleSelectState(id) {
    QuantumState.setActiveState(id);
    updateUIForActiveState();
}

//kapu gombok logika
function handleGateApply(gate) {
    if (mainControlsFieldset.disabled) return;
    
    let gateToApply = gate;
    //kapu neve finding (ezt gemini pakolta ossze)
    const gateName = Object.keys(GATES).find(key => GATES[key] === gate);

    if (currentBasis === 'X') {
        // A Z-bázisban tárolt állapotunkra (Psi_Z)
        // a G' = H * G * H kaput kell alkalmazni,
        // ahol G a gombnak megfelelő Z-bázisbeli kapu.
        
        // Ismert optimalizációk:
        if (gateName === 'X') {
            gateToApply = GATES.Z;       //H*X*H = Z
        } else if (gateName === 'Z') {
            gateToApply = GATES.X;       //H*Z*H = X
        } else if (gateName === 'Y') {
            gateToApply = GATES.Y_NEG;   //H*Y*H = -Y
        } else if (gateName === 'H') {
            gateToApply = GATES.H;       //H*H*H = H //itt semmi nincs
        } else {
            const H = GATES.H;
            gateToApply = matrixMultiply(H, matrixMultiply(gate, H));
        }
    }

    QuantumState.applyGate(gateToApply);
    updateUIForActiveState();
}

//beallitas es normalizalas gombocska logika
function handleSetState() {
    if (mainControlsFieldset.disabled) return;
    const state = QuantumState.getActiveState();
    if (!state) return;

    const alpha_prime = new Complex(parseFloat(inputAlphaReal.value) || 0, parseFloat(inputAlphaImag.value) || 0);
    const beta_prime = new Complex(parseFloat(inputBetaReal.value) || 0, parseFloat(inputBetaImag.value) || 0);

    if (currentBasis === 'Z') {
        // Z bazis: [a, b] = [a', b']
        state.alpha = alpha_prime;
        state.beta = beta_prime;
    } else {
        //[a, b]_Z = H * [a', b']_X
        const H = GATES.H;
        state.alpha = H[0][0].multiply(alpha_prime).add(H[0][1].multiply(beta_prime));
        state.beta = H[1][0].multiply(alpha_prime).add(H[1][1].multiply(beta_prime));
    }

    QuantumState.normalizeState(); // normalizas
    updateUIForActiveState(); //ui frissit megjelenit >:D
}

// meres implementalas (Z vagy X bazis)
function handleMeasure() {
    if (mainControlsFieldset.disabled) return; //szoki csekkolasok meg aktiv statet lekerjuk
    const state = QuantumState.getActiveState();
    if (!state) return;

    let resultText = "";

    if (currentBasis === 'Z') {
        const prob0 = Math.pow(state.alpha.magnitude(), 2);
        
        if (Math.random() < prob0) {
            //|0⟩
            state.alpha = new Complex(1, 0);
            state.beta = new Complex(0, 0);
            resultText = "Mérési eredmény: |0⟩";
        } else {
            //|1⟩
            state.alpha = new Complex(0, 0);
            state.beta = new Complex(1, 0);
            resultText = "Mérési eredmény: |1⟩";
        }
    } else {
        //x bazisban meres
        const H = GATES.H;
        const alpha_prime = H[0][0].multiply(state.alpha).add(H[0][1].multiply(state.beta));
        const beta_prime = H[1][0].multiply(state.alpha).add(H[1][1].multiply(state.beta));
        const prob_X_0 = Math.pow(alpha_prime.magnitude(), 2);

        if (Math.random() < prob_X_0) {
            //|0⟩ , z bazisban |+>
            state.alpha = new Complex(1, 0); 
            state.beta = new Complex(1, 0);  
            resultText = "Mérési eredmény: |0⟩ (X-bázis)"; // |+⟩
        } else {
            //|1⟩ , z bazisban |->
            state.alpha = new Complex(1, 0);
            state.beta = new Complex(-1, 0); 
            resultText = "Mérési eredmény: |1⟩ (X-bázis)"; // |−⟩
        }
        //normalizalas
        QuantumState.normalizeState(); 
    }
    
    //meglepetes szeruen elobukkan es eltunik 
    measurementResultDisplay.textContent = resultText;
    measurementResultDisplay.style.opacity = 1;

    //elhalvanyul a gyerek, kedvenc featurom ez
    setTimeout(() => {
        measurementResultDisplay.style.opacity = 0;
    }, 2500);

    //ui frissit
    updateUIForActiveState();
}

//  reset state kat0
function handleResetState0() {
    if (mainControlsFieldset.disabled) return; 
    const state = QuantumState.getActiveState(); 
    if (!state) return; 

    if (currentBasis === 'Z') {
        state.alpha = new Complex(1, 0);
        state.beta = new Complex(0, 0);
    } else {
        state.alpha = new Complex(1, 0); 
        state.beta = new Complex(1, 0);
    }
    QuantumState.normalizeState(); 
    updateUIForActiveState(); 
}

//reset state kat1
function handleResetState1() {
    if (mainControlsFieldset.disabled) return;
    const state = QuantumState.getActiveState();
    if (!state) return;

    if (currentBasis === 'Z') {
        state.alpha = new Complex(0, 0);
        state.beta = new Complex(1, 0);
    } else {
        state.alpha = new Complex(1, 0); 
        state.beta = new Complex(-1, 0);
    }
    QuantumState.normalizeState(); 
    updateUIForActiveState();
}

//reset state kat+
function handleResetStatePlus() {
    if (mainControlsFieldset.disabled) return;
    const state = QuantumState.getActiveState();
    if (!state) return;

    if (currentBasis === 'Z') {

        state.alpha = new Complex(1, 0); 
        state.beta = new Complex(1, 0); 
    } else {

        state.alpha = new Complex(1, 0); 
        state.beta = new Complex(0, 0);
    }
    QuantumState.normalizeState(); 
    updateUIForActiveState();
}

//reset state kat-
function handleResetStateMin() {
    if (mainControlsFieldset.disabled) return;
    const state = QuantumState.getActiveState();
    if (!state) return;

    if (currentBasis === 'Z') {

        state.alpha = new Complex(1, 0); 
        state.beta = new Complex(-1, 0); 
    } else {

        state.alpha = new Complex(0, 0); 
        state.beta = new Complex(1, 0);
    }
    QuantumState.normalizeState();
    updateUIForActiveState();
}

//rename logika
function handleRenameState(id, nameSpan, currentName) {
    if (nameSpan.style.display === 'none') {
        return;
    }
    nameSpan.style.display = 'none';
    const input = document.createElement('input');
    input.type = 'text';
    input.value = currentName;
    input.className = 'state-rename-input'; 
    input.onclick = (e) => e.stopPropagation();
    input.onmousedown = (e) => e.stopPropagation();
    let hasFinished = false;
    const finishEdit = () => {
        if (hasFinished) return; 
        hasFinished = true;
        const newName = input.value.trim();
        nameSpan.style.display = ''; 
        input.remove(); 
        if (newName && newName !== currentName) {
            QuantumState.renameState(id, newName);
            updateUIForActiveState();
        }
    };
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            finishEdit(); 
        } else if (e.key === 'Escape') {
            input.value = currentName; 
            finishEdit(); 
        }
    });
    input.addEventListener('blur', finishEdit);
    nameSpan.after(input);
    input.focus();
    input.select(); 
}

//bazis valto gomb
function handleToggleBasis() {
    //kis biztosito windows uzenet az atvaltashoz
    const targetBasis = (currentBasis === 'Z') ? "Hadamard (X)" : "Számítási (Z)";
    const message = `Biztosan átváltasz a ${targetBasis} bázisra? \n\nMinden eddigi meglevo allapotot torolni fog!`;

    if (window.confirm(message) === false) {

        return; 
    }

    //mindent allapotot torlok base valtasnal hogy egyszerubb legyen az eletem
    const allStateIds = Array.from(QuantumState.getAllStates().keys());
    allStateIds.forEach(id => {
        handleDeleteState(id); //torol mindent
    });

    //bazis valtasa a jelenlegi alapjan
    currentBasis = (currentBasis === 'Z') ? 'X' : 'Z';

    //ui frissites
    updateUIForActiveState();
}

//initek
Visualization.init();
Visualization.animate();

updateUIForActiveState();

//event listenerek 
//allapot hozzaadasa
btnAddState.addEventListener('click', handleAddState);

//bazisvalto gomb
btnToggleBasis.addEventListener('click', handleToggleBasis);

//allapot beallitasa manualisan
btnSetState.addEventListener('click', handleSetState);

//resetelesek a megadott allapotra
btnResetStateKat0.addEventListener('click', handleResetState0);
btnResetStateKat1.addEventListener('click', handleResetState1);
btnResetStateKatPlus.addEventListener('click', handleResetStatePlus);
btnResetStateKatMinus.addEventListener('click', handleResetStateMin);

//meres z bazisban
btnMeasure.addEventListener('click', handleMeasure);

//kapuk
document.querySelectorAll('.gate-btn').forEach(btn => {
    const gateName = btn.id.split('-')[1].toUpperCase();
    if (GATES[gateName]) { 
        btn.addEventListener('click', () => handleGateApply(GATES[gateName]));
    }
});