// Envelope intro: click the entire envelope to continue
const intro = document.getElementById("intro");
const envelope = document.getElementById("envelope");
const seal = document.getElementById("seal");

seal.addEventListener("click", () => {
  // Prevent multiple clicks
  if (envelope.classList.contains("opening")) return;

  // Start envelope animation
  envelope.classList.add("opening");

  // Transition to the next part of the webpage
  setTimeout(() => {
    intro.classList.add("out");

    // Inline fallback so this works regardless of the CSS
    intro.style.transition = "opacity 1s ease, transform 1s ease";
    intro.style.opacity = "0";
    intro.style.transform = "translateY(-100%)";
    intro.style.pointerEvents = "none";

    // Unlock scrolling
    document.body.classList.remove("locked");
    document.body.style.overflow = "auto";
    document.documentElement.style.overflow = "auto";
    window.scrollTo(0, 0);

    // Remove the intro from the page once it has faded out
    setTimeout(() => {
      intro.style.display = "none";
    }, 1000);
  }, 800);
});

// Scroll-reveal animations
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("show");
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.2 },
);

document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// "Click" note icon scrolls to the letter
document.getElementById("openLetter").addEventListener("click", () =>
  document.getElementById("letter").scrollIntoView({
    behavior: "smooth",
  }),
);
