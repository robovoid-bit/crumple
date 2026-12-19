import * as THREE from 'three';

export const BASE_CARS = {
  jdm: {
    name: 'JDM Street Coupe',
    color: 0x00d2ff,
    mass: 1320,
    parts: {
      body:    { size: [1.88, 0.56, 4.35], pos: [0, 0.55, 0], scale: [1, 1, 1] },
      cabin:   { size: [1.56, 0.48, 1.95], pos: [0, 1.05, -0.15], scale: [1, 1, 1] },
      hood:    { size: [1.74, 0.14, 1.32], pos: [0, 0.85, 1.38], scale: [1, 1, 1] },
      spoiler: { size: [1.82, 0.24, 0.34], pos: [0, 1.12, -1.96], scale: [1, 1, 1] },
      bumper:  { size: [1.92, 0.28, 0.28], pos: [0, 0.44, 2.22], scale: [1, 1, 1] },
      tires:   { radius: 0.36, width: 0.28, trackX: 0.96, wheelBaseZ: 1.38, scale: [1, 1, 1] }
    }
  },
  muscle: {
    name: 'V8 Heavy Muscle',
    color: 0xff5722,
    mass: 1680,
    parts: {
      body:    { size: [2.04, 0.62, 4.75], pos: [0, 0.60, 0], scale: [1, 1, 1] },
      cabin:   { size: [1.72, 0.50, 1.85], pos: [0, 1.14, -0.25], scale: [1, 1, 1] },
      hood:    { size: [1.86, 0.20, 1.65], pos: [0, 0.94, 1.42], scale: [1, 1, 1] },
      spoiler: { size: [1.86, 0.14, 0.26], pos: [0, 0.98, -2.24], scale: [1, 1, 1] },
      bumper:  { size: [2.08, 0.34, 0.32], pos: [0, 0.48, 2.42], scale: [1, 1, 1] },
      tires:   { radius: 0.40, width: 0.34, trackX: 1.04, wheelBaseZ: 1.52, scale: [1, 1, 1] }
    }
  },
  pickup: {
    name: '4x4 Offroad Truck',
    color: 0x2ecc71,
    mass: 2250,
    parts: {
      body:    { size: [2.16, 0.74, 5.10], pos: [0, 0.85, 0], scale: [1, 1, 1] },
      cabin:   { size: [1.96, 0.68, 2.15], pos: [0, 1.54, 0.25], scale: [1, 1, 1] },
      hood:    { size: [2.02, 0.22, 1.35], pos: [0, 1.24, 1.78], scale: [1, 1, 1] },
      spoiler: { size: [1.94, 0.35, 0.35], pos: [0, 1.35, -1.10], scale: [1, 1, 1] },
      bumper:  { size: [2.24, 0.42, 0.38], pos: [0, 0.72, 2.62], scale: [1, 1, 1] },
      tires:   { radius: 0.54, width: 0.42, trackX: 1.14, wheelBaseZ: 1.68, scale: [1, 1, 1] }
    }
  },
  super: {
    name: 'Mid-Engine Supercar',
    color: 0xffc107,
    mass: 1240,
    parts: {
      body:    { size: [2.06, 0.46, 4.45], pos: [0, 0.46, 0], scale: [1, 1, 1] },
      cabin:   { size: [1.58, 0.42, 1.75], pos: [0, 0.88, 0.15], scale: [1, 1, 1] },
      hood:    { size: [1.84, 0.12, 1.25], pos: [0, 0.70, 1.52], scale: [1, 1, 1] },
      spoiler: { size: [2.04, 0.32, 0.42], pos: [0, 1.02, -2.04], scale: [1, 1, 1] },
      bumper:  { size: [2.08, 0.22, 0.30], pos: [0, 0.36, 2.28], scale: [1, 1, 1] },
      tires:   { radius: 0.37, width: 0.36, trackX: 1.06, wheelBaseZ: 1.42, scale: [1, 1, 1] }
    }
  },
  buggy: {
    name: 'Baja Tube Buggy',
    color: 0xe040fb,
    mass: 980,
    parts: {
      body:    { size: [1.54, 0.48, 3.85], pos: [0, 0.76, 0], scale: [1, 1, 1] },
      cabin:   { size: [1.34, 0.56, 1.55], pos: [0, 1.26, -0.05], scale: [1, 1, 1] },
      hood:    { size: [1.26, 0.16, 1.15], pos: [0, 1.02, 1.25], scale: [1, 1, 1] },
      spoiler: { size: [1.56, 0.28, 0.36], pos: [0, 1.38, -1.65], scale: [1, 1, 1] },
      bumper:  { size: [1.62, 0.36, 0.36], pos: [0, 0.68, 2.02], scale: [1, 1, 1] },
      tires:   { radius: 0.52, width: 0.38, trackX: 1.08, wheelBaseZ: 1.45, scale: [1, 1, 1] }
    }
  }
};

