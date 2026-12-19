import * as THREE from 'three';

export class VehiclePhysics {
  constructor(garage, onNotify) {
    this.garage = garage;
    this.onNotify = onNotify || (() => {});

    // World kinematics
    this.position = new THREE.Vector3(0, 0, 0);
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.heading = 0; // radians (0 = +Z)
    this.steerAngle = 0;

    // Suspension & vertical jump dynamics
    this.verticalVel = 0;
    this.pitch = 0;
    this.roll = 0;
    this.pitchVel = 0;
    this.rollVel = 0;
    this.grounded = true;
    this.airTime = 0;

    // Resources & health
    this.nitro = 100;
    this.integrity = 100;
    this.isBoosting = false;

    // Reusable scratch vectors
    this._localPoint = new THREE.Vector3();
    this._localNormal = new THREE.Vector3();
    this._vPos = new THREE.Vector3();
  }

  reset(spawnPos = new THREE.Vector3(0, 0, 0)) {
    this.position.copy(spawnPos);
    this.velocity.set(0, 0, 0);
    this.heading = 0;
    this.steerAngle = 0;
    this.verticalVel = 0;
    this.pitch = 0;
    this.roll = 0;
    this.pitchVel = 0;
    this.rollVel = 0;
    this.grounded = true;
    this.airTime = 0;
    this.nitro = 100;
    this.integrity = 100;
    this.garage.repairAllMeshes();
    this.syncTransform(0);
  }

  getSpeedKmh() {
    const horizontalSpeed = Math.hypot(this.velocity.x, this.velocity.z);
    return Math.round(horizontalSpeed * 3.6);
  }

