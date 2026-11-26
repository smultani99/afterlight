const tau = Math.PI * 2;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const destinations = [
  { key: 'builds', label: 'Builds', angle: -0.38, height: -0.14 },
  { key: 'stills', label: 'Stills', angle: -2.47, height: 0.22 },
  { key: 'about', label: 'About', angle: 1.71, height: 0.04 }
];

function onSphere(angle, height) {
  const circle = Math.sqrt(1 - height * height);
  return [Math.sin(angle) * circle, height, Math.cos(angle) * circle];
}

export function mountOrb(stage, openDestination, motion) {
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const points = stage.querySelector('.orb-points');
  const markers = destinations.map(destination => {
    const button = document.createElement('button');
    button.className = 'orb-point';
    button.type = 'button';
    button.textContent = destination.label;
    button.addEventListener('click', () => openDestination(destination.key));
    points.append(button);
    return { ...destination, button };
  });

  let width = 0;
  let height = 0;
  let yaw = 0;
  let pitch = 0.12;
  let goalYaw = 0;
  let goalPitch = pitch;
  let drag = null;
  let request = 0;
  let turn = 0;

  function project([x, y, z], radius) {
    const rotatedX = x * Math.cos(yaw) + z * Math.sin(yaw);
    const planeZ = z * Math.cos(yaw) - x * Math.sin(yaw);
    const rotatedY = y * Math.cos(pitch) - planeZ * Math.sin(pitch);
    const depth = y * Math.sin(pitch) + planeZ * Math.cos(pitch);
    const scale = 2.9 / (2.9 - depth * 0.33);
    return [width / 2 + rotatedX * radius * scale, height / 2 + rotatedY * radius * scale, depth];
  }

  function drawRing(samples, radius, back = false) {
    ctx.beginPath();
    let connected = false;
    for (const sample of samples) {
      const [x, y, z] = project(sample, radius);
      if ((z >= 0) === back) {
        connected = false;
      } else {
        if (connected) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
        connected = true;
      }
    }
    ctx.stroke();
  }

  const sample = fn => Array.from({ length: 81 }, (_, i) => fn(tau * i / 80));
  const longitudes = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI;
    return sample(t => [Math.cos(t) * Math.cos(a), Math.sin(t), Math.cos(t) * Math.sin(a)]);
  });
  const latitudes = [-0.76, -0.5, -0.25, 0, 0.25, 0.5, 0.76].map(y => sample(t => onSphere(t, y)));
  const wireframe = [...longitudes, ...latitudes];
  const orbit = sample(t => [
    Math.sin(t) * 1.19,
    Math.cos(t) * 0.33 + Math.sin(t) * 0.2,
    Math.cos(t) * 1.02
  ]);
  const stars = Array.from({ length: 92 }, (_, i) => {
    const y = (i / 91) * 2 - 1;
    return onSphere(i * 2.39996, y);
  });

  function draw() {
    request = 0;
    if (!width || !height) return;
    const factor = motion.matches ? 1 : 0.22;
    yaw += (goalYaw - yaw) * factor;
    pitch += (goalPitch - pitch) * factor;
    ctx.clearRect(0, 0, width, height);
    const radius = Math.min(width, height) * 0.323;
    const x = width / 2;
    const y = height / 2;
    const glass = ctx.createRadialGradient(x + radius * 0.2, y - radius * 0.26, 0, x, y, radius * 1.03);
    glass.addColorStop(0, '#fff1dd62');
    glass.addColorStop(0.19, '#f3a2713b');
    glass.addColorStop(0.56, '#a34d5d27');
    glass.addColorStop(0.87, '#211a2a90');
    glass.addColorStop(1, '#e49e7659');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.arc(x, y, radius * 1.03, 0, tau);
    ctx.fill();
    ctx.strokeStyle = '#ffc19762';
    ctx.lineWidth = 1.15;
    ctx.stroke();
    ctx.lineWidth = 0.75;
    for (const [back, color] of [[true, '#e7988031'], [false, '#ffc3a462']]) {
      ctx.strokeStyle = color;
      for (const ring of wireframe) drawRing(ring, radius, back);
    }
    ctx.strokeStyle = '#f2ba9095';
    ctx.lineWidth = 1.3;
    drawRing(orbit, radius);
    ctx.strokeStyle = '#f2ba903c';
    drawRing(orbit, radius, true);
    for (let i = 0; i < stars.length; i += 1) {
      const [sx, sy, z] = project(stars[i], radius * 0.86);
      if (z < -0.2) continue;
      ctx.fillStyle = i % 7 === 0 ? '#fff0c8' : '#ffbb8594';
      ctx.beginPath();
      ctx.arc(sx, sy, i % 7 === 0 ? 1.5 : 0.75, 0, tau);
      ctx.fill();
    }
    for (const { angle, height: latitude, button } of markers) {
      const [sx, sy, z] = project(onSphere(angle, latitude), radius);
      const hidden = z < -0.08;
      if (hidden && document.activeElement === button) stage.querySelector('#spin').focus();
      button.hidden = hidden;
      button.style.translate = `calc(${sx}px - 50%) calc(${sy}px - 50%)`;
      button.style.opacity = clamp((z + 0.12) * 1.8, 0.42, 1);
      button.style.zIndex = String(Math.round(100 + z * 10));
    }
    if (Math.abs(goalYaw - yaw) + Math.abs(goalPitch - pitch) > 0.001) redraw();
  }

  function redraw() {
    if (!request) request = requestAnimationFrame(draw);
  }

  new ResizeObserver(([entry]) => {
    ({ width, height } = entry.contentRect);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }).observe(stage);

  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: goalYaw, pitch: goalPitch };
    stage.setPointerCapture(event.pointerId);
    stage.classList.add('dragging');
  });
  stage.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    goalYaw = drag.yaw + (event.clientX - drag.x) * 0.009;
    goalPitch = clamp(drag.pitch + (event.clientY - drag.y) * 0.006, -0.7, 0.7);
    redraw();
  });
  stage.addEventListener('lostpointercapture', () => {
    drag = null;
    stage.classList.remove('dragging');
  });

  stage.querySelector('#spin').addEventListener('click', () => {
    const nearest = destinations.reduce((best, point, index) =>
      Math.cos(point.angle + goalYaw) > Math.cos(destinations[best].angle + goalYaw) ? index : best, turn);
    turn = (nearest + 1) % destinations.length;
    const delta = -destinations[turn].angle - goalYaw;
    goalYaw += Math.atan2(Math.sin(delta), Math.cos(delta));
    goalPitch = 0;
    redraw();
  });
}