export const SHOCK_PRESETS = {
  street:  { name: 'OEM Street Coilovers', rideHeight: 0.45, stiffness: 55, damping: 50, travel: 0.24 },
  track:   { name: 'Stiff Track / Drift',  rideHeight: 0.28, stiffness: 88, damping: 80, travel: 0.14 },
  baja:    { name: 'Long-Travel Baja',     rideHeight: 0.78, stiffness: 36, damping: 42, travel: 0.52 },
  monster: { name: 'Lifted Monster',       rideHeight: 1.02, stiffness: 48, damping: 45, travel: 0.60 },
  slammed: { name: 'Bagged Stance',        rideHeight: 0.16, stiffness: 95, damping: 90, travel: 0.08 }
};

export const ENGINE_PRESETS = {
  turbo4: { name: '2.0L Twin-Scroll Turbo', accel: 34, topSpeed: 225, boostPower: 1.38 },
  v8:     { name: '6.2L Supercharged V8',   accel: 44, topSpeed: 255, boostPower: 1.45 },
  v10:    { name: '8.4L High-Rev V10',      accel: 52, topSpeed: 295, boostPower: 1.50 },
  ev:     { name: 'Dual-Motor Plaid EV',    accel: 66, topSpeed: 275, boostPower: 1.35 }
};

export class GarageManager {
  constructor(scene, onNotify) {
    this.scene = scene;
    this.onNotify = onNotify || (() => {});

    this.currentCarId = 'jdm';
    this.selectedPart = 'tires';
    this.gizmoMode = 'scale'; // 'scale' | 'move'

    this.snapValues = [0, 0.05, 0.10, 0.25, 0.50];
    this.snapIndex = 3; // defaults to 0.25m UEFN grid snap

    this.suspension = { ...SHOCK_PRESETS.street };
    this.engine = { ...ENGINE_PRESETS.turbo4 };
    this.crumpleSoftness = 1.0;

    this.vehicleRoot = new THREE.Group();
    this.scene.add(this.vehicleRoot);

    this.chassisGroup = new THREE.Group();
    this.vehicleRoot.add(this.chassisGroup);

    this.partMeshes = {};
    this.wheels = [];
    this.originalVertices = new Map();

    this.selectionHelper = new THREE.BoxHelper(new THREE.Mesh(), 0x00d2ff);
    this.selectionHelper.visible = false;
    this.scene.add(this.selectionHelper);

    this.garageFloor = this._createGarageEnvironment();
    this.loadCar('jdm');
  }

  get gridSnap() {
    return this.snapValues[this.snapIndex];
  }

  cycleGridSnap() {
    this.snapIndex = (this.snapIndex + 1) % this.snapValues.length;
    const val = this.gridSnap;
    this.onNotify(val === 0 ? 'Grid Snap: OFF (Free Transform)' : `UEFN Grid Snap: ${val.toFixed(2)}m`);
    return val;
  }

  snapValue(raw, step = this.gridSnap) {
    if (!step || step <= 0) return Number(raw.toFixed(2));
    return Number((Math.round(raw / step) * step).toFixed(2));
  }

