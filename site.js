/* Add your photo to dist/ and enter its filename. Paste your channel URL when ready. */
const profile = {
  photo: "",
  youtube: "",
};

if (profile.photo.trim()) {
  const portrait = document.querySelector("#portrait");
  const replacement = new Image();
  replacement.addEventListener("load", () => {
    portrait.src = replacement.src;
  }, { once: true });
  replacement.src = profile.photo.trim();
}

if (profile.youtube.trim()) {
  try {
    const url = new URL(profile.youtube.trim());
    if (url.protocol === "https:" && ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)) {
      const link = document.querySelector("#youtube-link");
      link.href = url.href;
      link.hidden = false;
      document.querySelector("#youtube-placeholder").hidden = true;
    }
  } catch {
    // Keep the coming-soon label until a valid channel URL is supplied.
  }
}

const filters = [...document.querySelectorAll("[data-filter]")];
const projects = [...document.querySelectorAll("[data-category]")];
filters.forEach((button) => {
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    const category = button.dataset.filter;
    filters.forEach((filter) => filter.setAttribute("aria-pressed", String(filter === button)));
    let count = 0;
    projects.forEach((project) => {
      const show = category === "all" || project.dataset.category === category;
      const entering = show && project.hidden;
      project.hidden = !show;
      project.classList.toggle("is-entering", entering);
      if (show) count += 1;
    });
    document.querySelector("#filter-status").textContent = `${count} projects shown`;
  });
});

const stage = document.querySelector(".hero-art");
const orbit = stage.querySelector(".tech-scene");
const technologyGroups = [...stage.querySelectorAll(".tech-picker button")].map((button) => ({
  button,
  panel: document.getElementById(button.getAttribute("aria-controls")),
}));

technologyGroups.forEach(({ button, panel }) => {
  button.addEventListener("click", () => {
    technologyGroups.forEach(({ button: option, panel: group }) => {
      const selected = group === panel;
      option.setAttribute("aria-pressed", String(selected));
      group.hidden = !selected;
    });
  });
});

const motionToggle = document.querySelector("#motion-toggle");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let motionEnabled = !motionPreference.matches;

function resetTilt() {
  orbit.style.removeProperty("--orbit-tilt-x");
  orbit.style.removeProperty("--orbit-tilt-y");
}

function updateMotion() {
  stage.classList.toggle("motion-running", motionEnabled);
  motionToggle.setAttribute("aria-label", motionEnabled ? "Pause 3D animation" : "Play 3D animation");
  motionToggle.firstElementChild.textContent = motionEnabled ? "Ⅱ" : "▶";
  if (!motionEnabled) resetTilt();
}

orbit.addEventListener("pointermove", (event) => {
  if (!motionEnabled || event.pointerType !== "mouse") return;
  const bounds = stage.getBoundingClientRect();
  orbit.style.setProperty("--orbit-tilt-x", `${((event.clientY - bounds.top) / bounds.height - 0.5) * -10}deg`);
  orbit.style.setProperty("--orbit-tilt-y", `${((event.clientX - bounds.left) / bounds.width - 0.5) * 13}deg`);
});
orbit.addEventListener("pointerleave", resetTilt);
motionToggle.addEventListener("click", () => {
  motionEnabled = !motionEnabled;
  updateMotion();
});
motionPreference.addEventListener("change", (event) => {
  motionEnabled = !event.matches;
  updateMotion();
});
new IntersectionObserver(([entry]) => {
  stage.classList.toggle("motion-offscreen", !entry.isIntersecting);
}).observe(stage);
updateMotion();

const galleryWindow = document.querySelector("#gallery-window");
const galleryControls = document.querySelector(".gallery-controls");
const galleryMotion = document.querySelector("#gallery-motion");
let activeClip = null;
let galleryEnabled = !motionPreference.matches;
let galleryVisible = false;
let galleryHovered = false;
let galleryFrame = 0;
let galleryPreviousTime = 0;
let galleryRemainder = 0;
let galleryResumeTime = 0;

function galleryShouldMove() {
  return galleryEnabled && !activeClip && galleryVisible && !document.hidden;
}

function scrollGallery(time) {
  galleryFrame = 0;
  if (!galleryShouldMove()) return;
  if (galleryPreviousTime && time >= galleryResumeTime) {
    const edge = galleryWindow.scrollWidth - galleryWindow.clientWidth;
    if (edge > 0) {
      galleryRemainder += Math.min(time - galleryPreviousTime, 40) * 0.03;
      const pixels = Math.floor(galleryRemainder);
      if (pixels) {
        galleryRemainder -= pixels;
        if (galleryWindow.scrollLeft >= edge - 1) galleryWindow.scrollLeft = 0;
        else galleryWindow.scrollLeft += pixels;
      }
    }
  }
  galleryPreviousTime = time;
  galleryFrame = requestAnimationFrame(scrollGallery);
}

function syncGallery() {
  galleryMotion.textContent = activeClip ? "Resume gallery" : galleryEnabled ? "Pause motion" : "Play motion";
  if (galleryFrame) cancelAnimationFrame(galleryFrame);
  galleryFrame = 0;
  galleryPreviousTime = 0;
  if (galleryShouldMove() && !galleryHovered && !galleryWindow.matches(":focus-within")) {
    galleryFrame = requestAnimationFrame(scrollGallery);
  }
}

function releaseClip() {
  if (!activeClip) return;
  activeClip.pause();
  activeClip = null;
}

galleryMotion.addEventListener("click", () => {
  galleryEnabled = activeClip ? true : !galleryEnabled;
  releaseClip();
  syncGallery();
});
galleryControls.querySelectorAll("[data-gallery-step]").forEach((button) => {
  button.addEventListener("click", () => {
    const direction = Number(button.dataset.galleryStep);
    const end = galleryWindow.scrollWidth - galleryWindow.clientWidth;
    const width = galleryWindow.querySelector("li").getBoundingClientRect().width;
    const position = galleryWindow.scrollLeft;
    const atEdge = direction > 0 ? position >= end - 2 : position <= 2;
    const left = atEdge ? (direction > 0 ? 0 : end) : position + direction * (width + 13);
    releaseClip();
    galleryResumeTime = performance.now() + 4200;
    syncGallery();
    galleryWindow.scrollTo({ left, behavior: motionPreference.matches ? "instant" : "smooth" });
  });
});

galleryWindow.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "mouse") return;
  galleryHovered = true;
  syncGallery();
});
galleryWindow.addEventListener("pointerleave", () => {
  galleryHovered = false;
  syncGallery();
});
galleryWindow.addEventListener("touchstart", () => {
  galleryResumeTime = performance.now() + 4200;
}, { passive: true });
galleryWindow.addEventListener("focusin", syncGallery);
galleryWindow.addEventListener("focusout", () => queueMicrotask(syncGallery));
document.addEventListener("visibilitychange", syncGallery);
motionPreference.addEventListener("change", (event) => {
  galleryEnabled = !event.matches;
  syncGallery();
});

new IntersectionObserver(([entry]) => {
  galleryVisible = entry.isIntersecting;
  syncGallery();
}).observe(galleryWindow);
galleryWindow.querySelectorAll("video").forEach((clip) => {
  clip.addEventListener("play", () => {
    if (activeClip !== clip) releaseClip();
    activeClip = clip;
    syncGallery();
  });
  clip.addEventListener("ended", () => {
    if (activeClip !== clip) return;
    activeClip = null;
    syncGallery();
  });
});
galleryControls.hidden = false;
syncGallery();
