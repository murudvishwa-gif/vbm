// ============================================================
// CUSTOM CURSOR
// ============================================================
const cursor = document.getElementById('cursor');
const cursorRing = document.getElementById('cursorRing');
let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});

(function movRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top  = ringY + 'px';
  requestAnimationFrame(movRing);
})();

document.querySelectorAll('a, button, .service-card, .feature-card, .testi-card, .price-card, .partner-logo').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(2)';
    cursorRing.style.width  = '60px';
    cursorRing.style.height = '60px';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(1)';
    cursorRing.style.width  = '36px';
    cursorRing.style.height = '36px';
  });
});

// ============================================================
// PARTICLE CANVAS
// ============================================================
const pCanvas = document.getElementById('particle-canvas');
const pCtx    = pCanvas.getContext('2d');
let particles = [];

function resizeParticleCanvas() {
  pCanvas.width  = pCanvas.offsetWidth;
  pCanvas.height = pCanvas.offsetHeight;
}

function initParticles() {
  particles = [];
  const count = Math.floor((pCanvas.width * pCanvas.height) / 10000);
  for (let i = 0; i < count; i++) {
    particles.push({
      x:      Math.random() * pCanvas.width,
      y:      Math.random() * pCanvas.height,
      size:   Math.random() * 1.5 + 0.3,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: (Math.random() - 0.5) * 0.4,
      opacity: Math.random() * 0.5 + 0.1,
      color:  Math.random() > 0.7 ? '#00eeff' : '#00ff9f'
    });
  }
}

function animateParticles() {
  pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);

  particles.forEach((p, i) => {
    p.x += p.speedX;
    p.y += p.speedY;

    if (p.x < 0 || p.x > pCanvas.width)  p.speedX *= -1;
    if (p.y < 0 || p.y > pCanvas.height) p.speedY *= -1;

    pCtx.beginPath();
    pCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    pCtx.fillStyle   = p.color;
    pCtx.globalAlpha = p.opacity;
    pCtx.fill();
    pCtx.globalAlpha = 1;

    // Draw connections
    for (let j = i + 1; j < particles.length; j++) {
      const q    = particles[j];
      const dist = Math.hypot(p.x - q.x, p.y - q.y);
      if (dist < 120) {
        pCtx.beginPath();
        pCtx.moveTo(p.x, p.y);
        pCtx.lineTo(q.x, q.y);
        pCtx.strokeStyle = '#00ff9f';
        pCtx.globalAlpha = (1 - dist / 120) * 0.15;
        pCtx.lineWidth   = 0.5;
        pCtx.stroke();
        pCtx.globalAlpha = 1;
      }
    }
  });

  requestAnimationFrame(animateParticles);
}

resizeParticleCanvas();
initParticles();
animateParticles();
window.addEventListener('resize', () => { resizeParticleCanvas(); initParticles(); });

// ============================================================
// TICKER
// ============================================================
const tickerEvents = [
  { color: 'dot-red',   text: '⚡ DDoS attack detected — 2.1M rps — origin: RU — AUTO-BLOCKED' },
  { color: 'dot-amber', text: '⚠ Credential stuffing attempt — 14K accounts targeted — MITIGATED' },
  { color: 'dot-green', text: '✓ SQL injection attempt blocked — src: 203.0.113.42 — NEUTRALIZED' },
  { color: 'dot-red',   text: '⚡ Zero-day exploit signature matched — CVE-2025-4821 — QUARANTINED' },
  { color: 'dot-amber', text: '⚠ Lateral movement detected — endpoint: WS-042 — ISOLATED' },
  { color: 'dot-green', text: '✓ Phishing campaign blocked — 847 malicious URLs — SINKHOLES ACTIVE' },
  { color: 'dot-red',   text: '⚡ Ransomware behavior detected — ENDPOINT LOCKED — IR ACTIVATED' },
  { color: 'dot-amber', text: '⚠ Data exfiltration pattern — 4.2GB outbound anomaly — BLOCKED' },
  { color: 'dot-green', text: '✓ Port scan neutralized — 65,535 ports probed — src: 198.51.100.7' },
  { color: 'dot-amber', text: '⚠ Privilege escalation attempt — user: svc_acct22 — REVOKED' },
];

