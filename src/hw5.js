import {OrbitControls} from './OrbitControls.js'

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
scene.background = new THREE.Color(0x1a1a2e);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.55);
directionalLight.position.set(5, 70, 20);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 200;
// Large symmetric bounds so all objects (ball at Z=+8, pins at Z=-60) are covered
directionalLight.shadow.camera.left = -60;
directionalLight.shadow.camera.right = 60;
directionalLight.shadow.camera.top = 60;
directionalLight.shadow.camera.bottom = -60;
scene.add(directionalLight);

// Supplemental fill light from the opposite side
const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
fillLight.position.set(-5, 10, 10);
scene.add(fillLight);

// Top of the lane/approach surface
const LANE_TOP = 0.1;

// ─── Lane surface ────────────────────────────────────────────────────────────
function createLane() {
  const mat = new THREE.MeshPhongMaterial({ color: 0xDEB887, shininess: 80 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.2, 60), mat);
  mesh.position.set(0, 0, -30);
  mesh.receiveShadow = true;
  scene.add(mesh);
}

// ─── Approach area (in front of foul line, toward bowler) ────────────────────
function createApproachArea() {
  const mat = new THREE.MeshPhongMaterial({ color: 0xC49A4A, shininess: 40 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.2, 15), mat);
  mesh.position.set(0, 0, 7.5);
  mesh.receiveShadow = true;
  scene.add(mesh);
}

// ─── Gutters (slightly lower than lane, flush against lane edges) ─────────────
function createGutters() {
  const gutterMat = new THREE.MeshPhongMaterial({ color: 0x8B7355, shininess: 20 });
  const wallMat  = new THREE.MeshPhongMaterial({ color: 0x6B5740 });

  // 75 units = lane (60) + approach (15), centered at -22.5 → spans Z=+15 to Z=-60
  const LENGTH = 75;
  const WIDTH  = 0.6;
  const CENTER_Z = -22.5;
  const y = LANE_TOP - 0.06 - 0.075;

  // Flush against the lane edge (lane is 3.5 wide → edges at X=±1.75)
  const xCenter = 1.75 + WIDTH / 2;  // = 2.05

  const geoGutter = new THREE.BoxGeometry(WIDTH, 0.15, LENGTH);

  const left = new THREE.Mesh(geoGutter, gutterMat);
  left.position.set(-xCenter, y, CENTER_Z);
  left.castShadow = true;
  left.receiveShadow = true;
  scene.add(left);

  const right = new THREE.Mesh(geoGutter, gutterMat);
  right.position.set(xCenter, y, CENTER_Z);
  right.castShadow = true;
  right.receiveShadow = true;
  scene.add(right);

  // Outer side walls so the gutter has a visible border
  const geoWall = new THREE.BoxGeometry(0.15, 0.4, LENGTH);
  const leftWall = new THREE.Mesh(geoWall, wallMat);
  leftWall.position.set(-(xCenter + WIDTH / 2 + 0.075), 0, CENTER_Z);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(geoWall, wallMat);
  rightWall.position.set(xCenter + WIDTH / 2 + 0.075, 0, CENTER_Z);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  scene.add(rightWall);

}

// ─── Foul line ───────────────────────────────────────────────────────────────
function createFoulLine() {
  const mat = new THREE.MeshPhongMaterial({ color: 0xff2222 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.04, 0.08), mat);
  mesh.position.set(0, LANE_TOP + 0.02, 0);
  scene.add(mesh);
}

// ─── Approach dots (two rows of 5) ───────────────────────────────────────────
function createApproachDots() {
  const mat = new THREE.MeshPhongMaterial({ color: 0x333333, shininess: 30 });
  const geo = new THREE.CylinderGeometry(0.04, 0.04, 0.03, 12);
  const xList = [-1.2, -0.6, 0, 0.6, 1.2];

  for (const x of xList) {
    for (const z of [3.5, 7.0]) {
      const dot = new THREE.Mesh(geo, mat);
      dot.position.set(x, LANE_TOP + 0.02, z);
      scene.add(dot);
    }
  }
}

// ─── Lane arrows (7 targeting arrows, ~15 units from foul line) ──────────────
function createLaneArrows() {
  const mat = new THREE.MeshPhongMaterial({
    color: 0x8B4500,  // dark brown — high contrast against the light maple lane
    side: THREE.DoubleSide,
  });

  // Larger triangle — tip toward pins (-Z), base behind
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.45);    // tip
  shape.lineTo(-0.13, 0.15);
  shape.lineTo(0.13, 0.15);
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);

  for (const x of [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2]) {
    const arrow = new THREE.Mesh(geo, mat);
    arrow.rotation.x = Math.PI / 2;
    arrow.position.set(x, LANE_TOP + 0.03, -15);
    scene.add(arrow);
  }
}

