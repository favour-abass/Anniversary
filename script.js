const $ = (id) => document.getElementById(id);
const intro = $("intro"),
  envelope = $("envelope"),
  song = $("song"),
  toggle = $("musicToggle");
const spinners = document.querySelectorAll(".vinyl, .mini-vinyl");
let wantMusic = true; // false only if the visitor mutes it
let started = false; // true once the song has actually played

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
startSong(); // works only if the browser allows autoplay; otherwise the first tap below starts it

// Browsers block sound until a tap: start on the very first interaction
["click", "touchend", "keydown"].forEach((ev) =>
  addEventListener(
    ev,
    () => {
      if (wantMusic && song.paused) startSong();
    },
    { once: true, passive: true },
  ),
);

// Pause when the tab is hidden / phone locked, resume when back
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
    intro.classList.add("out");
    document.body.classList.remove("locked");
    window.scrollTo(0, 0);
    setTimeout(() => (intro.style.display = "none"), 1000);
  }, 800);
});

// ---------- Videos: play only while visible (saves battery/data) ----------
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