const track = document.getElementById('tickerTrack');
[...tickerEvents, ...tickerEvents].forEach(ev => {
  const el = document.createElement('span');
  el.className = 'ticker-item';
  el.innerHTML = `<span class="status-dot ${ev.color}"></span>${ev.text}`;
  track.appendChild(el);
});

// ============================================================
// THREAT MAP CANVAS
// ============================================================
const mapCanvas = document.getElementById('map-canvas');
const mapCtx    = mapCanvas.getContext('2d');
let attackLines  = [];
const threatColors = ['#ff2d55', '#ffb800', '#00ff9f'];

function resizeMap() {
  mapCanvas.width  = mapCanvas.offsetWidth;
  mapCanvas.height = mapCanvas.offsetHeight;
}

function spawnAttack() {
  const color = threatColors[Math.floor(Math.random() * threatColors.length)];
  const sx = Math.random() * mapCanvas.width;
  const sy = Math.random() * mapCanvas.height;
  const ex = Math.random() * mapCanvas.width;
  const ey = Math.random() * mapCanvas.height;
  attackLines.push({
    sx, sy, ex, ey,
    progress: 0,
    color,
    speed: 0.008 + Math.random() * 0.015,
    trail: []
  });
}

let worldDotCache = null;
function getWorldDotCanvas() {
  if (worldDotCache) return worldDotCache;

  worldDotCache         = document.createElement('canvas');
  worldDotCache.width   = mapCanvas.width;
  worldDotCache.height  = mapCanvas.height;
  const c               = worldDotCache.getContext('2d');
  const dotCols = 70, dotRows = 30;
  const cw      = worldDotCache.width  / dotCols;
  const ch      = worldDotCache.height / dotRows;
  const seed    = (x, y) => ((x * 9301 + y * 49297 + 233280) % 233280) / 233280;

  for (let r = 0; r < dotRows; r++) {
    for (let co = 0; co < dotCols; co++) {
      if (seed(co, r) < 0.42) {
        c.beginPath();
        c.arc(co * cw + cw / 2, r * ch + ch / 2, 1.2, 0, Math.PI * 2);
        c.fillStyle = 'rgba(0,255,159,0.15)';
        c.fill();
      }
    }
  }
  return worldDotCache;
}

function animateMap() {
  mapCtx.clearRect(0, 0, mapCanvas.width, mapCanvas.height);
  mapCtx.drawImage(getWorldDotCanvas(), 0, 0);

  if (Math.random() < 0.04) spawnAttack();

  attackLines = attackLines.filter(l => l.progress <= 1.1);
  attackLines.forEach(l => {
    l.progress += l.speed;
    const t = Math.min(l.progress, 1);

    // Quadratic bezier curve
    const midX = (l.sx + l.ex) / 2;
    const midY = Math.min(l.sy, l.ey) - 60;
    const qx   = l.sx + 2 * t * (midX - l.sx) + t * t * (l.ex - 2 * midX + l.sx);
    const qy   = l.sy + 2 * t * (midY - l.sy) + t * t * (l.ey - 2 * midY + l.sy);

    l.trail.push({ x: qx, y: qy });
    if (l.trail.length > 20) l.trail.shift();

    if (l.trail.length > 1) {
      mapCtx.beginPath();
      mapCtx.moveTo(l.trail[0].x, l.trail[0].y);
      l.trail.forEach(pt => mapCtx.lineTo(pt.x, pt.y));
      mapCtx.strokeStyle  = l.color;
      mapCtx.lineWidth    = 1.5;
      mapCtx.globalAlpha  = 0.7;
      mapCtx.shadowBlur   = 6;
      mapCtx.shadowColor  = l.color;
      mapCtx.stroke();
      mapCtx.shadowBlur   = 0;
      mapCtx.globalAlpha  = 1;
    }

    // Head dot
    mapCtx.beginPath();
    mapCtx.arc(qx, qy, 3, 0, Math.PI * 2);
    mapCtx.fillStyle   = l.color;
    mapCtx.shadowBlur  = 10;
    mapCtx.shadowColor = l.color;
    mapCtx.fill();
    mapCtx.shadowBlur  = 0;

    // Impact ripple
    if (l.progress >= 1) {
      const radius = (l.progress - 1) * 40;
      mapCtx.beginPath();
      mapCtx.arc(l.ex, l.ey, radius, 0, Math.PI * 2);
      mapCtx.strokeStyle  = l.color;
      mapCtx.globalAlpha  = Math.max(0, 1 - (l.progress - 1));
      mapCtx.lineWidth    = 1;
      mapCtx.stroke();
      mapCtx.globalAlpha  = 1;
    }
  });

  requestAnimationFrame(animateMap);
}

