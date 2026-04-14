import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createCar, updateCarWheels } from './car.js';
import { createRoad, createBuildings, createTrees, createTrafficSigns } from './environment.js';
import { updatePhysics, applyBrake, applySteering } from './physics.js';

let scene, camera, renderer, controls;
let car;
let road;
let buildings = [];
let trees = [];
let trafficSigns = [];
let clock = new THREE.Clock();

let keys = {};
let engineOn = true;
let speed = 0;
let maxSpeed = 200;
let acceleration = 50;
let deceleration = 30;
let brakeForce = 80;
let steeringAngle = 0;
let maxSteeringAngle = Math.PI / 6;
let steeringSpeed = 3;
let steeringReturnSpeed = 5;

let currentGear = 0;
let rpm = 800;
const gears = [0, 1, 2, 3, 4, 5, 6];
const gearRatios = [0, 3.5, 2.5, 1.8, 1.3, 1.0, 0.8];
const shiftUpRPM = 6500;
const shiftDownRPM = 1800;
let isAccelerating = false;

function init() {
  const container = document.getElementById('container');
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.Fog(0x87ceeb, 100, 500);

  camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 8, 15);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxPolarAngle = Math.PI / 2.2;

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(50, 100, 50);
  directionalLight.castShadow = true;
  directionalLight.shadow.mapSize.width = 2048;
  directionalLight.shadow.mapSize.height = 2048;
  directionalLight.shadow.camera.near = 0.5;
  directionalLight.shadow.camera.far = 500;
  directionalLight.shadow.camera.left = -100;
  directionalLight.shadow.camera.right = 100;
  directionalLight.shadow.camera.top = 100;
  directionalLight.shadow.camera.bottom = -100;
  scene.add(directionalLight);

  road = createRoad(scene);
  buildings = createBuildings(scene);
  trees = createTrees(scene);
  trafficSigns = createTrafficSigns(scene);

  car = createCar();
  car.position.set(0, 0, 0);
  scene.add(car);

  setupEventListeners();
  animate();
}

function setupEventListeners() {
  window.addEventListener('resize', onWindowResize);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
}

function onKeyDown(event) {
  keys[event.code] = true;

  if (event.code === 'KeyE') {
    engineOn = !engineOn;
    document.body.classList.toggle('engine-off', !engineOn);
  }

  if (event.code === 'KeyR') {
    resetCar();
  }

  if (event.code === 'Space') {
    applyBrake(car, brakeForce);
  }
}

function onKeyUp(event) {
  keys[event.code] = false;
}

function resetCar() {
  car.position.set(0, 0, 0);
  car.rotation.y = 0;
  speed = 0;
  steeringAngle = 0;
  rpm = 800;
  updateDashboard();
}

function updateCar(deltaTime) {
  if (!engineOn) {
    rpm = 800;
    updateDashboard();
    return;
  }

  isAccelerating = false;
  if (keys['KeyW']) {
    speed += acceleration * deltaTime;
    if (speed > maxSpeed) speed = maxSpeed;
    isAccelerating = true;
  } else if (keys['KeyS']) {
    speed -= deceleration * deltaTime;
    if (speed < -maxSpeed / 3) speed = -maxSpeed / 3;
  } else {
    speed *= 0.98;
    if (Math.abs(speed) < 0.5) speed = 0;
  }

  if (keys['KeyA']) {
    steeringAngle += steeringSpeed * deltaTime;
    if (steeringAngle > maxSteeringAngle) steeringAngle = maxSteeringAngle;
  } else if (keys['KeyD']) {
    steeringAngle -= steeringSpeed * deltaTime;
    if (steeringAngle < -maxSteeringAngle) steeringAngle = -maxSteeringAngle;
  } else {
    if (steeringAngle > 0) {
      steeringAngle -= steeringReturnSpeed * deltaTime;
      if (steeringAngle < 0) steeringAngle = 0;
    } else if (steeringAngle < 0) {
      steeringAngle += steeringReturnSpeed * deltaTime;
      if (steeringAngle > 0) steeringAngle = 0;
    }
  }

  if (keys['Space']) {
    const absSpeed = Math.abs(speed);
    let handbrakeFactor;
    if (absSpeed > 120) {
      handbrakeFactor = 0.75;
    } else if (absSpeed > 80) {
      handbrakeFactor = 0.78;
    } else if (absSpeed > 50) {
      handbrakeFactor = 0.82;
    } else if (absSpeed > 20) {
      handbrakeFactor = 0.88;
    } else {
      handbrakeFactor = 0.95;
    }
    speed *= handbrakeFactor;
    if (absSpeed < 2) speed = 0;
  }

  applySteering(car, steeringAngle, speed, deltaTime);
  updatePhysics(car, speed, deltaTime);
  updateCarPosition(car, speed, deltaTime);
  updateCarWheels(car, speed);
  updateGear();
  updateRPM();

  checkCollisions();
}

