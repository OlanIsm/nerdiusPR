const tests = [
  {
    id: "smoke",
    title: "Smoke",
    detail: "Basic flow check with 5 VU",
    avatar: "assets/character/Profiles/Hannah profile.webp",
    avatarAlt: "Hannah"
  },
  {
    id: "floor",
    title: "Floor",
    detail: "Baseline latency with 1 VU",
    avatar: "assets/character/Profiles/Nerd profile.webp",
    avatarAlt: "Nerd"
  },
  {
    id: "stress",
    title: "Stress",
    detail: "Probe from 900 to 2,000 VU",
    avatar: "assets/character/Profiles/Snarger profile.webp",
    avatarAlt: "Snarger"
  },
  {
    id: "load",
    title: "Load",
    detail: "750 VU for 30 minutes",
    avatar: "assets/character/Profiles/Olan profile.webp",
    avatarAlt: "Olan"
  },
  {
    id: "soak",
    title: "Soak",
    detail: "750 VU for 3 hours",
    avatar: "assets/character/mc.webp",
    avatarAlt: "MC"
  },
  {
    id: "spike",
    title: "Spike",
    detail: "Surge from 500 to 2,000 VU",
    avatar: "assets/character/soda.png",
    avatarAlt: "Soda"
  }
];

const list = document.querySelector("#report-list");
const statusEl = document.querySelector("#version-status");
const versions = document.querySelector(".segmented");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function chevronIcon() {
  return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m10 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function showReports() {
  const version = versions.querySelector("input:checked").value;
  const available = window.nerdiusReports?.[version] ?? {};

  list.replaceChildren(
    ...tests.map(({ id, title, detail, avatar, avatarAlt }) => {
      const report = available[id];
      const item = document.createElement("li");
      const row = document.createElement(report ? "a" : "div");
      const action =
        report?.format === "collection"
          ? "View all runs"
          : report
            ? "View chart"
            : "Pending";

      row.className = report ? "report-row" : "report-row pending";
      row.innerHTML = `<span class="test-icon"><img src="${avatar}" alt="${avatarAlt}" loading="eager"></span>
        <span class="test-info"><span class="test-name">${title}</span><span class="test-meta">${detail}</span></span>
        <span class="report-action">${action}${report ? chevronIcon() : ""}</span>`;

      if (report) {
        row.href = report.url;
        row.setAttribute("aria-label", `${title} ${version}, ${action.toLowerCase()}`);
      }

      item.append(row);
      return item;
    })
  );

  const count = Object.keys(available).length;
  const label = version === "before" ? "Before optimization" : "After optimization";
  statusEl.textContent = `${label} · ${count} of ${tests.length} reports available`;
}

versions.addEventListener("change", () => {
  history.replaceState(null, "", `#${versions.querySelector("input:checked").value}`);
  showReports();
  list.classList.add("updated");
});

function restoreVersion() {
  const version = location.hash.slice(1);
  if (version === "before" || version === "after") {
    versions.querySelector(`input[value="${version}"]`).checked = true;
  }
  showReports();
}

window.addEventListener("pageshow", restoreVersion);
window.addEventListener("hashchange", restoreVersion);
restoreVersion();

/* ---------- Asset Preloader with Nerdius Logo Progress Bar ---------- */
function preloadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function initLoaderAndHero() {
  const loader = document.querySelector("#loader");
  const loaderLogo = document.querySelector("#loader-logo");
  const loaderPercent = document.querySelector("#loader-percent");
  const loaderText = document.querySelector("#loader-text");

  document.body.classList.add("is-loading");

  // Ensure the Nerdius logo itself is decoded first so the progress bar is visible right away
  await preloadImage("assets/nerdius_title.png");

  const parallaxUrls = Array.from(
    { length: 10 },
    (_, i) => `assets/volcanoes%20parallax/compressed/${i + 1}.webp`
  );
  const avatarUrls = tests.map((t) => t.avatar);
  const spriteUrl = "assets/character/mc-walk/spritesheet.webp";
  const uiUrls = [
    "assets/icon/pdf.webp",
    "assets/icon/Plank%20bar.webp",
    "assets/icon/header%20plank.webp"
  ];

  const allAssets = [...parallaxUrls, spriteUrl, ...avatarUrls, ...uiUrls];
  const totalTasks = allAssets.length + 1; // +1 for document.fonts.ready
  let completedTasks = 0;
  let targetProgress = 0;
  let displayedProgress = 0;

  const updateTarget = () => {
    completedTasks += 1;
    targetProgress = Math.min(100, Math.round((completedTasks / totalTasks) * 100));
  };

  const assetPromises = allAssets.map((url) =>
    preloadImage(url).then((result) => {
      updateTarget();
      return result;
    })
  );

  const fontsPromise = (document.fonts?.ready ?? Promise.resolve()).then(() => {
    updateTarget();
  });

  const minDisplayMs = reducedMotion ? 150 : 650;
  const startTime = performance.now();

  let mcSprite = null;
  let allDone = false;

  Promise.all([...assetPromises, fontsPromise]).then((results) => {
    mcSprite = results[parallaxUrls.length];
    allDone = true;
  });

  function stepLoader(now) {
    const elapsed = now - startTime;
    const timeCap = Math.min(100, (elapsed / minDisplayMs) * 100);
    const goal = allDone ? Math.min(100, timeCap) : Math.min(targetProgress, timeCap);

    displayedProgress += (goal - displayedProgress) * 0.22;
    if (Math.abs(goal - displayedProgress) < 0.4) {
      displayedProgress = goal;
    }

    const rounded = Math.round(displayedProgress);
    loaderLogo.style.setProperty("--progress", `${displayedProgress.toFixed(1)}%`);
    loaderPercent.textContent = `${rounded}%`;

    if (allDone && elapsed >= minDisplayMs && rounded >= 100) {
      loaderText.textContent = "Ready!";
      startHeroMotion(mcSprite);
      setTimeout(() => {
        loader.classList.add("is-done");
        document.body.classList.remove("is-loading");
      }, 180);
      return;
    }

    requestAnimationFrame(stepLoader);
  }

  requestAnimationFrame(stepLoader);
}

/* ---------- Volcano Parallax + MC Walking Left ---------- */
function startHeroMotion(spriteImg) {
  const layers = Array.from(document.querySelectorAll(".parallax-layer"));
  const canvas = document.querySelector("#mc-walk");
  const ctx = canvas?.getContext("2d");

  // mc-walk/spritesheet.webp: 8 frames of 384x384 with 8px padding (stride 392px)
  const frameCount = 8;
  const frameSize = 384;
  const stride = 392;
  const offset = 8;
  const frameDurationMs = 90; // ~11 fps

  const drawFrame = (index) => {
    if (!ctx || !spriteImg) return;
    const sx = offset + index * stride;
    ctx.clearRect(0, 0, frameSize, frameSize);
    ctx.drawImage(spriteImg, sx, offset, frameSize, frameSize, 0, 0, frameSize, frameSize);
  };

  drawFrame(0);
  if (reducedMotion) return;

  let start = null;
  let lastFrame = -1;

  function tick(now) {
    if (start === null) start = now;
    const elapsedSec = (now - start) / 1000;

    // Scroll layers to the right (+x) so MC (flipped left) appears to walk left
    for (const layer of layers) {
      const speed = Number(layer.dataset.speed) || 0;
      if (!speed) continue;
      const posX = (elapsedSec * speed) % 2048;
      layer.style.backgroundPosition = `${posX.toFixed(1)}px 100%`;
    }

    const frameIndex = Math.floor((now - start) / frameDurationMs) % frameCount;
    if (frameIndex !== lastFrame) {
      lastFrame = frameIndex;
      drawFrame(frameIndex);
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

initLoaderAndHero();