  _createGarageEnvironment() {
    const group = new THREE.Group();

    const turntable = new THREE.Mesh(
      new THREE.CylinderGeometry(5.2, 5.5, 0.18, 48),
      new THREE.MeshStandardMaterial({ color: 0x161d2b, metalness: 0.65, roughness: 0.3 })
    );
    turntable.position.y = -0.09;
    turntable.receiveShadow = true;

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(4.95, 5.15, 48),
      new THREE.MeshBasicMaterial({ color: 0x00d2ff, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;

    const grid = new THREE.GridHelper(24, 48, 0x00d2ff, 0x1e293b);
    grid.position.y = 0.005;

    group.add(turntable, ring, grid);
    this.scene.add(group);
    return group;
  }

  setGarageVisible(visible) {
    this.garageFloor.visible = visible;
    this.selectionHelper.visible = visible && Boolean(this.selectedPart);
  }

  _createDeformableBox(w, h, d, material, partKey) {
    const geo = new THREE.BoxGeometry(w, h, d, 6, 4, 8);
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.partKey = partKey;

    const posAttr = geo.attributes.position;
    this.originalVertices.set(mesh.uuid, new Float32Array(posAttr.array));
    return mesh;
  }

  loadCar(carId) {
    this.currentCarId = carId;
    const spec = BASE_CARS[carId];

    while (this.chassisGroup.children.length > 0) {
      this.chassisGroup.remove(this.chassisGroup.children[0]);
    }
    this.wheels.forEach(w => this.vehicleRoot.remove(w.pivot));
    this.wheels = [];
    this.partMeshes = {};
    this.originalVertices.clear();

    const paintMat = new THREE.MeshStandardMaterial({
      color: spec.color,
      metalness: 0.55,
      roughness: 0.28
    });

    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x181d26,
      metalness: 0.4,
      roughness: 0.55
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1320,
      metalness: 0.1,
      roughness: 0.1,
      transmission: 0.35,
      transparent: true,
      opacity: 0.88
    });

    const p = spec.parts;
    const bodyMesh = this._createDeformableBox(...p.body.size, paintMat, 'body');
    bodyMesh.position.set(...p.body.pos);

    const cabinMesh = this._createDeformableBox(...p.cabin.size, glassMat, 'cabin');
    cabinMesh.position.set(...p.cabin.pos);

    const hoodMesh = this._createDeformableBox(...p.hood.size, paintMat.clone(), 'hood');
    hoodMesh.position.set(...p.hood.pos);

    const spoilerMesh = this._createDeformableBox(...p.spoiler.size, darkTrimMat.clone(), 'spoiler');
    spoilerMesh.position.set(...p.spoiler.pos);

    const bumperMesh = this._createDeformableBox(...p.bumper.size, darkTrimMat.clone(), 'bumper');
    bumperMesh.position.set(...p.bumper.pos);

    this.chassisGroup.add(bodyMesh, cabinMesh, hoodMesh, spoilerMesh, bumperMesh);
    this.partMeshes = {
      body: bodyMesh,
      cabin: cabinMesh,
      hood: hoodMesh,
      spoiler: spoilerMesh,
      bumper: bumperMesh
    };

    const t = p.tires;
    const wheelOffsets = [
      { name: 'FL', x: -t.trackX, z:  t.wheelBaseZ, front: true },
      { name: 'FR', x:  t.trackX, z:  t.wheelBaseZ, front: true },
      { name: 'RL', x: -t.trackX, z: -t.wheelBaseZ, front: false },
      { name: 'RR', x:  t.trackX, z: -t.wheelBaseZ, front: false }
    ];

    const tireMat = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.85, metalness: 0.1 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xd0d8e4, roughness: 0.25, metalness: 0.85 });

    wheelOffsets.forEach(cfg => {
      const pivot = new THREE.Group();
      pivot.position.set(cfg.x, t.radius, cfg.z);

      const spinGroup = new THREE.Group();
      const tireGeo = new THREE.CylinderGeometry(t.radius, t.radius, t.width, 24);
      tireGeo.rotateZ(Math.PI / 2);
      const tireMesh = new THREE.Mesh(tireGeo, tireMat);
      tireMesh.castShadow = true;
      tireMesh.userData.partKey = 'tires';

      const rimGeo = new THREE.CylinderGeometry(t.radius * 0.62, t.radius * 0.62, t.width + 0.02, 14);
      rimGeo.rotateZ(Math.PI / 2);
      const rimMesh = new THREE.Mesh(rimGeo, rimMat);
      rimMesh.userData.partKey = 'tires';

      const shockGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.75, 10);
      const shockMesh = new THREE.Mesh(
        shockGeo,
        new THREE.MeshStandardMaterial({ color: 0xffab00, metalness: 0.7, roughness: 0.3 })
      );
      shockMesh.position.set(cfg.x > 0 ? -0.18 : 0.18, 0.38, 0);
      shockMesh.rotation.z = cfg.x > 0 ? 0.22 : -0.22;

      spinGroup.add(tireMesh, rimMesh);
      pivot.add(spinGroup, shockMesh);
      this.vehicleRoot.add(pivot);

      this.wheels.push({
        ...cfg,
        pivot,
        spinGroup,
        tireMesh,
        shockMesh,
        baseX: cfg.x,
        baseZ: cfg.z,
        baseRadius: t.radius,
        currentCompression: 0,
        camberDamage: 0
      });
    });

    this.applySuspension();
    this.selectPart(this.selectedPart);
    this.onNotify(`Loaded ${spec.name}`);
  }

  selectPart(partKey) {
    this.selectedPart = partKey;
    if (partKey === 'tires' && this.wheels.length > 0) {
      this.selectionHelper.setFromObject(this.wheels[0].spinGroup);
      this.selectionHelper.visible = this.garageFloor.visible;
    } else if (this.partMeshes[partKey]) {
      this.selectionHelper.setFromObject(this.partMeshes[partKey]);
      this.selectionHelper.visible = this.garageFloor.visible;
    }
  }

  transformSelectedPart(axis, value) {
    const snapped = this.snapValue(value);

    if (this.selectedPart === 'tires') {
      this.wheels.forEach(w => {
        if (this.gizmoMode === 'scale') {
          if (axis === 'x') w.spinGroup.scale.x = snapped;
          if (axis === 'y' || axis === 'z') {
            w.spinGroup.scale.y = snapped;
            w.spinGroup.scale.z = snapped;
            w.pivot.position.y = w.baseRadius * snapped;
          }
        } else {
          if (axis === 'x') w.pivot.position.x = w.baseX + Math.sign(w.baseX) * (snapped - 1);
          if (axis === 'z') w.pivot.position.z = w.baseZ + Math.sign(w.baseZ) * (snapped - 1);
        }
      });
      this.selectPart('tires');
      return snapped;
    }

    const mesh = this.partMeshes[this.selectedPart];
    if (!mesh) return snapped;

    if (this.gizmoMode === 'scale') {
      mesh.scale[axis] = snapped;
    } else {
      const basePos = BASE_CARS[this.currentCarId].parts[this.selectedPart].pos;
      const idx = axis === 'x' ? 0 : axis === 'y' ? 1 : 2;
      mesh.position[axis] = basePos[idx] + (snapped - 1.0);
    }

    this.selectPart(this.selectedPart);
    return snapped;
  }

  setPartColor(hexColor) {
    if (this.selectedPart === 'tires') {
      this.wheels.forEach(w => {
        w.spinGroup.children[1].material.color.set(hexColor);
      });
      return;
    }
    const mesh = this.partMeshes[this.selectedPart];
    if (mesh && mesh.material) {
      mesh.material.color.set(hexColor);
    }
  }

  setShockPreset(presetKey) {
    const preset = SHOCK_PRESETS[presetKey];
    if (!preset) return;
    this.suspension = { ...preset };
    this.applySuspension();
    this.onNotify(`Shocks: ${preset.name}`);
  }

  setEnginePreset(engineKey) {
    const preset = ENGINE_PRESETS[engineKey];
    if (!preset) return;
    this.engine = { ...preset };
    this.onNotify(`Engine Swap: ${preset.name}`);
  }

  applySuspension() {
    this.chassisGroup.position.y = this.suspension.rideHeight - 0.35;
    const shockColor =
      this.suspension.stiffness > 80 ? 0xff3b5c :
      this.suspension.travel > 0.45 ? 0x00e676 : 0xffab00;

    this.wheels.forEach(w => {
      w.shockMesh.material.color.setHex(shockColor);
      w.shockMesh.scale.y = 0.7 + this.suspension.rideHeight;
    });
    this.selectPart(this.selectedPart);
  }

  repairAllMeshes() {
    Object.values(this.partMeshes).forEach(mesh => {
      const orig = this.originalVertices.get(mesh.uuid);
      if (!orig) return;
      const posAttr = mesh.geometry.attributes.position;
      posAttr.array.set(orig);
      posAttr.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    });

    this.wheels.forEach(w => {
      w.camberDamage = 0;
      w.spinGroup.rotation.z = 0;
    });

    this.onNotify('Chassis & alignment restored to factory spec');
  }
}