// ─── Pin deck (distinct surface behind the pins) ─────────────────────────────
function createPinDeck() {
  const mat = new THREE.MeshPhongMaterial({ color: 0xF0E0A0, shininess: 60 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.21, 6), mat);
  mesh.position.set(0, 0, -57);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

// ─── Single bowling pin using LatheGeometry ───────────────────────────────────
function createBowlingPin(x, z) {
  const group = new THREE.Group();

  const points = [
    new THREE.Vector2(0.01, 0.00),
    new THREE.Vector2(0.18, 0.02),
    new THREE.Vector2(0.19, 0.10),
    new THREE.Vector2(0.21, 0.25),
    new THREE.Vector2(0.22, 0.36),  // widest belly
    new THREE.Vector2(0.20, 0.46),
    new THREE.Vector2(0.14, 0.58),  // taper to neck
    new THREE.Vector2(0.09, 0.66),  // neck (narrowest)
    new THREE.Vector2(0.095, 0.73),
    new THREE.Vector2(0.13, 0.81),  // shoulder
    new THREE.Vector2(0.135, 0.91),
    new THREE.Vector2(0.12, 1.02),
    new THREE.Vector2(0.09, 1.13),
    new THREE.Vector2(0.05, 1.21),
    new THREE.Vector2(0.01, 1.25),  // top
  ];

  const pinMat = new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 100 });
  const pinMesh = new THREE.Mesh(new THREE.LatheGeometry(points, 20), pinMat);
  pinMesh.castShadow = true;
  pinMesh.receiveShadow = true;
  group.add(pinMesh);

  // Red stripe torus around the neck
  const stripeMat = new THREE.MeshPhongMaterial({ color: 0xcc0000, shininess: 90 });
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.014, 8, 24), stripeMat);
  stripe.position.y = 0.685;
  stripe.rotation.x = Math.PI / 2;
  stripe.castShadow = true;
  group.add(stripe);

  group.position.set(x, LANE_TOP, z);
  scene.add(group);
}

// ─── All 10 pins in regulation triangular formation ───────────────────────────
function createPins() {
  const positions = [
    [0.0,  -57.000],  // 1 – head pin
    [-0.5, -57.866],  // 2
    [0.5,  -57.866],  // 3
    [-1.0, -58.732],  // 4
    [0.0,  -58.732],  // 5
    [1.0,  -58.732],  // 6
    [-1.5, -59.598],  // 7
    [-0.5, -59.598],  // 8
    [0.5,  -59.598],  // 9
    [1.5,  -59.598],  // 10
  ];
  for (const [x, z] of positions) {
    createBowlingPin(x, z);
  }
}

// ─── Bowling ball with three finger holes ─────────────────────────────────────
function createBowlingBall() {
  const group = new THREE.Group();

  const ballMat = new THREE.MeshPhongMaterial({
    color: 0x1e0066,
    shininess: 250,
    specular: new THREE.Color(0x9999ff),
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 32), ballMat);
  ball.castShadow = true;
  ball.receiveShadow = true;
  group.add(ball);

  // Place each hole so its opening sits on the ball surface and sinks inward.
  // The cylinder's Y axis is aligned to the hole direction using a quaternion,
  // and its center is at (radius - holeDepth/2) along that direction.
  const BALL_R = 0.45;
  const HOLE_DEPTH = 0.20;
  const holeMat = new THREE.MeshPhongMaterial({ color: 0x111111 });
  const holeGeo = new THREE.CylinderGeometry(0.055, 0.055, HOLE_DEPTH, 12);
  const yAxis = new THREE.Vector3(0, 1, 0);

  function addHole(dx, dy, dz) {
    const dir = new THREE.Vector3(dx, dy, dz).normalize();
    const mesh = new THREE.Mesh(holeGeo, holeMat);
    // Center cylinder so its cap is at the surface, body goes inward
    mesh.position.copy(dir.clone().multiplyScalar(BALL_R - HOLE_DEPTH / 2));
    mesh.quaternion.setFromUnitVectors(yAxis, dir);
    group.add(mesh);
  }

  // Ring finger
  addHole(-0.38, 0.88, 0.28);
  // Middle finger (adjacent)
  addHole(0.38, 0.88, 0.28);
  // Thumb (offset below)
  addHole(0.0, 0.72, -0.70);

  // Place on approach area, centered on lane
  group.position.set(0, LANE_TOP + 0.45, 8);
  scene.add(group);
}

