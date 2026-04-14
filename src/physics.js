export function updatePhysics(car, speed, deltaTime) {
  const velocity = speed * 0.1;
}

export function applyBrake(car, brakeForce) {
  console.log('Brake applied');
}

export function applySteering(car, angle, speed, deltaTime, handbrakeActive = false) {
  if (Math.abs(speed) > 0.1) {
    const absSpeed = Math.abs(speed);
    const baseSteerFactor = 1.5 / (1 + absSpeed / 30);
    const steerFactor = Math.min(baseSteerFactor, 1.5);

    let turnRate = angle * steerFactor * deltaTime * 2;

    if (handbrakeActive && absSpeed > 20) {
      turnRate *= 2.5;
    }

    if (speed > 0) {
      car.rotation.y -= turnRate;
    } else {
      car.rotation.y += turnRate;
    }
  }
}

export function checkWheelCollisions(car, terrain) {
  return false;
}

export function calculateTraction(car, speed) {
  const maxTraction = 1.0;
  const tractionLoss = Math.abs(speed) / 200;

  return Math.max(0.3, maxTraction - tractionLoss);
}

export function calculateDrag(speed) {
  const dragCoefficient = 0.4;
  return dragCoefficient * speed * speed;
}

export function calculateRollingResistance(speed) {
  const rollingResistance = 0.015;
  return rollingResistance * speed;
}

export function simulateEngine(speed, gear) {
  const powerBand = {
    idleRPM: 800,
    maxRPM: 7000,
    powerPeakRPM: 5000
  };

  const rpmRange = powerBand.maxRPM - powerBand.idleRPM;
  const rpm = powerBand.idleRPM + (Math.abs(speed) / 200) * rpmRange;

  return Math.min(powerBand.maxRPM, Math.max(powerBand.idleRPM, rpm));
}

export function calculateTorque(rpm, gear) {
  const torqueCurve = {
    1: { max: 150, atRPM: 3000 },
    2: { max: 130, atRPM: 4000 },
    3: { max: 110, atRPM: 4500 },
    4: { max: 90, atRPM: 5000 },
    5: { max: 70, atRPM: 5500 },
    6: { max: 50, atRPM: 6000 }
  };

  const gearTorque = torqueCurve[gear] || torqueCurve[1];
  const rpmFactor = 1 - Math.abs(rpm - gearTorque.atRPM) / gearTorque.atRPM;

  return gearTorque.max * Math.max(0.3, rpmFactor);
}

export function shiftGear(currentGear, speed, shiftUp) {
  if (shiftUp) {
    if (currentGear < 6) return currentGear + 1;
  } else {
    if (currentGear > 1) return currentGear - 1;
  }
  return currentGear;
}

export function calculateDownforce(speed) {
  const downforceCoefficient = 0.5;
  const airDensity = 1.225;
  const frontalArea = 2.5;

  return downforceCoefficient * airDensity * frontalArea * speed * speed;
}

export function simulateTireTemperature(speed, isBraking, isSteering) {
  const baseTemp = 80;
  const heatGeneration = (Math.abs(speed) / 50) * 5;
  const brakeHeat = isBraking ? 10 : 0;
  const steeringHeat = isSteering ? 5 : 0;

  return baseTemp + heatGeneration + brakeHeat + steeringHeat;
}

export function calculateSlipAngle(speed, steeringAngle) {
  const slipFactor = 0.1;
  return Math.atan(slipFactor * Math.tan(steeringAngle)) * (speed / 100);
}

export function checkSkidding(slipAngle, traction) {
  const skidThreshold = 0.15;
  return Math.abs(slipAngle) > skidThreshold && traction < 0.5;
}