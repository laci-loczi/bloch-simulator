import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createLabelForMainVectors } from './visual/create_label.js';
import { createBlochSphere } from './visual/create_sphere.js';
import { createAxesAndLabels } from './visual/create_axes.js';

//modul szintu valtozok
let scene, camera, renderer, controls;
let axesGroup;

const canvasContainer = document.getElementById('canvas-container');

//ablak atmeretezes kezelese
function onWindowResize() {
    camera.aspect = canvasContainer.clientWidth / canvasContainer.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
}

//jelenet inicializalasa (ez itt a vaganysag), nagy reszet 
export function init() {
    //a scene az atyauristen
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, canvasContainer.clientWidth / canvasContainer.clientHeight, 0.1, 1000);

    // camera alap pozicioja
    camera.position.set(2.5, 0, 0);
    camera.up.set(0, 0, 1); //z legyen fel
    camera.lookAt(0, 0, 0);

    //rendereles
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    canvasContainer.appendChild(renderer.domElement);

    //kontrollok, mennyit lehet zoomolni mennyire mozogjon miutan elengeded az egeret 
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 0.5;
    controls.maxDistance = 5;

    //bloch gomb meg az x y z tengely hozzaadasa a scenhez
    scene.add(createBlochSphere());

    axesGroup = createAxesAndLabels('Z');
    scene.add(axesGroup);

    //windowresizeos eventlistener
    window.addEventListener('resize', onWindowResize, false);
}

//folyamatosan futo animacios ciklus mint grafikaban (>:D)
export function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

//vektor vizualis letrehozasa
export function createVisualState(color) {

    //a kis cimke a vektor felett
    const labelPos = new THREE.Vector3(0, 0, 1.15); 
    const label = createLabelForMainVectors("", labelPos, color); //megkapja a szinet is, ezzel baszakodtam egy ideig
    scene.add(label);

    //vektor iranyanak szinenek magassaganak szelessegenek, kis szarjanak a vegen a meretenek beallitasa
    const vectorDir = new THREE.Vector3(0, 0, 1);
    const vector = new THREE.ArrowHelper(vectorDir.normalize(), new THREE.Vector3(0, 0, 0), 1, color, 0.15, 0.08);
    scene.add(vector);

    return { vector, label };
}

//vektor vizualis torlese
export function removeVisualState(visualState) {
    if (visualState && visualState.vector) {
        scene.remove(visualState.vector);
    }
    if (visualState && visualState.label) {
        scene.remove(visualState.label);
    }
}

//vektor pozi es label frissitese
export function updateVisualState(visualState, text, x, y, z) {
    if (!visualState) return;

    //parament kapott x y z koordinatakkal frissiti
    visualState.vector.setDirection(new THREE.Vector3(x, y, z));
    
    //regi cimke delete
    if (visualState.label) {
        scene.remove(visualState.label);
    }
    
    //uj cimke add
    const labelPos = new THREE.Vector3(x * 1.15, y * 1.15, z * 1.15); //kbra igy ahova mutat erzesre nyomtam
    visualState.label = createLabelForMainVectors(text, labelPos, visualState.color); //megkapja a szinet is a vektornak a cimke
    scene.add(visualState.label);
}

//aktiv kivalasztott allapot highlightolasa
export function setVisualStateActive(visualState, isActive) {
    if (!visualState) return;

    //aktiv allapot 1-es vilagitas nem aktivok halvanyabbak
    const opacity = isActive ? 1.0 : 0.25;

    //visualState.vector.line.material.color.set(visualState.vector.cone.material.color);

    //materialok megkapjak a halvanyitast
    visualState.vector.line.material.opacity = opacity;
    visualState.vector.cone.material.opacity = opacity;

    //cimke halvanyitas
    visualState.label.material.opacity = opacity;

    //transparentseg beallitasa (atlatszo legyen a gyerek)
    visualState.vector.line.material.transparent = true;
    visualState.vector.cone.material.transparent = true;
    visualState.label.material.transparent = true;
}