// ─── UI Framework (scorecard + controls, ready for HW06) ─────────────────────
function createUI() {
  const style = document.createElement('style');
  style.textContent = `
    #ui-container {
      position: absolute;
      top: 0; left: 0;
      width: 100%; height: 100%;
      pointer-events: none;
      font-family: Arial, sans-serif;
      color: white;
    }
    #scorecard {
      position: absolute;
      top: 10px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0,0,0,0.78);
      border: 2px solid #666;
      border-radius: 6px;
      padding: 8px 14px;
      pointer-events: auto;
      white-space: nowrap;
    }
    #scorecard h3 {
      margin: 0 0 6px 0;
      text-align: center;
      font-size: 13px;
      color: #ffcc00;
      letter-spacing: 1px;
    }
    #frames-container { display: flex; gap: 2px; }
    .frame {
      border: 1px solid #666;
      min-width: 44px;
      background: rgba(255,255,255,0.05);
      border-radius: 3px;
      overflow: hidden;
    }
    .frame-num {
      text-align: center;
      font-size: 10px;
      color: #aaa;
      background: rgba(255,255,255,0.05);
      padding: 1px 0;
    }
    .frame-rolls {
      display: flex;
      border-bottom: 1px solid #555;
      height: 22px;
    }
    .frame-roll {
      flex: 1;
      text-align: center;
      line-height: 22px;
      font-size: 12px;
      border-right: 1px solid #555;
      color: #bbb;
    }
    .frame-roll:last-child { border-right: none; }
    .frame-score {
      text-align: center;
      min-height: 22px;
      font-size: 13px;
      font-weight: bold;
      color: #fff;
      line-height: 22px;
    }
    #controls-display {
      position: absolute;
      bottom: 20px;
      left: 20px;
      background: rgba(0,0,0,0.72);
      border: 1px solid #555;
      border-radius: 6px;
      padding: 10px 14px;
    }
    #controls-display h3 {
      margin: 0 0 6px 0;
      font-size: 13px;
      color: #ffcc00;
    }
    .ctrl-row {
      margin: 3px 0;
      font-size: 12px;
      color: #ddd;
    }
    .ctrl-row.future {
      color: #666;
      font-style: italic;
    }
    .ctrl-row kbd {
      background: rgba(255,255,255,0.15);
      border: 1px solid #888;
      border-radius: 3px;
      padding: 1px 5px;
      font-size: 11px;
      font-family: monospace;
    }
  `;
  document.head.appendChild(style);

  const ui = document.createElement('div');
  ui.id = 'ui-container';
  document.body.appendChild(ui);

  // ── Scorecard (10-frame format, ready for HW06 scoring) ──
  const scorecard = document.createElement('div');
  scorecard.id = 'scorecard';
  ui.appendChild(scorecard);

  const scTitle = document.createElement('h3');
  scTitle.textContent = 'BOWLING SCORECARD';
  scorecard.appendChild(scTitle);

  const framesDiv = document.createElement('div');
  framesDiv.id = 'frames-container';
  scorecard.appendChild(framesDiv);

  for (let i = 1; i <= 10; i++) {
    const frame = document.createElement('div');
    frame.className = 'frame';
    frame.id = `frame-${i}`;

    const numDiv = document.createElement('div');
    numDiv.className = 'frame-num';
    numDiv.textContent = i;
    frame.appendChild(numDiv);

    const rollsDiv = document.createElement('div');
    rollsDiv.className = 'frame-rolls';
    const rollCount = i === 10 ? 3 : 2;  // 10th frame allows 3 rolls
    for (let r = 1; r <= rollCount; r++) {
      const roll = document.createElement('div');
      roll.className = 'frame-roll';
      roll.id = `frame-${i}-roll-${r}`;
      rollsDiv.appendChild(roll);
    }
    frame.appendChild(rollsDiv);

    const scoreDiv = document.createElement('div');
    scoreDiv.className = 'frame-score';
    scoreDiv.id = `frame-${i}-score`;
    frame.appendChild(scoreDiv);

    framesDiv.appendChild(frame);
  }

  // ── Controls panel ──
  const ctrlPanel = document.createElement('div');
  ctrlPanel.id = 'controls-display';
  ctrlPanel.innerHTML = `
    <h3>Controls</h3>
    <div class="ctrl-row"><kbd>O</kbd> Toggle orbit camera</div>
    <div class="ctrl-row future"><kbd>← →</kbd> Aim ball (HW06)</div>
    <div class="ctrl-row future"><kbd>Space</kbd> Roll ball (HW06)</div>
    <div class="ctrl-row future"><kbd>R</kbd> Reset pins (HW06)</div>
  `;
  ui.appendChild(ctrlPanel);
}

// ─── Build the scene ──────────────────────────────────────────────────────────
createLane();
createApproachArea();
createGutters();
createFoulLine();
createApproachDots();
createLaneArrows();
createPinDeck();
createPins();
createBowlingBall();
createUI();

// ─── Camera ───────────────────────────────────────────────────────────────────
const cameraTranslate = new THREE.Matrix4();
cameraTranslate.makeTranslation(0, 5, 12);
camera.applyMatrix4(cameraTranslate);

// ─── Orbit controls ───────────────────────────────────────────────────────────
const controls = new OrbitControls(camera, renderer.domElement);
// Center orbit around mid-lane so the user can easily navigate to the pins
controls.target.set(0, 0, -25);
controls.update();
let isOrbitEnabled = true;

// ─── Responsive resize ────────────────────────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ─── Key events ───────────────────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.code === 'KeyO') {
    isOrbitEnabled = !isOrbitEnabled;
    controls.enabled = isOrbitEnabled;
  }
});

// ─── Animation loop ───────────────────────────────────────────────────────────
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
