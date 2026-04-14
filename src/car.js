import * as THREE from 'three';

export function createCar() {
  const carGroup = new THREE.Group();

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0xff4444,
    roughness: 0.3,
    metalness: 0.7
  });

  const bodyGeometry = new THREE.BoxGeometry(2, 0.8, 4);
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  body.position.y = 0.6;
  body.castShadow = true;
  carGroup.add(body);

  const cabinGeometry = new THREE.BoxGeometry(1.8, 0.7, 2);
  const cabinMaterial = new THREE.MeshStandardMaterial({
    color: 0x333333,
    roughness: 0.2,
    metalness: 0.8
  });
  const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
  cabin.position.y = 1.3;
  cabin.position.z = -0.3;
  cabin.castShadow = true;
  carGroup.add(cabin);

  const windowMaterial = new THREE.MeshStandardMaterial({
    color: 0x88ccff,
    roughness: 0.1,
    metalness: 0.9,
    transparent: true,
    opacity: 0.7
  });

  const frontWindowGeometry = new THREE.PlaneGeometry(1.6, 0.5);
  const frontWindow = new THREE.Mesh(frontWindowGeometry, windowMaterial);
  frontWindow.position.set(0, 1.35, 0.71);
  frontWindow.rotation.x = -0.2;
  carGroup.add(frontWindow);

  const wheelGeometry = new THREE.CylinderGeometry(0.35, 0.35, 0.3, 16);
  const wheelMaterial = new THREE.MeshStandardMaterial({
    color: 0x222222,
    roughness: 0.9,
    metalness: 0.1
  });

  const wheelPositions = [
    { x: -1, y: 0.35, z: 1.2 },
    { x: 1, y: 0.35, z: 1.2 },
    { x: -1, y: 0.35, z: -1.2 },
    { x: 1, y: 0.35, z: -1.2 }
  ];

  const wheels = [];
  wheelPositions.forEach((pos, index) => {
    const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
    wheel.position.set(pos.x, pos.y, pos.z);
    wheel.rotation.z = Math.PI / 2;
    wheel.castShadow = true;
    wheels.push(wheel);
    carGroup.add(wheel);
  });

  carGroup.userData.wheels = wheels;
  carGroup.userData.wheelRotation = 0;

  const headlightGeometry = new THREE.SphereGeometry(0.15, 8, 8);
  const headlightMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffcc,
    emissive: 0xffffcc,
    emissiveIntensity: 0.5
  });

  const leftHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
  leftHeadlight.position.set(-0.6, 0.5, 2);
  carGroup.add(leftHeadlight);

  const rightHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
  rightHeadlight.position.set(0.6, 0.5, 2);
  carGroup.add(rightHeadlight);

  const taillightGeometry = new THREE.BoxGeometry(0.3, 0.15, 0.05);
  const taillightMaterial = new THREE.MeshStandardMaterial({
    color: 0xff0000,
    emissive: 0xff0000,
    emissiveIntensity: 0.3
  });

  const leftTaillight = new THREE.Mesh(taillightGeometry, taillightMaterial);
  leftTaillight.position.set(-0.7, 0.5, -2);
  carGroup.add(leftTaillight);

  const rightTaillight = new THREE.Mesh(taillightGeometry, taillightMaterial);
  rightTaillight.position.set(0.7, 0.5, -2);
  carGroup.add(rightTaillight);

  return carGroup;
}

export function updateCarWheels(car, speed) {
  const wheels = car.userData.wheels;
  if (!wheels) return;

  car.userData.wheelRotation += speed * 0.01;

  wheels.forEach((wheel, index) => {
    if (index < 2) {
      wheel.rotation.x = car.userData.wheelRotation;
    } else {
      wheel.rotation.x = car.userData.wheelRotation;
    }
  });
}

export function setCarColor(car, color) {
  car.children[0].material.color.setHex(color);
}

export function openDoors(car) {
  console.log('Doors opened');
}

export function closeDoors(car) {
  console.log('Doors closed');
}

export function honkHorn(car) {
  console.log('Honk!');
}