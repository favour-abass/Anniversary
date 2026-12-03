const $ = (id) => document.getElementById(id);
const intro = $("intro"),
  envelope = $("envelope"),
  song = $("song"),
  toggle = $("musicToggle");
const spinners = document.querySelectorAll(".vinyl, .mini-vinyl");
let wantMusic = true; // false only if the visitor mutes it
let started = false; // true once the song has actually played

// Always start at the top (browsers restore the old scroll position on reload)
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.scrollTo({ top: 0, behavior: "instant" });

// ---------- Music ----------
const syncUI = () => {
  const on = !song.paused;
  toggle.textContent = on ? "🔊" : "🔇";
  toggle.setAttribute("aria-pressed", String(on));
  spinners.forEach((s) => s.classList.toggle("paused", !on));
};
const startSong = () =>
  song
    .play()
    .then(() => {
      started = true;
      syncUI();
    })
    .catch(() => {});
const toggleSong = () => {
  if (song.paused) {
    wantMusic = true;
    startSong();
  } else {
    wantMusic = false;
    song.pause();
  }
};
song.addEventListener("play", syncUI);
song.addEventListener("pause", syncUI);
toggle.addEventListener("click", toggleSong);
$("songCard").addEventListener("click", toggleSong);
syncUI();
startSong(); // only works if the browser allows it; otherwise the first tap below does it
["click", "touchend", "keydown"].forEach((ev) =>
  addEventListener(
    ev,
    () => {
      if (wantMusic && song.paused) startSong();
    },
    { once: true, passive: true },
  ),
);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) song.pause();
  else if (wantMusic && started) startSong();
});

// ---------- Envelope ----------
$("seal").addEventListener("click", () => {
  if (envelope.classList.contains("opening")) return;
  envelope.classList.add("opening");
  wantMusic = true;
  startSong();
  setTimeout(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    intro.classList.add("out");
    document.body.classList.remove("locked");
    setTimeout(() => (intro.style.display = "none"), 1000);
  }, 800);
});

// ---------- Videos: play only while visible ----------
const vio = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) {
        v.muted = true;
        v.play().catch(() => {});
      } else v.pause();
    }),
  { threshold: 0.25 },
);
document.querySelectorAll(".film video").forEach((v) => {
  v.addEventListener("error", () =>
    console.error("Video failed (bad path or codec):", v.currentSrc),
  );
  vio.observe(v);
});

// ---------- Doodles: hide any whose file is missing (no broken-image icons) ----------
document.querySelectorAll("img.doodle").forEach((img) => {
  const hide = () => (img.style.display = "none");
  img.addEventListener("error", hide);
  if (img.complete && img.naturalWidth === 0) hide();
});

// ---------- Faint floating hearts behind the red sections ----------
document.querySelectorAll("[data-hearts]").forEach((sec) => {
  for (let i = 0; i < +sec.dataset.hearts; i++) {
    const h = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const size = 14 + Math.random() * 30;
    h.setAttribute("class", "bg-heart");
    h.setAttribute("viewBox", "0 0 24 24");
    h.style.cssText =
      `width:${size}px;height:${size}px;left:${Math.random() * 94}%;top:${Math.random() * 92}%;` +
      `opacity:${0.07 + Math.random() * 0.13};transform:rotate(${Math.random() * 50 - 25}deg)`;
    h.innerHTML = '<use href="#i-heart"/>';
    sec.appendChild(h);
  }
});

// ---------- Scroll reveal ----------
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("show");
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.1, rootMargin: "0px 0px -5% 0px" },
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// ---------- Navigation ----------
$("openLetter").addEventListener("click", () =>
  $("letter").scrollIntoView({ behavior: "smooth" }),
);
$("toFinal").addEventListener("click", () =>
  $("final").scrollIntoView({ behavior: "smooth" }),
);
