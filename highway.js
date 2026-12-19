import * as THREE from 'three';

const LANE_X = [-9.0, -3.0, 3.0, 9.0];
const ROAD_HALF_WIDTH = 13.5;

export class HighwayWorld {
  constructor(scene, onNotify) {
    this.scene = scene;
    this.onNotify = onNotify || (() => {});

    this.root = new THREE.Group();
    this.root.visible = false;
    this.scene.add(this.root);

    this.chunkLength = 120;
    this.chunks = [];
    this.ramps = [];
    this.traffic = [];
    this.cops = [];
    this.sparks = [];

    this.wantedLevel = 0; // 0 to 5
    this.wantedScore = 0;
    this.lastCopSpawnZ = -100;
    this.sirenTimer = 0;

    this._buildRoadPool();
  }

  setActive(active) {
    this.root.visible = active;
    if (active) {
      this.reset();
    } else {
      this._clearDynamicEntities();
    }
  }

  reset() {
    this._clearDynamicEntities();
    this.wantedLevel = 0;
    this.wantedScore = 0;
    this.lastCopSpawnZ = -100;

    // Position road chunks around origin
    for (let i = 0; i < this.chunks.length; i++) {
      const zStart = (i - 1) * this.chunkLength;
      this.chunks[i].position.z = zStart;
      this._populateChunkRamps(this.chunks[i], zStart);
    }

    // Seed initial highway traffic ahead of player
    for (let i = 0; i < 14; i++) {
      this._spawnTrafficCar(45 + i * 32);
    }
  }

  _clearDynamicEntities() {
    this.traffic.forEach(t => this.root.remove(t.mesh));
    this.traffic = [];
    this.cops.forEach(c => this.root.remove(c.mesh));
    this.cops = [];
    this.sparks.forEach(s => this.root.remove(s.mesh));
    this.sparks = [];
    this.ramps = [];
  }

