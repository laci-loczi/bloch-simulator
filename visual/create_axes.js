import * as THREE from 'three';
import { createLabel } from './create_label.js'; 

export function createAxesAndLabels(basis = 'Z') {
    const group = new THREE.Group();
    const axisLength = 1.3; //hosszabb legyen mint a gomb

    //x y z tengelyek letrehozasa
    group.add(new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 0), axisLength, 0xff0000, 0.1, 0.05)); // X (Piros)
    group.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0), axisLength, 0x00ff00, 0.1, 0.05)); // Y (Zöld)
    group.add(new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 0), axisLength, 0x0000ff, 0.1, 0.05)); // Z (Kék)

    let xLabel = "x / |+⟩";
    let xNegLabel = "-x / |−⟩";
    let yLabel = "y / |+i⟩";
    let yNegLabel = "-y / |−i⟩";
    let zLabel = "z / |0⟩";
    let zNegLabel = "-z / |1⟩";

    if (basis === 'x') {

        xLabel = "x / |0⟩";      
        xNegLabel = "-x / |1⟩"; 
        
        zLabel = "z / |+⟩";    
        zNegLabel = "-z / |−⟩"; 
    }

    //feliratok hozzajuk (oda is ahova nem mutat a nyil)
    group.add(createLabel(xLabel, new THREE.Vector3(axisLength + 0.1, 0, 0)));
    group.add(createLabel(xNegLabel, new THREE.Vector3(-axisLength - 0.1, 0, 0)));
    group.add(createLabel(yLabel, new THREE.Vector3(0, axisLength + 0.1, 0)));
    group.add(createLabel(yNegLabel, new THREE.Vector3(0, -axisLength - 0.1, 0)));
    group.add(createLabel(zLabel, new THREE.Vector3(0, 0, axisLength + 0.1)));
    group.add(createLabel(zNegLabel, new THREE.Vector3(0, 0, -axisLength - 0.1)));

    return group;
}