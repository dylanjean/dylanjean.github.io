// ─── Main entry: renderer, camera path, scroll-driven flight, HUD cards ───

(function () {
  const canvas = document.getElementById("webgl");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070d);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    600
  );

  // Lighting: hemisphere for ambient sky/ground bounce + key directional
  const hemi = new THREE.HemisphereLight(0x8899bb, 0x223344, 0.9);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(40, 80, 30);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x4cc9f0, 0.6);
  rim.position.set(-50, 20, -60);
  scene.add(rim);

  // Starfield backdrop
  const starGeom = new THREE.BufferGeometry();
  const starCount = 1200;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 250 + Math.random() * 200;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    starPositions[i * 3 + 2] = r * Math.cos(phi);
  }
  starGeom.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.8, sizeAttenuation: true });
  const stars = new THREE.Points(starGeom, starMat);
  scene.add(stars);

  // Build the world (islands + camera path)
  const world = new WorldBuilder(scene);

  // ─── Scroll-driven camera flight ───
  // Total scroll = document height minus viewport; progress 0→1 maps to spline t 0→1
  let scrollProgress = 0;
  let targetProgress = 0;

  function updateScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    targetProgress = maxScroll > 0 ? scrollTop / maxScroll : 0;
  }

  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ─── HUD: chapter label + progress rail + floating cards ───
  const chapterLabel = document.getElementById("chapter-label");
  const progressFill = document.getElementById("progress-fill");
  const cardsContainer = document.getElementById("cards");
  const scrollHint = document.getElementById("scroll-hint");

  // Build one card per chapter
  CHAPTERS.forEach((ch, i) => {
    const card = document.createElement("div");
    card.className = "card";
    card.id = `card-${ch.id}`;

    let html = `<div class="kicker">${ch.kicker}</div>`;
    html += `<h2>${ch.title}</h2>`;
    html += `<div class="period">${ch.period}</div>`;

    if (ch.contact) {
      html += `<div class="links">
        <a href="mailto:dylanjean@gmail.com">Email</a>
        <a href="https://linkedin.com/in/dylan-leon-jean" target="_blank">LinkedIn</a>
        <a href="https://github.com/dylanjean" target="_blank">GitHub</a>
      </div>`;
    } else if (ch.bullets.length) {
      html += "<ul>";
      ch.bullets.forEach((b) => (html += `<li>${b}</li>`));
      html += "</ul>";
    }

    if (ch.stats.length) {
      html += '<div class="stat-row">';
      ch.stats.forEach((s) => {
        html += `<div class="stat"><div class="num">${s.num}</div><div class="lbl">${s.lbl}</div></div>`;
      });
      html += "</div>";
    }

    card.innerHTML = html;
    cardsContainer.appendChild(card);
  });

  let activeCard = null;

  function updateHUD(progress) {
    // Which chapter is active? Map progress to chapter index
    const chapterIndex = Math.floor(progress * CHAPTERS.length);
    const clamped = Math.min(chapterIndex, CHAPTERS.length - 1);
    const ch = CHAPTERS[clamped];

    chapterLabel.textContent = ch.kicker;
    progressFill.style.height = `${progress * 100}%`;

    // Show only the active chapter's card
    if (activeCard) activeCard.classList.remove("visible");
    const newCard = document.getElementById(`card-${ch.id}`);
    if (newCard) {
      newCard.classList.add("visible");
      activeCard = newCard;
    }

    // Hide scroll hint after first scroll
    if (progress > 0.02) scrollHint.classList.add("hidden");
  }

  // ─── Animate: smooth camera flight + subtle island rotation ───
  let time = 0;
  const smoothLook = new THREE.Vector3(0, 10, 0);

  // Island world positions (matches WorldBuilder layout)
  const ISLAND_POS = [
    { x: 0, y: 0, z: 0 },
    { x: -60, y: 8, z: -40 },
    { x: -30, y: 14, z: -90 },
    { x: 30, y: 20, z: -130 },
    { x: 70, y: 26, z: -180 },
    { x: 40, y: 32, z: -240 },
    { x: -20, y: 24, z: -280 },
    { x: -60, y: 18, z: -320 },
    { x: 0, y: 12, z: -370 },
  ];

  function animate() {
    requestAnimationFrame(animate);

    // Smooth interpolation toward target scroll position
    scrollProgress += (targetProgress - scrollProgress) * 0.08;

    const t = scrollProgress;

    // Camera position: fly along the spline
    const pos = world.cameraPath.getPointAt(t);
    camera.position.copy(pos);

    // Look target: always look at the current chapter's island center
    // so each island is framed as we arrive
    const chapterF = t * (CHAPTERS.length - 1); // 0 .. N-1 continuous
    const idx = Math.min(Math.floor(chapterF), CHAPTERS.length - 1);
    const cur = ISLAND_POS[idx];
    const islandLook = new THREE.Vector3(cur.x, cur.y + 10, cur.z);

    // Smooth the look target to avoid snap when chapter changes
    smoothLook.lerp(islandLook, 0.06);
    camera.lookAt(smoothLook);

    // Subtle camera sway for cinematic feel
    time += 0.005;
    camera.position.x += Math.sin(time) * 0.5;
    camera.position.y += Math.cos(time * 0.7) * 0.3;

    // Slowly rotate islands for life
    world.islands.forEach((island, i) => {
      island.rotation.y += 0.0003 * (i % 2 === 0 ? 1 : -1);
    });

    // Twinkling stars
    starMat.opacity = 0.6 + Math.sin(time * 2) * 0.2;

    updateHUD(scrollProgress);
    renderer.render(scene, camera);
  }

  animate();

  // Initialize scroll position
  updateScroll();
})();