  _buildRoadPool() {
    const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.85, metalness: 0.1 });
    const shoulderMat = new THREE.MeshStandardMaterial({ color: 0x252c3a, roughness: 0.9 });
    const barrierMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.6, roughness: 0.35 });
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    const yellowMat = new THREE.MeshBasicMaterial({ color: 0xffab00 });

    for (let i = 0; i < 6; i++) {
      const chunk = new THREE.Group();

      // Main 4-lane highway deck
      const road = new THREE.Mesh(new THREE.BoxGeometry(ROAD_HALF_WIDTH * 2, 0.4, this.chunkLength), asphaltMat);
      road.position.set(0, -0.2, this.chunkLength / 2);
      road.receiveShadow = true;
      chunk.add(road);

      // Outer dirt/desert shoulders
      const leftShoulder = new THREE.Mesh(new THREE.BoxGeometry(60, 0.3, this.chunkLength), shoulderMat);
      leftShoulder.position.set(-ROAD_HALF_WIDTH - 30, -0.25, this.chunkLength / 2);
      const rightShoulder = new THREE.Mesh(new THREE.BoxGeometry(60, 0.3, this.chunkLength), shoulderMat);
      rightShoulder.position.set(ROAD_HALF_WIDTH + 30, -0.25, this.chunkLength / 2);
      chunk.add(leftShoulder, rightShoulder);

      // Concrete Jersey barriers
      [-ROAD_HALF_WIDTH - 0.4, ROAD_HALF_WIDTH + 0.4].forEach(bx => {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.15, this.chunkLength), barrierMat);
        wall.position.set(bx, 0.55, this.chunkLength / 2);
        wall.castShadow = true;
        wall.receiveShadow = true;
        chunk.add(wall);
      });

      // Center double yellow divider
      [-0.18, 0.18].forEach(lx => {
        const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(0.14, this.chunkLength), yellowMat);
        centerLine.rotation.x = -Math.PI / 2;
        centerLine.position.set(lx, 0.02, this.chunkLength / 2);
        chunk.add(centerLine);
      });

      // Dashed white lane dividers & light poles
      for (let z = 6; z < this.chunkLength; z += 15) {
        [-6.0, 6.0].forEach(lx => {
          const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 6.5), lineMat);
          dash.rotation.x = -Math.PI / 2;
          dash.position.set(lx, 0.02, z);
          chunk.add(dash);
        });

        if (z % 30 === 6) {
          [-ROAD_HALF_WIDTH - 0.6, ROAD_HALF_WIDTH + 0.6].forEach(px => {
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 7.5, 6), barrierMat);
            pole.position.set(px, 3.75, z);
            const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.15, 0.3), new THREE.MeshBasicMaterial({ color: 0x00d2ff }));
            lamp.position.set(px < 0 ? 0.6 : -0.6, 7.4, z);
            chunk.add(pole, lamp);
          });
        }
      }

      chunk.userData.rampGroup = new THREE.Group();
      chunk.add(chunk.userData.rampGroup);

      this.root.add(chunk);
      this.chunks.push(chunk);
    }
  }

  _populateChunkRamps(chunk, zStart) {
    const rampGroup = chunk.userData.rampGroup;
    while (rampGroup.children.length > 0) {
      rampGroup.remove(rampGroup.children[0]);
    }
    // Remove old ramps belonging to this zStart
    this.ramps = this.ramps.filter(r => Math.abs(r.chunkZ - zStart) > 1);

    if (zStart < 60) return; // Keep spawn zone flat

    // Spawn 1 or 2 stunt ramps in this chunk
    const rampCount = Math.random() > 0.45 ? 2 : 1;
    const usedLanes = new Set();

    for (let i = 0; i < rampCount; i++) {
      const laneIdx = Math.floor(Math.random() * LANE_X.length);
      if (usedLanes.has(laneIdx)) continue;
      usedLanes.add(laneIdx);

      const rx = LANE_X[laneIdx];
      const localZ = 35 + i * 55;
      const width = 4.6;
      const length = 14.0;
      const height = 2.6 + Math.random() * 1.1;

      // Wedge ramp mesh
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(length, 0);
      shape.lineTo(length, height);
      shape.closePath();

      const extrude = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
      extrude.rotateY(-Math.PI / 2);
      extrude.translate(width / 2, 0, 0);

      const rampMat = new THREE.MeshStandardMaterial({
        color: 0xff9100,
        roughness: 0.45,
        metalness: 0.35
      });
      const mesh = new THREE.Mesh(extrude, rampMat);
      mesh.position.set(rx, 0, localZ);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // Glowing boost chevron strip on ramp
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.7, 0.08, length * 0.9),
        new THREE.MeshBasicMaterial({ color: 0x00e676 })
      );
      const slopeAngle = Math.atan2(height, length);
      strip.rotation.x = -slopeAngle;
      strip.position.set(rx, height * 0.5 + 0.04, localZ + length * 0.5);

      rampGroup.add(mesh, strip);
      this.ramps.push({
        chunkZ: zStart,
        x: rx,
        zStart: zStart + localZ,
        zEnd: zStart + localZ + length,
        width,
        length,
        height,
        slopeAngle
      });
    }
  }

  /**
   * Ground & ramp elevation sampler passed into VehiclePhysics.update()
   */
  sampleGround(x, z, heading, forwardSpeed) {
    for (let i = 0; i < this.ramps.length; i++) {
      const r = this.ramps[i];
      if (Math.abs(x - r.x) <= r.width * 0.52 && z >= r.zStart && z <= r.zEnd) {
        const progress = (z - r.zStart) / r.length;
        const h = progress * r.height;
        const launchVy = progress > 0.92 && forwardSpeed > 12
          ? forwardSpeed * Math.sin(r.slopeAngle) * 1.25
          : 0;
        return { height: h, slopePitch: r.slopeAngle, launchVy };
      }
    }
    return { height: 0, slopePitch: 0, launchVy: 0 };
  }

  _createTrafficMesh(isCop = false) {
    const group = new THREE.Group();
    const colors = [0xe2e8f0, 0x3b82f6, 0xef4444, 0xf59e0b, 0x10b981, 0x64748b, 0xa855f7];
    const bodyColor = isCop ? 0x111827 : colors[Math.floor(Math.random() * colors.length)];

    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.65, 4.3),
      new THREE.MeshStandardMaterial({ color: bodyColor, metalness: 0.45, roughness: 0.35 })
    );
    chassis.position.y = 0.62;
    chassis.castShadow = true;

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 0.52, 2.1),
      new THREE.MeshStandardMaterial({ color: isCop ? 0xf8fafc : 0x0f172a, roughness: 0.2 })
    );
    cabin.position.set(0, 1.18, -0.1);
    cabin.castShadow = true;

    group.add(chassis, cabin);

    if (isCop) {
      // Police push bar & red/blue lightbar
      const pushBar = new THREE.Mesh(
        new THREE.BoxGeometry(1.95, 0.45, 0.25),
        new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.8 })
      );
      pushBar.position.set(0, 0.55, 2.22);

      const redLight = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.16, 0.24),
        new THREE.MeshBasicMaterial({ color: 0xff1744 })
      );
      redLight.position.set(-0.32, 1.52, -0.05);

      const blueLight = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.16, 0.24),
        new THREE.MeshBasicMaterial({ color: 0x00b0ff })
      );
      blueLight.position.set(0.32, 1.52, -0.05);

      group.add(pushBar, redLight, blueLight);
      group.userData.redLight = redLight;
      group.userData.blueLight = blueLight;
    }

    return group;
  }

  _spawnTrafficCar(zPos) {
    const laneIdx = Math.floor(Math.random() * LANE_X.length);
    const oncoming = laneIdx < 2; // Left 2 lanes are oncoming traffic!
    const mesh = this._createTrafficMesh(false);
    mesh.position.set(LANE_X[laneIdx], 0, zPos);
    mesh.rotation.y = oncoming ? Math.PI : 0;
    this.root.add(mesh);

    this.traffic.push({
      mesh,
      laneIdx,
      oncoming,
      speed: oncoming ? -(18 + Math.random() * 10) : (16 + Math.random() * 12),
      hitCooldown: 0
    });
  }

  _spawnCopCruiser(playerZ) {
    if (this.cops.length >= Math.min(5, this.wantedLevel + 1)) return;
    const mesh = this._createTrafficMesh(true);
    const laneX = LANE_X[Math.floor(Math.random() * LANE_X.length)];
    // Spawn behind or ahead depending on speed
    const spawnZ = playerZ - 36 - Math.random() * 18;
    mesh.position.set(laneX, 0, spawnZ);
    this.root.add(mesh);

    this.cops.push({
      mesh,
      vel: new THREE.Vector3(0, 0, 28),
      heading: 0,
      hp: 100,
      hitCooldown: 0
    });
    this.onNotify('🚨 POLICE INTERCEPTOR JOINED PURSUIT!', 'cop');
  }

  spawnImpactSparks(pos, color = 0xffab00, count = 16) {
    for (let i = 0; i < count; i++) {
      const spark = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.14, 0.14),
        new THREE.MeshBasicMaterial({ color })
      );
      spark.position.copy(pos);
      this.root.add(spark);
      this.sparks.push({
        mesh: spark,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 18,
          Math.random() * 10 + 3,
          (Math.random() - 0.5) * 18
        ),
        life: 0.45 + Math.random() * 0.35
      });
    }
  }

  _addWantedPoints(pts, reason) {
    const prevLevel = this.wantedLevel;
    this.wantedScore += pts;
    this.wantedLevel = Math.min(5, Math.floor(this.wantedScore / 100));
    if (this.wantedLevel > prevLevel) {
      this.onNotify(`★ WANTED LEVEL ${this.wantedLevel}! Cops escalating!`, 'cop');
    } else if (reason && prevLevel === 0 && this.wantedLevel >= 1) {
      this.onNotify(`🚨 ${reason} — Police alerted!`, 'cop');
    }
  }

  update(dt, physics) {
    if (!this.root.visible) return;

    const pPos = physics.position;
    const speedKmh = physics.getSpeedKmh();

    // Speeding triggers police attention
    if (speedKmh > 175) {
      this.wantedScore += dt * 14;
      const newLvl = Math.min(5, Math.floor(this.wantedScore / 100));
      if (newLvl > this.wantedLevel) {
        this.wantedLevel = newLvl;
        this.onNotify(`🚨 EXTREME SPEEDING! Wanted Level ${this.wantedLevel}`, 'cop');
      }
    }

    // Recycle road chunks endlessly ahead of player
    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i];
      if (chunk.position.z + this.chunkLength < pPos.z - 140) {
        let maxZ = -Infinity;
        for (let j = 0; j < this.chunks.length; j++) {
          if (this.chunks[j].position.z > maxZ) maxZ = this.chunks[j].position.z;
        }
        const nextZ = maxZ + this.chunkLength;
        chunk.position.z = nextZ;
        this._populateChunkRamps(chunk, nextZ);
      }
    }

    // Highway concrete barrier wall collisions
    if (Math.abs(pPos.x) > ROAD_HALF_WIDTH - 1.15) {
      const sign = Math.sign(pPos.x);
      pPos.x = sign * (ROAD_HALF_WIDTH - 1.15);
      const sideImpactSpeed = Math.abs(physics.velocity.x);
      physics.velocity.x *= -0.45;
      physics.velocity.z *= 0.88;

      if (sideImpactSpeed > 4.5) {
        const hitPoint = pPos.clone().add(new THREE.Vector3(sign * 0.9, 0.6, 0));
        physics.applyImpactCrumple(hitPoint, new THREE.Vector3(-sign, 0, 0), sideImpactSpeed * 1.1);
        this.spawnImpactSparks(hitPoint, 0xffab00, 12);
      }
    }

    // Update & recycle civilian traffic
    while (this.traffic.length < 18) {
      this._spawnTrafficCar(pPos.z + 160 + Math.random() * 140);
    }

    for (let i = this.traffic.length - 1; i >= 0; i--) {
      const t = this.traffic[i];
      t.mesh.position.z += t.speed * dt;
      if (t.hitCooldown > 0) t.hitCooldown -= dt;

      // Recycle far behind or far ahead
      if (t.mesh.position.z < pPos.z - 90 || t.mesh.position.z > pPos.z + 340) {
        this.root.remove(t.mesh);
        this.traffic.splice(i, 1);
        continue;
      }

      // Check collision with player vehicle
      const dx = pPos.x - t.mesh.position.x;
      const dz = pPos.z - t.mesh.position.z;
      const dy = Math.abs(pPos.y - t.mesh.position.y);

      if (dy < 1.8 && Math.abs(dx) < 1.95 && Math.abs(dz) < 4.2 && t.hitCooldown <= 0) {
        t.hitCooldown = 0.45;
        const relVelX = physics.velocity.x;
        const relVelZ = physics.velocity.z - t.speed;
        const impactForce = Math.hypot(relVelX, relVelZ);

        // Push normal into player car
        const normal = new THREE.Vector3(dx, 0.15, dz).normalize();
        const contactPoint = pPos.clone().addScaledVector(normal, -1.3).add(new THREE.Vector3(0, 0.7, 0));

        physics.applyImpactCrumple(contactPoint, normal, impactForce * 0.65);
        this.spawnImpactSparks(contactPoint, 0xff5722, 22);

        // Knock traffic car & bounce player
        t.speed *= 0.4;
        t.mesh.position.x += -normal.x * 1.4;
        t.mesh.rotation.y += (Math.random() - 0.5) * 0.55;
        physics.velocity.addScaledVector(normal, Math.max(8, impactForce * 0.42));
        physics.rollVel += normal.x * 3.2;

        this._addWantedPoints(55, 'TRAFFIC COLLISION');
      }
    }

    // Spawn & update pursuing Police Cruisers
    if (this.wantedLevel >= 1 && pPos.z - this.lastCopSpawnZ > 95) {
      this.lastCopSpawnZ = pPos.z;
      this._spawnCopCruiser(pPos.z);
    }

    this.sirenTimer += dt * 10;
    const flash = Math.sin(this.sirenTimer) > 0;

    for (let i = this.cops.length - 1; i >= 0; i--) {
      const cop = this.cops[i];
      if (cop.hitCooldown > 0) cop.hitCooldown -= dt;

      // Alternate red/blue lightbar
      if (cop.mesh.userData.redLight) {
        cop.mesh.userData.redLight.material.color.setHex(flash ? 0xff1744 : 0x33000a);
        cop.mesh.userData.blueLight.material.color.setHex(!flash ? 0x00b0ff : 0x001833);
      }

      // Cop AI intercepts player and attempts PIT maneuvers
      const toPlayer = pPos.clone().sub(cop.mesh.position);
      const dist = toPlayer.length();

      if (dist > 180) {
        this.root.remove(cop.mesh);
        this.cops.splice(i, 1);
        continue;
      }

      const targetAngle = Math.atan2(toPlayer.x, toPlayer.z);
      let angleDiff = targetAngle - cop.heading;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      cop.heading += THREE.MathUtils.clamp(angleDiff, -2.4 * dt, 2.4 * dt);
      cop.mesh.rotation.y = cop.heading;

      const copTargetSpeed = Math.max(34, (speedKmh / 3.6) * 1.08 + this.wantedLevel * 3.5);
      const copFwd = new THREE.Vector3(Math.sin(cop.heading), 0, Math.cos(cop.heading));
      cop.mesh.position.addScaledVector(copFwd, copTargetSpeed * dt);
      cop.mesh.position.x = THREE.MathUtils.clamp(cop.mesh.position.x, -ROAD_HALF_WIDTH + 1.2, ROAD_HALF_WIDTH - 1.2);

      // Cop ramming collision
      const dx = pPos.x - cop.mesh.position.x;
      const dz = pPos.z - cop.mesh.position.z;
      if (Math.abs(pPos.y - cop.mesh.position.y) < 1.8 && Math.abs(dx) < 1.95 && Math.abs(dz) < 4.2 && cop.hitCooldown <= 0) {
        cop.hitCooldown = 0.55;
        const normal = new THREE.Vector3(dx, 0.1, dz).normalize();
        const hitPos = pPos.clone().addScaledVector(normal, -1.2).add(new THREE.Vector3(0, 0.65, 0));

        physics.applyImpactCrumple(hitPos, normal, 13.5);
        this.spawnImpactSparks(hitPos, 0x00b0ff, 20);
        physics.velocity.addScaledVector(normal, 12.0);
        physics.rollVel += normal.x * 4.0;
        cop.mesh.position.addScaledVector(normal, -1.8);
        this._addWantedPoints(35);
      }
    }

    // Update metal impact sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.vel.y -= 22 * dt;
      s.mesh.position.addScaledVector(s.vel, dt);
      s.life -= dt;
      s.mesh.scale.setScalar(Math.max(0.01, s.life * 2));
      if (s.life <= 0) {
        this.root.remove(s.mesh);
        this.sparks.splice(i, 1);
      }
    }
  }
}
