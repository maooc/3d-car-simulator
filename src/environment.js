import * as THREE from 'three';

export function createRoad(scene) {
  const roadGroup = new THREE.Group();

  const roadGeometry = new THREE.PlaneGeometry(20, 200);
  const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x333333,
    roughness: 0.9,
    metalness: 0.1
  });

  const road = new THREE.Mesh(roadGeometry, roadMaterial);
  road.rotation.x = -Math.PI / 2;
  road.position.y = 0.01;
  road.receiveShadow = true;
  roadGroup.add(road);

  const lineGeometry = new THREE.PlaneGeometry(0.2, 3);
  const lineMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.5
  });

  for (let z = -90; z < 100; z += 5) {
    const centerLine = new THREE.Mesh(lineGeometry, lineMaterial);
    centerLine.rotation.x = -Math.PI / 2;
    centerLine.position.set(0, 0.02, z);
    roadGroup.add(centerLine);
  }

  const sideLineGeometry = new THREE.PlaneGeometry(0.3, 200);
  const sideLineMaterial = new THREE.MeshStandardMaterial({
    color: 0xffff00,
    roughness: 0.5
  });

  const leftLine = new THREE.Mesh(sideLineGeometry, sideLineMaterial);
  leftLine.rotation.x = -Math.PI / 2;
  leftLine.position.set(-9, 0.02, 0);
  roadGroup.add(leftLine);

  const rightLine = new THREE.Mesh(sideLineGeometry, sideLineMaterial);
  rightLine.rotation.x = -Math.PI / 2;
  rightLine.position.set(9, 0.02, 0);
  roadGroup.add(rightLine);

  scene.add(roadGroup);
  return roadGroup;
}

export function createBuildings(scene) {
  const buildingsArray = [];

  const buildingColors = [0x888888, 0x999999, 0x777777, 0xaaaaaa];

  const buildingConfigs = [
    { x: -30, z: 20, w: 8, h: 20, d: 8 },
    { x: 30, z: 20, w: 10, h: 25, d: 10 },
    { x: -35, z: -30, w: 6, h: 15, d: 6 },
    { x: 35, z: -25, w: 12, h: 30, d: 8 },
    { x: -25, z: -50, w: 8, h: 18, d: 8 },
    { x: 25, z: -60, w: 10, h: 22, d: 10 },
    { x: -40, z: 50, w: 7, h: 16, d: 7 },
    { x: 40, z: 60, w: 9, h: 24, d: 9 },
  ];

  buildingConfigs.forEach((config, index) => {
    const geometry = new THREE.BoxGeometry(config.w, config.h, config.d);
    const material = new THREE.MeshStandardMaterial({
      color: buildingColors[index % buildingColors.length],
      roughness: 0.8,
      metalness: 0.2
    });

    const building = new THREE.Mesh(geometry, material);
    building.position.set(config.x, config.h / 2, config.z);
    building.castShadow = true;
    building.receiveShadow = true;
    scene.add(building);
    buildingsArray.push(building);
  });

  return buildingsArray;
}

export function createTrees(scene) {
  const treesArray = [];

  const treePositions = [];
  for (let i = 0; i < 30; i++) {
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side * (12 + Math.random() * 30);
    const z = (Math.random() - 0.5) * 180;
    treePositions.push({ x, z });
  }

  treePositions.forEach((pos) => {
    const treeGroup = new THREE.Group();

    const trunkGeometry = new THREE.CylinderGeometry(0.2, 0.3, 2, 8);
    const trunkMaterial = new THREE.MeshStandardMaterial({
      color: 0x4a3728,
      roughness: 0.9
    });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 1;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    const leavesGeometry = new THREE.ConeGeometry(1.5, 3, 8);
    const leavesMaterial = new THREE.MeshStandardMaterial({
      color: 0x228b22,
      roughness: 0.8
    });
    const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
    leaves.position.y = 3.5;
    leaves.castShadow = true;
    treeGroup.add(leaves);

    treeGroup.position.set(pos.x, 0, pos.z);
    scene.add(treeGroup);
    treesArray.push(treeGroup);
  });

  return treesArray;
}

