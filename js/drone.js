// Quadcopter that lives in the focus lens. Tapping the hero picture launches it out of the lens: it fights a gust
// for two seconds, flies over, settles above the ripple and holds there with its spotlight on the water (the light
// also brightens the ripple crests, js/ripple.js). The light stays off until the ripple has formed (~0.9 s after the
// tap), then fades on and slews onto it; a new tap holds aim 0.3 s before retargeting. Tapping the lens calls it back in. Drawn on one 2D canvas over
// the hero; nothing runs while it is docked.
(() => {
  'use strict';
  const hero = document.getElementById('hero');
  const canvas = document.getElementById('heroDrone');
  const lensBox = document.querySelector('#heroLens .hero-lens');
  if (!hero || !canvas || !lensBox) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dctx = canvas.getContext('2d');
  if (!dctx) return;
  const water = window.heroWater = window.heroWater || {};

  let viewW = 0, viewH = 0;
  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight;
    if (!w || !h || (w === viewW && h === viewH)) return;
    viewW = w; viewH = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const drone = {
    phase: "IDLE", // IDLE | LAUNCHING | EXIT_WIND_STABILIZE | TRANSIT | SETTLING | LOCKED | RETURNING | DOCKING
    launchTime: 0,
    windTime: 0,
    holdTime: 0,
    dockTime: 0,
    dockStartX: 0,
    dockStartY: 0,
    dockStartScale: 1,
    beamAlpha: 1,
    spotlightAlpha: 0,
    reactionTimer: 0,
    hasAcquiredTarget: false,
    pendingRippleX: 0,
    pendingRippleY: 0,
    lightTargetX: 0,
    lightTargetY: 0,
    beaconTime: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    exitX: 0,
    exitY: 0,
    pitch: 0,
    pitchVel: 0,
    scale: 0.15,
    rotorAngle: 0,
    rotorBoost: 0,
    gimbalAngle: Math.PI * 0.5,
    rippleX: 0,
    rippleY: 0,
    hoverX: 0,
    hoverY: 0,
    lensFlash: 0,
    flareX: 0,
    flareY: 0
  };

  const beamMotes = [];
  for (let i = 0; i < 16; i++) {
    beamMotes.push({
      t: 0.1 + Math.random() * 0.85,
      u: (Math.random() - 0.5) * 1.4,
      size: 0.65 + Math.random() * 1.15,
      speed: 0.14 + Math.random() * 0.22
    });
  }

  // Lens centre in hero coordinates
  function getLensCenter() {
    const r = lensBox.getBoundingClientRect(), h = hero.getBoundingClientRect();
    return {
      x: r.left - h.left + r.width * 0.5,
      y: r.top - h.top + r.height * 0.5,
      radius: Math.max(r.width, r.height) * 0.5
    };
  }

  function isInsideLens(clientX, clientY) {
    const lens = getLensCenter();
    return Math.hypot(clientX - lens.x, clientY - lens.y) <= lens.radius + 8;
  }

  function twitchLensIris() {
    lensBox.classList.remove("twitch");
    void lensBox.offsetWidth;
    lensBox.classList.add("twitch");
    setTimeout(() => lensBox.classList.remove("twitch"), 180);
  }

  function recallDrone() {
    if (drone.phase === "IDLE" || drone.phase === "RETURNING" || drone.phase === "DOCKING") {
      return;
    }
    drone.phase = "RETURNING";
    drone.reactionTimer = 0;
    drone.rotorBoost = 0.55;
  }

  function commandDrone(tx, ty) {
    drone.pendingRippleX = tx;
    drone.pendingRippleY = ty;

    if (drone.phase === "IDLE") {
      const lens = getLensCenter();
      drone.phase = "LAUNCHING";
      drone.launchTime = 0;
      drone.windTime = 0;
      drone.beamAlpha = 1;
      drone.spotlightAlpha = 0;
      drone.reactionTimer = 0.55;
      drone.hasAcquiredTarget = false;
      drone.x = lens.x;
      drone.y = lens.y;
      drone.exitX = lens.x - 24;
      drone.exitY = lens.y + 54;
      // Start spotlight pointing neutrally straight down below the lens
      drone.lightTargetX = drone.exitX;
      drone.lightTargetY = drone.exitY + 135;
      drone.rippleX = tx;
      drone.rippleY = ty;
      drone.hoverX = tx;
      drone.hoverY = Math.max(95, ty - 125);
      drone.vx = 0;
      drone.vy = 0;
      drone.pitch = 0;
      drone.pitchVel = 0;
      drone.scale = 0.15;
      drone.rotorBoost = 1;
      drone.flareX = lens.x;
      drone.flareY = lens.y;
      drone.lensFlash = 0.9;
      lensBox.classList.add("drone-out");
    } else if (drone.phase === "LAUNCHING" || drone.phase === "EXIT_WIND_STABILIZE") {
      // Queue newest ripple while drone finishes launch & 2.0s wind hold
    } else if (drone.phase === "RETURNING" || drone.phase === "DOCKING") {
      // Interrupt recall with brief sensor-reaction delay before slewing to new ripple
      drone.reactionTimer = 0.30;
      drone.scale = Math.max(0.75, drone.scale);
      drone.beamAlpha = Math.max(0.4, drone.beamAlpha);
    } else {
      // Already deployed (TRANSIT / SETTLING / LOCKED): hold current aim & position for ~0.30s
      drone.reactionTimer = 0.30;
    }
  }

  function updateDrone(dt) {
    if (drone.phase === "IDLE") return;

    drone.beaconTime += dt;
    const rotorSpeed = drone.phase === "EXIT_WIND_STABILIZE"
      ? 74
      : drone.phase === "LOCKED"
        ? 44
        : 54;
    drone.rotorAngle += dt * rotorSpeed;
    drone.lensFlash = Math.max(0, drone.lensFlash - dt * 2.4);

    // Sensor-reaction delay countdown for already-deployed retargeting
    if (drone.reactionTimer > 0 && drone.phase !== "LAUNCHING" && drone.phase !== "EXIT_WIND_STABILIZE") {
      drone.reactionTimer -= dt;
      if (drone.reactionTimer <= 0) {
        drone.reactionTimer = 0;
        drone.rippleX = drone.pendingRippleX;
        drone.rippleY = drone.pendingRippleY;
        drone.hoverX = drone.pendingRippleX;
        drone.hoverY = Math.max(95, drone.pendingRippleY - 125);
        drone.hasAcquiredTarget = true;
        drone.phase = "TRANSIT";
      }
    }

    const dx = drone.hoverX - drone.x;
    const dy = drone.hoverY - drone.y;
    const dist = Math.hypot(dx, dy);
    const speed = Math.hypot(drone.vx, drone.vy);

    let desiredPitch = 0;

    if (drone.phase === "LAUNCHING") {
      // Phase 1: Emerge from the lens centre toward half-inch exit point (~52px) over 0.35s
      drone.launchTime += dt;
      drone.beamAlpha = Math.min(1, drone.beamAlpha + dt * 4);
      drone.spotlightAlpha = 0;
      const p = Math.min(1, drone.launchTime / 0.35);
      const ease = 1 - Math.pow(1 - p, 2);
      drone.scale = 0.15 + 0.85 * ease;
      drone.x = drone.flareX + (drone.exitX - drone.flareX) * ease;
      drone.y = drone.flareY + (drone.exitY - drone.flareY) * ease;
      drone.lightTargetX = drone.x;
      drone.lightTargetY = drone.y + 135;
      desiredPitch = (-10 * Math.PI) / 180 * (1 - ease);
      drone.rotorBoost = 1;

      if (drone.launchTime >= 0.35) {
        drone.scale = 1.0;
        drone.x = drone.exitX;
        drone.y = drone.exitY;
        drone.phase = "EXIT_WIND_STABILIZE";
        drone.windTime = 0;
        // Apply huge lateral wind gust impulse & dramatic initial pitch kick
        drone.vx = -155;
        drone.vy = 42;
        drone.pitch = (-22 * Math.PI) / 180;
        drone.pitchVel = 2.8;
        drone.rotorBoost = 1.0;
      }
    } else if (drone.phase === "EXIT_WIND_STABILIZE") {
      // Phase 2: Hold half-inch outside lens for exact 2.0s fighting a huge gust of wind
      drone.windTime += dt;
      const wt = drone.windTime;
      const wdx = drone.exitX - drone.x;
      const wdy = drone.exitY - drone.y;

      // Underdamped spring-damper fights the lateral gust and stabilizes rock-steady
      const k = 26;
      const c = 4.6;
      const ax = k * wdx - c * drone.vx;
      const ay = k * wdy - c * drone.vy;
      drone.vx += ax * dt;
      drone.vy += ay * dt;
      drone.x += drone.vx * dt;
      drone.y += drone.vy * dt;

      // Decaying side-to-side sway (~18px) & subtle vertical bob damped out over ~1.4s
      const decay = Math.exp(-wt * 2.75);
      const swayX = Math.sin(wt * 12.5) * 18 * decay;
      const bobY = Math.sin(wt * 9.2) * 5.5 * decay;
      drone.x += swayX * dt * 2.4;
      drone.y += bobY * dt * 2.0;

      // Dramatic ±22° initial pitch/roll sway decaying smoothly to 0°
      const maxGustPitch = (22 * Math.PI) / 180;
      desiredPitch = Math.sin(wt * 11.2) * maxGustPitch * decay;
      drone.rotorBoost = Math.max(0, 1 - wt * 0.65);

      // First ~0.55s: spotlight stays off/dimmed looking straight down while ripple spreads
      if (wt < 0.55) {
        drone.spotlightAlpha = 0;
        drone.lightTargetX = drone.x;
        drone.lightTargetY = drone.y + 135;
      } else {
        // After ~0.55s: fade spotlight smoothly on and acquire the pending ripple
        drone.hasAcquiredTarget = true;
        drone.rippleX = drone.pendingRippleX;
        drone.rippleY = drone.pendingRippleY;
        drone.hoverX = drone.pendingRippleX;
        drone.hoverY = Math.max(95, drone.pendingRippleY - 125);
        drone.spotlightAlpha = Math.min(1, drone.spotlightAlpha + dt * 2.4);
      }

      if (drone.windTime >= 2.0) {
        drone.phase = "TRANSIT";
        drone.rotorBoost = 0;
      }
    } else if (drone.phase === "TRANSIT") {
      // Phase 3: Smooth acceleration toward target; bank up to ±16° proportional to vx
      drone.beamAlpha = Math.min(1, drone.beamAlpha + dt * 3.5);
      drone.spotlightAlpha = Math.min(1, drone.spotlightAlpha + dt * 2.8);
      const stiffness = 14;
      const damping = 2 * 0.72 * Math.sqrt(stiffness);
      const ax = stiffness * dx - damping * drone.vx;
      const ay = stiffness * dy - damping * drone.vy;
      drone.vx += ax * dt;
      drone.vy += ay * dt;
      drone.x += drone.vx * dt;
      drone.y += drone.vy * dt;
      drone.rotorBoost = Math.max(0, drone.rotorBoost - dt * 2);

      const maxPitch = (16 * Math.PI) / 180;
      desiredPitch = Math.max(-maxPitch, Math.min(maxPitch, drone.vx * 0.00068));

      if (dist < 85) {
        drone.phase = "SETTLING";
      }
    } else if (drone.phase === "SETTLING") {
      // Phase 4: Underdamped spring-damper (k = 28, c = 4.2)
      drone.beamAlpha = Math.min(1, drone.beamAlpha + dt * 3.5);
      drone.spotlightAlpha = Math.min(1, drone.spotlightAlpha + dt * 2.8);
      const k = 28;
      const c = 4.2;
      const ax = k * dx - c * drone.vx;
      const ay = k * dy - c * drone.vy;
      drone.vx += ax * dt;
      drone.vy += ay * dt;
      const dip = Math.min(1, speed / 220) * 18;
      drone.x += drone.vx * dt;
      drone.y += drone.vy * dt + dip * dt * 1.1;

      const maxPitch = (16 * Math.PI) / 180;
      desiredPitch = Math.max(-maxPitch, Math.min(maxPitch, ax * 0.00024 + drone.vx * 0.00038));

      if (dist < 4 && speed < 12) {
        drone.phase = "LOCKED";
        drone.holdTime = 0;
        drone.vx = 0;
        drone.vy = 0;
      }
    } else if (drone.phase === "LOCKED") {
      // Phase 5: Rock-steady GPS optical-flow micro-hold (< 0.6px and < 0.3°)
      drone.beamAlpha = Math.min(1, drone.beamAlpha + dt * 3.5);
      drone.spotlightAlpha = Math.min(1, drone.spotlightAlpha + dt * 2.8);
      drone.holdTime += dt;
      const microX = Math.sin(drone.holdTime * 1.8) * 0.45;
      const microY = Math.sin(drone.holdTime * 2.6) * 0.32;
      drone.x += ((drone.hoverX + microX) - drone.x) * Math.min(1, dt * 14);
      drone.y += ((drone.hoverY + microY) - drone.y) * Math.min(1, dt * 14);
      desiredPitch = Math.sin(drone.holdTime * 1.8) * ((0.2 * Math.PI) / 180);
    } else if (drone.phase === "RETURNING") {
      // Phase 6: Gently fade spotlight & fly smoothly back up into the lens centre
      const lens = getLensCenter();
      const rdx = lens.x - drone.x;
      const rdy = lens.y - drone.y;
      const rdist = Math.hypot(rdx, rdy);

      drone.beamAlpha = Math.max(0, drone.beamAlpha - dt * 2.6);
      drone.spotlightAlpha = Math.max(0, drone.spotlightAlpha - dt * 2.6);
      const stiffness = 16;
      const damping = 2 * 0.78 * Math.sqrt(stiffness);
      drone.vx += (stiffness * rdx - damping * drone.vx) * dt;
      drone.vy += (stiffness * rdy - damping * drone.vy) * dt;
      drone.x += drone.vx * dt;
      drone.y += drone.vy * dt;

      const maxPitch = (16 * Math.PI) / 180;
      desiredPitch = Math.max(-maxPitch, Math.min(maxPitch, drone.vx * 0.00068));

      if (rdist <= 18) {
        drone.phase = "DOCKING";
        drone.dockTime = 0;
        drone.dockStartX = drone.x;
        drone.dockStartY = drone.y;
        drone.dockStartScale = drone.scale;
        drone.flareX = lens.x;
        drone.flareY = lens.y;
        drone.lensFlash = 0.72;
        lensBox.classList.remove("drone-out");
      }
    } else if (drone.phase === "DOCKING") {
      // Phase 7: Scale down 1.0 -> 0.15 into lens center over 0.35s, then return to IDLE
      drone.dockTime += dt;
      drone.beamAlpha = Math.max(0, drone.beamAlpha - dt * 5);
      drone.spotlightAlpha = Math.max(0, drone.spotlightAlpha - dt * 5);
      const p = Math.min(1, drone.dockTime / 0.35);
      const ease = p * p;
      drone.x = drone.dockStartX + (drone.flareX - drone.dockStartX) * ease;
      drone.y = drone.dockStartY + (drone.flareY - drone.dockStartY) * ease;
      drone.scale = drone.dockStartScale + (0.15 - drone.dockStartScale) * ease;
      desiredPitch = 0;

      if (drone.dockTime >= 0.35) {
        drone.phase = "IDLE";
        drone.vx = 0;
        drone.vy = 0;
        drone.pitch = 0;
        drone.pitchVel = 0;
        drone.scale = 0.15;
        drone.rotorBoost = 0;
        drone.spotlightAlpha = 0;
        drone.reactionTimer = 0;
        drone.hasAcquiredTarget = false;
      }
    }

    // Smooth airframe pitch inertia
    const pk = drone.phase === "LOCKED" ? 28 : drone.phase === "EXIT_WIND_STABILIZE" ? 30 : 24;
    const pc = drone.phase === "SETTLING" ? 5.8 : drone.phase === "EXIT_WIND_STABILIZE" ? 6.2 : 9.2;
    const pitchAccel = pk * (desiredPitch - drone.pitch) - pc * drone.pitchVel;
    drone.pitchVel += pitchAccel * dt;
    drone.pitch += drone.pitchVel * dt;

    // Smoothly slew lightTargetX/Y toward acquired rippleX/Y (never instant snapping)
    if (drone.hasAcquiredTarget) {
      const slewRate = drone.phase === "EXIT_WIND_STABILIZE" ? 5.2 : 7.5;
      const slewAlpha = 1 - Math.exp(-slewRate * dt);
      drone.lightTargetX += (drone.rippleX - drone.lightTargetX) * slewAlpha;
      drone.lightTargetY += (drone.rippleY - drone.lightTargetY) * slewAlpha;
    }

    // 2-axis optical gimbal counter-stabilizes directly onto (lightTargetX, lightTargetY)
    const gx = drone.x;
    const gy = drone.y + 6 * drone.scale;
    const desiredGimbal = Math.atan2(drone.lightTargetY - gy, drone.lightTargetX - gx);
    drone.gimbalAngle += (desiredGimbal - drone.gimbalAngle) * Math.min(1, dt * 10);

    // Advance beam dust motes
    for (let i = 0; i < beamMotes.length; i++) {
      const m = beamMotes[i];
      m.t += m.speed * dt;
      if (m.t > 0.98) {
        m.t = 0.08 + Math.random() * 0.12;
        m.u = (Math.random() - 0.5) * 1.4;
      }
    }
  }

  function renderDroneLayer() {
    dctx.clearRect(0, 0, viewW, viewH);

    // Allow lens flare to finish fading cleanly even after entering IDLE
    if (drone.lensFlash > 0.01) {
      const fr = 120 * (1 - drone.lensFlash * 0.25);
      const fg = dctx.createRadialGradient(drone.flareX, drone.flareY, 2, drone.flareX, drone.flareY, fr);
      fg.addColorStop(0, `rgba(255, 255, 255, ${drone.lensFlash})`);
      fg.addColorStop(0.35, `rgba(245, 245, 242, ${drone.lensFlash * 0.42})`);
      fg.addColorStop(1, "rgba(245, 245, 242, 0)");
      dctx.fillStyle = fg;
      dctx.beginPath();
      dctx.arc(drone.flareX, drone.flareY, fr, 0, Math.PI * 2);
      dctx.fill();
    }

    if (drone.phase === "IDLE") return;

    // Volumetric spotlight cone & soft glassy water pool (gated by beamAlpha * spotlightAlpha)
    const activeBeamAlpha = drone.beamAlpha * drone.spotlightAlpha;
    if (activeBeamAlpha > 0.01) {
      const gx = drone.x;
      const gy = drone.y + 6 * drone.scale;
      const tx = drone.lightTargetX;
      const ty = drone.lightTargetY;
      const dirX = tx - gx;
      const dirY = ty - gy;
      const dist = Math.max(24, Math.hypot(dirX, dirY));
      const nx = -dirY / dist;
      const ny = dirX / dist;
      const endHalfW = Math.min(72, Math.max(38, dist * 0.34));

      const beamGrad = dctx.createLinearGradient(gx, gy, tx, ty);
      beamGrad.addColorStop(0, "rgba(245, 245, 242, 0.34)");
      beamGrad.addColorStop(0.55, "rgba(245, 245, 242, 0.09)");
      beamGrad.addColorStop(1, "rgba(245, 245, 242, 0.03)");

      dctx.save();
      dctx.globalAlpha = activeBeamAlpha;
      dctx.fillStyle = beamGrad;
      dctx.beginPath();
      dctx.moveTo(gx - nx * 2.5, gy - ny * 2.5);
      dctx.lineTo(gx + nx * 2.5, gy + ny * 2.5);
      dctx.lineTo(tx + nx * endHalfW, ty + ny * endHalfW * 0.25);
      dctx.lineTo(tx - nx * endHalfW, ty - ny * endHalfW * 0.25);
      dctx.closePath();
      dctx.fill();

      // Subtle dust motes inside beam cone
      dctx.fillStyle = "rgba(245, 245, 242, 0.45)";
      for (let i = 0; i < beamMotes.length; i++) {
        const m = beamMotes[i];
        const mx = gx + dirX * m.t + nx * (m.u * endHalfW * m.t * 0.7);
        const my = gy + dirY * m.t + ny * (m.u * endHalfW * m.t * 0.18);
        dctx.globalAlpha = activeBeamAlpha * (1 - Math.abs(m.t - 0.5) * 1.4) * 0.45;
        dctx.beginPath();
        dctx.arc(mx, my, m.size, 0, Math.PI * 2);
        dctx.fill();
      }

      // Soft glassy radial light pool on the water surface
      dctx.globalAlpha = activeBeamAlpha;
      const shimmer = water.moving ? 1 + Math.sin(drone.beaconTime * 18) * 0.06 : 1;
      const poolRX = endHalfW * 0.92 * shimmer;
      const poolRY = poolRX * 0.34;
      const poolGrad = dctx.createRadialGradient(tx, ty, 2, tx, ty, poolRX);
      poolGrad.addColorStop(0, "rgba(245, 245, 242, 0.26)");
      poolGrad.addColorStop(0.55, "rgba(245, 245, 242, 0.08)");
      poolGrad.addColorStop(1, "rgba(245, 245, 242, 0)");

      dctx.save();
      dctx.translate(tx, ty);
      dctx.scale(1, poolRY / poolRX);
      dctx.fillStyle = poolGrad;
      dctx.beginPath();
      dctx.arc(0, 0, poolRX, 0, Math.PI * 2);
      dctx.fill();
      dctx.restore();
      dctx.restore();
    }

    // Articulated Tactical Quadcopter
    dctx.save();
    dctx.translate(drone.x, drone.y);
    dctx.scale(drone.scale * 1.18, drone.scale * 1.18);
    dctx.rotate(drone.pitch);

    // Soft shadow underneath chassis
    dctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    dctx.beginPath();
    dctx.ellipse(0, 14, 18, 4.2, 0, 0, Math.PI * 2);
    dctx.fill();

    // Twin landing skids
    dctx.strokeStyle = "rgba(245, 245, 242, 0.48)";
    dctx.lineWidth = 1.4;
    dctx.beginPath();
    dctx.moveTo(-6, 4); dctx.lineTo(-9, 10.5);
    dctx.moveTo(-13.5, 10.5); dctx.lineTo(-4, 10.5);
    dctx.moveTo(6, 4); dctx.lineTo(9, 10.5);
    dctx.moveTo(4, 10.5); dctx.lineTo(13.5, 10.5);
    dctx.stroke();

    // 4 diagonal carbon arms
    const pods = [
      { x: -19, y: -7.5 },
      { x: 19, y: -7.5 },
      { x: -16, y: 2 },
      { x: 16, y: 2 }
    ];
    dctx.strokeStyle = "#d4d4cf";
    dctx.lineWidth = 2.2;
    pods.forEach(p => {
      dctx.beginPath();
      dctx.moveTo(p.x > 0 ? 5 : -5, 0);
      dctx.lineTo(p.x, p.y);
      dctx.stroke();
    });

    // 4 motor pods & fast-spinning motion-blurred rotor discs
    pods.forEach((p, idx) => {
      dctx.fillStyle = "#16161a";
      dctx.strokeStyle = "#f5f5f2";
      dctx.lineWidth = 1;
      dctx.beginPath();
      dctx.arc(p.x, p.y, 2.9, 0, Math.PI * 2);
      dctx.fill();
      dctx.stroke();

      dctx.save();
      dctx.translate(p.x, p.y - 2.3);
      const washAlpha = 0.14 + drone.rotorBoost * 0.22;
      const rimAlpha = 0.5 + drone.rotorBoost * 0.38;
      dctx.fillStyle = `rgba(245, 245, 242, ${washAlpha})`;
      dctx.strokeStyle = `rgba(245, 245, 242, ${rimAlpha})`;
      dctx.lineWidth = 0.8 + drone.rotorBoost * 0.45;
      dctx.beginPath();
      dctx.ellipse(0, 0, 11 + drone.rotorBoost * 1.4, 2.6, 0, 0, Math.PI * 2);
      dctx.fill();
      dctx.stroke();

      const spin = drone.rotorAngle * (idx % 2 === 0 ? 1 : -1) + idx * 1.1;
      const bx = Math.cos(spin) * (10.5 + drone.rotorBoost * 1.2);
      dctx.strokeStyle = "#f5f5f2";
      dctx.lineWidth = 1.45;
      dctx.beginPath();
      dctx.moveTo(-bx, 0);
      dctx.lineTo(bx, 0);
      dctx.stroke();
      dctx.restore();
    });

    // Chamfered dark-slate fuselage with bone-white rim highlights
    dctx.fillStyle = "#141418";
    dctx.strokeStyle = "#f5f5f2";
    dctx.lineWidth = 1.25;
    dctx.beginPath();
    dctx.moveTo(-11.5, -2);
    dctx.lineTo(-7.2, -5.8);
    dctx.lineTo(7.2, -5.8);
    dctx.lineTo(11.5, -2);
    dctx.lineTo(9.2, 4.2);
    dctx.lineTo(-9.2, 4.2);
    dctx.closePath();
    dctx.fill();
    dctx.stroke();

    dctx.strokeStyle = "rgba(245, 245, 242, 0.55)";
    dctx.lineWidth = 1;
    dctx.beginPath();
    dctx.moveTo(-5.2, -3.6);
    dctx.lineTo(5.2, -3.6);
    dctx.stroke();

    // Rear status LEDs: pulsing slate in flight/settling, steady bright bone-white when LOCKED
    if (drone.phase === "LOCKED") {
      dctx.fillStyle = "#f5f5f2";
      dctx.fillRect(-9.5, 0, 2.3, 1.7);
      dctx.fillRect(7.3, 0, 2.3, 1.7);
    } else {
      const pulse = Math.sin(drone.beaconTime * 11) > 0 ? 0.68 : 0.16;
      dctx.fillStyle = `rgba(148, 152, 158, ${pulse})`;
      dctx.fillRect(-9.5, 0, 2.3, 1.7);
      dctx.fillRect(7.3, 0, 2.3, 1.7);
    }

    // Underslung 2-axis optical gimbal camera pod
    dctx.save();
    dctx.translate(0, 6);
    dctx.rotate(drone.gimbalAngle - drone.pitch);
    dctx.fillStyle = "#0a0a0c";
    dctx.strokeStyle = "#f5f5f2";
    dctx.lineWidth = 1;
    dctx.beginPath();
    dctx.arc(0, 0, 3.6, 0, Math.PI * 2);
    dctx.fill();
    dctx.stroke();
    dctx.fillStyle = "#f5f5f2";
    dctx.beginPath();
    dctx.arc(2.6, 0, 1.4, 0, Math.PI * 2);
    dctx.fill();
    dctx.restore();

    dctx.restore();
  }

  // Spotlight pool handed to the water shader in client px
  function shareLight() {
    const a = drone.beamAlpha * drone.spotlightAlpha;
    if (drone.phase === "IDLE" || a <= 0.01) { water.light = null; return; }
    const h = hero.getBoundingClientRect();
    const dist = Math.max(24, Math.hypot(drone.lightTargetX - drone.x, drone.lightTargetY - drone.y - 6 * drone.scale));
    water.light = { x: drone.lightTargetX + h.left, y: drone.lightTargetY + h.top, r: Math.min(72, Math.max(38, dist * 0.34)), a };
  }

  // Loop runs only while the drone is out (or its lens flash is fading) and the hero is on screen
  let running = false, lastTime = 0, onScreen = true;
  function tick(now) {
    if (!running) return;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    updateDrone(dt);
    renderDroneLayer();
    shareLight();
    if ((drone.phase === "IDLE" && drone.lensFlash <= 0.01) || !onScreen) {
      if (drone.phase === "IDLE") dctx.clearRect(0, 0, viewW, viewH);
      running = false;
      return;
    }
    requestAnimationFrame(tick);
  }
  function wake() {
    if (running || !onScreen) return;
    running = true;
    lastTime = performance.now();
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      onScreen = entries[0].isIntersecting;
      if (onScreen && drone.phase !== "IDLE") wake();
    }).observe(hero);
  }

  // A tap (not a scroll) on the picture launches or redirects the drone; a tap on the lens calls it back.
  // Listens on the whole page because the top bar lies over the lens; links and buttons keep working as before.
  document.addEventListener('click', e => {
    if (document.body.classList.contains('splash-active')) return;
    if (e.target.closest && e.target.closest('a, button, input, label')) return;
    resize();
    const h = hero.getBoundingClientRect();
    const x = e.clientX - h.left, y = e.clientY - h.top;
    const lens = getLensCenter();
    if (Math.hypot(x - lens.x, y - lens.y) <= lens.radius + 8) {
      if (drone.phase === "IDLE") twitchLensIris();
      else recallDrone();
      return;
    }
    if (!hero.contains(e.target)) return;
    commandDrone(x, y);
    wake();
  });
  window.addEventListener('resize', () => { viewW = 0; resize(); });
  resize();
})();
