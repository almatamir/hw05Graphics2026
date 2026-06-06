# Computer Graphics - Exercise 5 - WebGL Bowling Alley

## Group Members
- Alma Tamir
- Alon Morad

## How to Run
1. Make sure Node.js is installed
2. Install dependencies: `npm install`
3. Start the server: `node index.js`
4. Open http://localhost:8000 in your browser

## Controls
- **Mouse drag** — Orbit camera
- **Mouse scroll** — Zoom in/out
- **O key** — Toggle orbit camera on/off

## Implemented Features

### Mandatory
- Bowling lane (60×3.5 units, maple wood color, glossy finish)
- Approach area (15 units, distinct color from lane)
- Foul line (red line at Z=0)
- Approach dots (two rows of 5 dots)
- Lane targeting arrows (7 arrows at 15 units from foul line)
- Gutters on both sides (slightly lower than lane surface, full lane length)
- 10 bowling pins in regulation triangular formation (1-2-3-4 rows)
  - LatheGeometry shape with belly, neck, and rounded top
  - White with red stripe at neck
  - Exact regulation positions (head pin at 57 units from foul line)
- Pin deck (distinct surface at pin end)
- Bowling ball (radius 0.45, dark glossy material, shininess 250)
  - Three finger holes embedded in surface (ring + middle fingers adjacent, thumb offset)
- Shadow rendering (PCFSoftShadowMap)
- Orbit camera controls toggleable with O key (works with Hebrew keyboard layout)
- Responsive canvas (window resize handler)
- UI framework: 10-frame bowling scorecard (frame 10 has 3 roll boxes)
- UI framework: controls display panel (with placeholders for HW06 features)

### Additional (beyond requirements)
- Supplemental fill light for better scene illumination
- Outer side walls alongside the gutters for visual definition
- Orbit camera target centered on mid-lane for easier navigation to pins

## Known Issues / Limitations
- No physics, ball movement, pin collision, or scoring (reserved for HW06)
- Finger holes are represented as dark cylinders (not true boolean geometry holes)
- Lane arrows are flat geometry (visible from most angles due to DoubleSide material)

## External Assets
- THREE.js r128 — loaded from CDN (cdnjs.cloudflare.com)
- OrbitControls.js — provided with the starter code (vendored locally)
- No external textures, models, or other assets used

## Screenshots

Overall view of the bowling lane with pins:
![Overall view](screenshots/overview.png)

Close-up view of the pin formation:
![Pin formation](screenshots/pins.png)

Bowling ball on the approach area:
![Bowling ball](screenshots/ball.png)

View demonstrating orbit camera controls (different angle from initial view):
![Camera controls](screenshots/camera.png)
