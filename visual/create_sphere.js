import * as THREE from 'three';

//gomb komponenseit hozza letre, szetszedtem mert mega hosszu lett vna, igy is az
export function createBlochSphere() {
    const group = new THREE.Group();

    // bloch gomb letrehozasa
    const sphereGeo = new THREE.SphereGeometry(1, 32, 32); //1 egyseg sugaru gomb, 32-vel viszonylag smooth
    const sphereMat = new THREE.MeshBasicMaterial({
        color: 0xaaaaaa,
        transparent: true,
        opacity: 0.15,

        depthWrite: false, //nem latszodott a nyilam...
        depthTest: true
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    group.add(sphere);

    //drotozas beallitasa mindenfele parameterrel
    const wireframeGeo = new THREE.EdgesGeometry(sphereGeo);
    const wireframeMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.2
    });
    const wireframe = new THREE.LineSegments(wireframeGeo, wireframeMat);
    sphere.add(wireframe); // A drótvázat a gömb gyerekévé tesszük

    // egyenlito nem biztos, hogy kell    
    const equatorShape = new THREE.Shape();
    equatorShape.moveTo(1, 0);
    equatorShape.absarc(0, 0, 1, 0, 2 * Math.PI, false);
    
    const equatorGeo = new THREE.BufferGeometry().setFromPoints(equatorShape.getPoints(64));
    const equatorMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.75
    });

    const equator = new THREE.LineLoop(equatorGeo, equatorMat);
    equator.rotation.x = Math.PI / 2; // x y sikra forgatas
    group.add(equator);

    group.rotation.x = Math.PI / 2; // z-tengelyen legyenek a drotvaz polusai

    return group;
}