  update(dt, input, groundHeightFn) {
    const susp = this.garage.suspension;
    const eng = this.garage.engine;

    const avgTireScale = this.garage.wheels.length > 0
      ? this.garage.wheels[0].spinGroup.scale.y
      : 1.0;

    const forward = new THREE.Vector3(Math.sin(this.heading), 0, Math.cos(this.heading));
    const right = new THREE.Vector3(Math.cos(this.heading), 0, -Math.sin(this.heading));

    let forwardSpeed = this.velocity.dot(forward);
    let lateralSpeed = this.velocity.dot(right);

    const speedFactor = THREE.MathUtils.clamp(Math.abs(forwardSpeed) / 45, 0.25, 1.0);
    const targetSteer = (input.left ? 1 : 0) - (input.right ? 1 : 0);
    this.steerAngle = THREE.MathUtils.lerp(
      this.steerAngle,
      targetSteer * 0.44 * (1.15 - speedFactor * 0.45),
      1 - Math.exp(-12 * dt)
    );

    this.isBoosting = Boolean(input.boost && this.nitro > 2 && input.throttle > 0);
    if (this.isBoosting) {
      this.nitro = Math.max(0, this.nitro - 28 * dt);
    } else {
      this.nitro = Math.min(100, this.nitro + 12 * dt);
    }

    if (this.grounded) {
      const topSpeedMs = (eng.topSpeed / 3.6) * (0.85 + avgTireScale * 0.15) * (this.isBoosting ? eng.boostPower : 1.0);
      const accelForce = eng.accel * (this.isBoosting ? eng.boostPower : 1.0);

      if (input.throttle > 0) {
        if (forwardSpeed < topSpeedMs) {
          forwardSpeed += accelForce * input.throttle * dt;
        }
      } else if (input.brake > 0) {
        if (forwardSpeed > 1.5) {
          forwardSpeed -= accelForce * 1.45 * input.brake * dt;
        } else {
          forwardSpeed -= accelForce * 0.65 * input.brake * dt;
        }
      } else {
        forwardSpeed *= Math.pow(0.68, dt);
      }

      const baseGrip = 4.5 + (susp.stiffness / 100) * 6.5;
      const lateralGrip = input.handbrake ? 1.4 : baseGrip;
      lateralSpeed *= Math.exp(-lateralGrip * dt);

      if (input.handbrake) {
        forwardSpeed *= Math.pow(0.45, dt);
      }

      if (Math.abs(forwardSpeed) > 0.4) {
        const reverseSign = forwardSpeed >= 0 ? 1 : -1;
        const turnRate = this.steerAngle * 2.35 * Math.min(1, Math.abs(forwardSpeed) / 8) * reverseSign;
        this.heading += turnRate * dt;

        const softnessFactor = 1.45 - (susp.stiffness / 100) * 0.85;
        this.rollVel -= turnRate * (Math.abs(forwardSpeed) / 28) * softnessFactor * 4.5 * dt;
      }

      const accelDelta = (input.throttle - input.brake) * (1.3 - (susp.stiffness / 100) * 0.7);
      this.pitchVel -= accelDelta * 2.2 * dt;

      const newFwd = new THREE.Vector3(Math.sin(this.heading), 0, Math.cos(this.heading));
      const newRight = new THREE.Vector3(Math.cos(this.heading), 0, -Math.sin(this.heading));
      this.velocity.x = newFwd.x * forwardSpeed + newRight.x * lateralSpeed;
      this.velocity.z = newFwd.z * forwardSpeed + newRight.z * lateralSpeed;
    } else {
      this.velocity.x *= Math.pow(0.94, dt);
      this.velocity.z *= Math.pow(0.94, dt);
      this.pitchVel += (input.brake - input.throttle) * 1.4 * dt;
    }

    this.position.x += this.velocity.x * dt;
    this.position.z += this.velocity.z * dt;

    const groundInfo = groundHeightFn
      ? groundHeightFn(this.position.x, this.position.z, this.heading, forwardSpeed)
      : { height: 0, slopePitch: 0 };

    const targetGroundY = groundInfo.height;
    const gravity = -24.0;

    if (this.grounded && groundInfo.launchVy && groundInfo.launchVy > 1.5) {
      this.grounded = false;
      this.verticalVel = groundInfo.launchVy;
      this.pitchVel -= groundInfo.launchVy * 0.14;
    }

    if (!this.grounded) {
      this.airTime += dt;
      this.verticalVel += gravity * dt;
      this.position.y += this.verticalVel * dt;

      if (this.position.y <= targetGroundY) {
        const impactSpeed = Math.abs(this.verticalVel);
        this.position.y = targetGroundY;
        this.grounded = true;

        const stiffnessRatio = susp.stiffness / 100;
        const dampingRatio = susp.damping / 100;
        const bounce = impactSpeed * (0.28 * (1 - dampingRatio * 0.75));

        this.pitchVel += (Math.random() - 0.5) * 0.6;
        this.garage.wheels.forEach(w => {
          w.currentCompression = Math.min(susp.travel, impactSpeed * 0.035 * (1.2 - stiffnessRatio * 0.6));
        });

        if (impactSpeed > 13.5 && stiffnessRatio > 0.75) {
          const worldHit = this.position.clone().add(new THREE.Vector3(0, 0.3, 1.4));
          this.applyImpactCrumple(worldHit, new THREE.Vector3(0, 1, 0), (impactSpeed - 12) * 1.6);
          this.onNotify('HARD LANDING! Suspension bottomed out');
        } else if (this.airTime > 0.85) {
          this.onNotify(`CLEAN STUNT LANDING! Air Time: ${this.airTime.toFixed(1)}s`);
        }

        this.verticalVel = bounce > 1.2 ? bounce : 0;
        if (this.verticalVel > 0) this.grounded = false;
        this.airTime = 0;
      }
    } else {
      if (targetGroundY < this.position.y - 0.35) {
        this.grounded = false;
        this.verticalVel = Math.max(0, forwardSpeed * Math.sin(groundInfo.slopePitch || 0));
      } else {
        this.position.y = targetGroundY;
        this.verticalVel = 0;
        const targetPitch = -(groundInfo.slopePitch || 0);
        this.pitch = THREE.MathUtils.lerp(this.pitch, targetPitch, 1 - Math.exp(-14 * dt));
      }
    }

    const springK = 35 + (susp.stiffness / 100) * 65;
    const dampC = 5 + (susp.damping / 100) * 10;

    this.pitchVel += (-springK * this.pitch - dampC * this.pitchVel) * dt;
    this.rollVel += (-springK * this.roll - dampC * this.rollVel) * dt;
    this.pitch = THREE.MathUtils.clamp(this.pitch + this.pitchVel * dt, -0.45, 0.45);
    this.roll = THREE.MathUtils.clamp(this.roll + this.rollVel * dt, -0.42, 0.42);

    this.syncTransform(dt, forwardSpeed);
  }