export function createTrafficSigns(scene) {
  const signsArray = [];

  const signGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.1, 16);
  const signMaterial = new THREE.MeshStandardMaterial({
    color: 0xff0000,
    roughness: 0.5,
    metalness: 0.3
  });

  const signPositions = [
    { x: 10, z: 30, rotation: Math.PI },
    { x: -10, z: -30, rotation: 0 },
    { x: 15, z: -60, rotation: Math.PI / 2 },
    { x: -15, z: 50, rotation: -Math.PI / 2 }
  ];

  signPositions.forEach((pos) => {
    const signGroup = new THREE.Group();

    const sign = new THREE.Mesh(signGeometry, signMaterial);
    sign.rotation.x = Math.PI / 2;
    sign.position.y = 2;
    signGroup.add(sign);

    const poleGeometry = new THREE.CylinderGeometry(0.1, 0.1, 2, 8);
    const poleMaterial = new THREE.MeshStandardMaterial({
      color: 0x444444,
      roughness: 0.7
    });
    const pole = new THREE.Mesh(poleGeometry, poleMaterial);
    pole.position.y = 1;
    pole.castShadow = true;
    signGroup.add(pole);

    signGroup.position.set(pos.x, 0, pos.z);
    signGroup.rotation.y = pos.rotation;
    scene.add(signGroup);
    signsArray.push(signGroup);
  });

  return signsArray;
}

export function createCrosswalk(scene) {
  const stripes = [];

  for (let i = 0; i < 8; i++) {
    const stripeGeometry = new THREE.PlaneGeometry(0.5, 4);
    const stripeMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.7
    });

    const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(-5 + i * 1.4, 0.02, 0);
    scene.add(stripe);
    stripes.push(stripe);
  }

  return stripes;
}

export function createParkingLot(scene) {
  const parkingGroup = new THREE.Group();

  const lotGeometry = new THREE.PlaneGeometry(15, 20);
  const lotMaterial = new THREE.MeshStandardMaterial({
    color: 0x444444,
    roughness: 0.9
  });

  const lot = new THREE.Mesh(lotGeometry, lotMaterial);
  lot.rotation.x = -Math.PI / 2;
  lot.position.set(25, 0.01, 0);
  parkingGroup.add(lot);

  for (let i = 0; i < 5; i++) {
    const lineGeometry = new THREE.PlaneGeometry(0.1, 4);
    const lineMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.5
    });

    const line = new THREE.Mesh(lineGeometry, lineMaterial);
    line.rotation.x = -Math.PI / 2;
    line.position.set(20 + i * 3, 0.02, 3);
    parkingGroup.add(line);

    const line2 = new THREE.Mesh(lineGeometry, lineMaterial);
    line2.rotation.x = -Math.PI / 2;
    line2.position.set(20 + i * 3, 0.02, -3);
    parkingGroup.add(line2);
  }

  scene.add(parkingGroup);
  return parkingGroup;
}

export function createStreetLights(scene) {
  const lights = [];

  for (let z = -80; z < 90; z += 20) {
    const lightGroup = new THREE.Group();

    const poleGeometry = new THREE.CylinderGeometry(0.1, 0.15, 6, 8);
    const poleMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,
      roughness: 0.7,
      metalness: 0.3
    });

    const pole = new THREE.Mesh(poleGeometry, poleMaterial);
    pole.position.y = 3;
    pole.castShadow = true;
    lightGroup.add(pole);

    const armGeometry = new THREE.BoxGeometry(2, 0.1, 0.1);
    const arm = new THREE.Mesh(armGeometry, poleMaterial);
    arm.position.set(1, 6, 0);
    lightGroup.add(arm);

    const lampGeometry = new THREE.SphereGeometry(0.2, 8, 8);
    const lampMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffaa,
      emissive: 0xffffaa,
      emissiveIntensity: 0.3
    });

    const lamp = new THREE.Mesh(lampGeometry, lampMaterial);
    lamp.position.set(2, 5.8, 0);
    lightGroup.add(lamp);

    lightGroup.position.set(-8, 0, z);
    scene.add(lightGroup);
    lights.push(lightGroup);
  }

  return lights;
}