resizeMap();
animateMap();

// ============================================================
// SCROLL REVEAL
// ============================================================
const reveals  = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12 });
reveals.forEach(el => revealObs.observe(el));

const steps   = document.querySelectorAll('.step');
const stepObs = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.2 });
steps.forEach(el => stepObs.observe(el));

// ============================================================
// LIVE TERMINAL
// ============================================================
const termLines  = document.getElementById('liveTerminalLines');
const liveEvents = [
  '<span class="t-ok">[+]</span> <span class="t-dim">11:42:07</span> Analyzing 148,327 events/sec — nominal',
  '<span class="t-warn">[!]</span> <span class="t-dim">11:42:09</span> Anomaly detected — user: admin@corp.com — unusual login time',
  '<span class="t-ok">[+]</span> <span class="t-dim">11:42:09</span> Adaptive MFA challenge issued — pending verification',
  '<span class="t-ok">[+]</span> <span class="t-dim">11:42:11</span> Threat signature match — Cobalt Strike beacon — C2: 45.33.32.156',
  '<span class="t-err">[✗]</span> <span class="t-dim">11:42:11</span> BLOCKING C2 traffic — firewall rule 9921 activated',
  '<span class="t-ok">[+]</span> <span class="t-dim">11:42:12</span> Playbook PB-044 triggered — host WS-031 isolated from network',
  '<span class="t-ok">[+]</span> <span class="t-dim">11:42:14</span> Memory dump collected — artifact ID: ART-20250603-0442',
  '<span class="t-warn">[!]</span> <span class="t-dim">11:42:16</span> Lateral movement attempt — src: WS-031 → dst: DC-01 — BLOCKED',
  '<span class="t-ok">[+]</span> <span class="t-dim">11:42:17</span> IR ticket #INC-4821 created — P1 — SOC analyst paged',
  '<span class="t-ok">[+]</span> <span class="t-dim">11:42:20</span> Threat contained — scope: 1 endpoint — blast radius: minimal',
  '<span class="t-ok">[✓]</span> <span class="t-dim">11:42:21</span> All clear — resuming normal monitoring cadence',
  '<span class="t-ok">[+]</span> <span class="t-dim">11:42:23</span> Scanning 3,401 endpoints — 0 critical alerts active',
];

let lineIdx = 0;
function addTerminalLine() {
  if (lineIdx < liveEvents.length) {
    const span       = document.createElement('span');
    span.className   = 't-line';
    span.innerHTML   = liveEvents[lineIdx];
    termLines.appendChild(span);
    lineIdx++;
    setTimeout(addTerminalLine, 900 + Math.random() * 600);
  } else {
    setTimeout(() => {
      termLines.innerHTML = '';
      lineIdx = 0;
      addTerminalLine();
    }, 3000);
  }
}

// Start terminal when visible
const termObs = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) { addTerminalLine(); termObs.disconnect(); }
}, { threshold: 0.3 });
termObs.observe(document.getElementById('terminal'));

// ============================================================
// CTA FORM
// ============================================================
function handleCtaSubmit() {
  const email = document.getElementById('ctaEmail').value;
  if (!email || !email.includes('@')) {
    document.getElementById('ctaEmail').style.borderColor = '#ff2d55';
    return;
  }
  document.querySelector('.cta-submit').textContent = 'Deploying...';
  setTimeout(() => {
    document.querySelector('.cta-form').innerHTML =
      '<div style="font-family:var(--font-mono);font-size:0.9rem;color:var(--neon-green);letter-spacing:2px;padding:1rem;border:1px solid rgba(0,255,159,0.3);text-align:center;">[✓] DEPLOYMENT INITIATED — Check your inbox for access credentials</div>';
  }, 1200);
}

// ============================================================
// NAV ACTIVE LINK
// ============================================================
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');
const navObs   = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(l => {
        l.style.color = l.getAttribute('href') === '#' + e.target.id
          ? 'var(--neon-green)' : '';
      });
    }
  });
}, { threshold: 0.4 });
sections.forEach(s => navObs.observe(s));