  syncTransform(dt, forwardSpeed = 0) {
    const root = this.garage.vehicleRoot;
    root.position.copy(this.position);
    root.rotation.set(this.pitch, this.heading, this.roll, 'YXZ');

    this.garage.wheels.forEach(w => {
      if (w.front) {
        w.pivot.rotation.y = this.steerAngle;
      }
      const radius = w.baseRadius * w.spinGroup.scale.y;
      if (radius > 0.01 && dt > 0) {
        w.spinGroup.rotation.x += (forwardSpeed / radius) * dt;
      }

      w.currentCompression = THREE.MathUtils.lerp(w.currentCompression, 0, 1 - Math.exp(-10 * dt));
      const baseWheelY = w.baseRadius * w.spinGroup.scale.y;
      const roadBump = this.grounded ? Math.sin(this.position.z * 1.8 + w.baseX) * 0.015 : -this.garage.suspension.travel * 0.45;
      w.pivot.position.y = Math.max(baseWheelY * 0.65, baseWheelY + w.currentCompression + roadBump);

      w.spinGroup.rotation.z = w.camberDamage;
    });
  }

  applyImpactCrumple(worldImpactPos, worldNormal, force) {
    const softness = this.garage.crumpleSoftness;
    const effectiveForce = Math.min(35, force) * softness;
    if (effectiveForce < 0.8) return;

    const damagePct = effectiveForce * 0.65;
    this.integrity = Math.max(0, Math.round(this.integrity - damagePct));

    const crumpleRadius = 1.65 + (effectiveForce * 0.045);
    const maxDent = 0.52 * softness;

    Object.values(this.garage.partMeshes).forEach(mesh => {
      mesh.updateMatrixWorld(true);
      this._localPoint.copy(worldImpactPos);
      mesh.worldToLocal(this._localPoint);

      const invMat = new THREE.Matrix4().copy(mesh.matrixWorld).invert();
      this._localNormal.copy(worldNormal).transformDirection(invMat).normalize();

      const posAttr = mesh.geometry.attributes.position;
      let modified = false;

      for (let i = 0; i < posAttr.count; i++) {
        this._vPos.fromBufferAttribute(posAttr, i);
        const dist = this._vPos.distanceTo(this._localPoint);

        if (dist < crumpleRadius) {
          const falloff = Math.pow(1 - dist / crumpleRadius, 1.6);
          const dentAmount = Math.min(maxDent, effectiveForce * 0.022 * falloff);

          const buckle = (Math.sin(i * 12.9898) * 0.5) * dentAmount * 0.45;
          this._vPos.addScaledVector(this._localNormal, dentAmount);
          this._vPos.x += buckle;
          this._vPos.y += Math.abs(buckle) * 0.6;

          posAttr.setXYZ(i, this._vPos.x, this._vPos.y, this._vPos.z);
          modified = true;
        }
      }

      if (modified) {
        posAttr.needsUpdate = true;
        mesh.geometry.computeVertexNormals();
      }
    });

    this.garage.wheels.forEach(w => {
      const wheelWorld = new THREE.Vector3();
      w.pivot.getWorldPosition(wheelWorld);
      if (wheelWorld.distanceTo(worldImpactPos) < 1.85) {
        const bendDir = w.baseX >= 0 ? 1 : -1;
        w.camberDamage = THREE.MathUtils.clamp(
          w.camberDamage + bendDir * effectiveForce * 0.012,
          -0.42,
          0.42
        );
      }
    });
  }
}
