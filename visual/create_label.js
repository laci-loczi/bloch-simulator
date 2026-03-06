import * as THREE from 'three';

//szoveges cimkek letrehozasa 
export function createLabel(text, position) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const fontSize = 48;
    context.font = `Bold ${fontSize}px Inter, sans-serif`;
    const width = context.measureText(text).width;

    console.log(width);

    canvas.width = width;
    canvas.height = fontSize;
   
    context.font = `Bold ${fontSize}px Inter, sans-serif`;
    context.fillStyle = "rgba(255, 255, 255, 0.9)";
    context.fillText(text, 0, fontSize - 10);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(material);
    
    const scale = 0.002; 
    sprite.scale.set(width * scale, fontSize * scale, 1);
    sprite.position.copy(position);
    
    return sprite;
}

//kulon label a vektornak, ami a jelenlegi allapotot mutatja
//font meret szin context szelesseg magassag textura material skalazasa beeallitasa, biztos lehetne jobb de nem ertek hozza
export function createLabelForMainVectors(text, position, color) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const fontSize = 48;
    context.font = `Bold ${fontSize}px Inter, sans-serif`;
    const width = context.measureText(text).width;

    console.log(width)

    canvas.width = width;
    canvas.height = fontSize;
   
    context.font = `Bold ${fontSize}px Inter, sans-serif`;
    context.fillStyle = color;
    context.fillText(text, 0, fontSize - 10);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(material);
    
    const scale = 0.002; 
    sprite.scale.set(width * scale, fontSize * scale, 1);
    sprite.position.copy(position);
    
    return sprite;
}