function updateGear() {
  const absSpeed = Math.abs(speed);
  
  if (absSpeed < 1) {
    currentGear = 0;
    return;
  }
  
  if (currentGear === 0 && absSpeed >= 1) {
    currentGear = 1;
    return;
  }
  
  if (currentGear > 0) {
    if (rpm >= shiftUpRPM && currentGear < 6 && isAccelerating) {
      currentGear++;
      rpm = Math.max(shiftDownRPM + 500, rpm - 2000);
    } else if (rpm <= shiftDownRPM && currentGear > 1) {
      currentGear--;
      rpm = Math.min(shiftUpRPM - 500, rpm + 1500);
    }
  }
}

function updateRPM() {
  const idleRPM = 800;
  const maxRPM = 7000;
  
  if (currentGear === 0) {
    rpm = idleRPM;
    return;
  }
  
  const gearRatio = gearRatios[currentGear];
  const wheelSpeed = Math.abs(speed) * 0.1;
  const engineSpeed = wheelSpeed * gearRatio * 100;
  
  let targetRPM = idleRPM + engineSpeed;
  
  if (isAccelerating) {
    targetRPM += 500;
  } else if (Math.abs(speed) < 1) {
    targetRPM = idleRPM;
  }
  
  targetRPM = Math.min(maxRPM, Math.max(idleRPM, targetRPM));
  
  rpm += (targetRPM - rpm) * 0.15;
}

function updateCarPosition(car, speed, deltaTime) {
  const forward = new THREE.Vector3(0, 0, 1);
  forward.applyQuaternion(car.quaternion);

  car.position.add(forward.multiplyScalar(speed * deltaTime * 0.1));

  car.position.x = Math.max(-100, Math.min(100, car.position.x));
  car.position.z = Math.max(-100, Math.min(100, car.position.z));
}

function checkCollisions() {
  for (const building of buildings) {
    const dx = car.position.x - building.position.x;
    const dz = car.position.z - building.position.z;
    const distance = Math.sqrt(dx * dx + dz * dz);

    if (distance < 5) {
      speed *= -0.5;
      car.position.x += dx * 0.1;
      car.position.z += dz * 0.1;
    }
  }

  for (const tree of trees) {
    const dx = car.position.x - tree.position.x;
    const dz = car.position.z - tree.position.z;
    const distance = Math.sqrt(dx * dx + dz * dz);

    if (distance < 1.5) {
      speed *= 0.5;
      car.position.x += dx * 0.05;
      car.position.z += dz * 0.05;
    }
  }
}

function updateCamera() {
  const idealOffset = new THREE.Vector3(-10, 6, 0);
  idealOffset.applyQuaternion(car.quaternion);
  const idealPosition = car.position.clone().add(idealOffset);

  camera.position.lerp(idealPosition, 0.05);

  const lookAtPos = car.position.clone();
  lookAtPos.y += 2;
  camera.lookAt(lookAtPos);
}

function updateDashboard() {
  document.getElementById('speed').textContent = Math.abs(Math.round(speed));
  document.getElementById('rpm').textContent = Math.round(rpm);
  document.getElementById('gear').textContent = currentGear === 0 ? 'N' : currentGear.toString();
}

function updateMinimap() {
  const canvas = document.getElementById('minimap-canvas');
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1a3a1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(-car.rotation.y);

  ctx.fillStyle = '#00ff88';
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(-5, 8);
  ctx.lineTo(5, 8);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#444';
  ctx.lineWidth = 1;
  for (let x = -75; x <= 75; x += 15) {
    ctx.beginPath();
    ctx.moveTo(x, -75);
    ctx.lineTo(x, 75);
    ctx.stroke();
  }
  for (let z = -75; z <= 75; z += 15) {
    ctx.beginPath();
    ctx.moveTo(-75, z);
    ctx.lineTo(75, z);
    ctx.stroke();
  }

  ctx.restore();
}

function onWindowResize() {
  const container = document.getElementById('container');
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}

function animate() {
  requestAnimationFrame(animate);

  const deltaTime = Math.min(clock.getDelta(), 0.1);

  updateCar(deltaTime);
  updateCamera();
  updateDashboard();
  updateMinimap();

  controls.update();
  renderer.render(scene, camera);
}

init();