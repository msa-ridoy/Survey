// ============================================================
// DATA
// ============================================================
const topics = [
  "Argumentative Essay",
  "Translation",
  "Summary",
  "Parallelism",
  "Word Formation"
];

const funnyMessages = [
  "Nice try 😂",
  "Nope! You can't escape.",
  "Exam-er age 'No' allowed na 😭",
  "Bro... just say YES 💀",
  "You really thought you could click that? 😂",
  "The button has trust issues.",
  "STOP TRYING 😭",
  "Caught you trying to escape 👀",
  "Be honest bro 😭📚"
];

const answers = {}; // { topicName: "YES" }
let currentIndex = 0;

// ============================================================
// ELEMENT REFS
// ============================================================
const screenOpen = document.getElementById("screen-open");
const screenQuestion = document.getElementById("screen-question");
const screenFinal = document.getElementById("screen-final");

const startBtn = document.getElementById("startBtn");
const questionCard = document.getElementById("questionCard");
const answerZone = document.getElementById("answerZone");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const topicName = document.getElementById("topicName");
const progressFill = document.getElementById("progressFill");
const progressLabel = document.getElementById("progressLabel");
const toastContainer = document.getElementById("toastContainer");
const confettiBurst = document.getElementById("confettiBurst");

// ============================================================
// SCREEN TRANSITIONS
// ============================================================
function switchScreen(fromEl, toEl) {
  fromEl.classList.add("leaving");
  fromEl.classList.remove("active");

  setTimeout(() => {
    fromEl.classList.remove("leaving");
    fromEl.style.display = "none";

    toEl.style.display = "block";
    // force reflow so the animation replays
    void toEl.offsetWidth;
    toEl.classList.add("active");
  }, 320);
}

startBtn.addEventListener("click", () => {
  switchScreen(screenOpen, screenQuestion);
  setTimeout(loadQuestion, 340);
});

// ============================================================
// QUESTION FLOW
// ============================================================
function loadQuestion() {
  const topic = topics[currentIndex];
  topicName.textContent = topic;

  // Update progress
  const num = currentIndex + 1;
  progressLabel.textContent = `${num} / ${topics.length}`;
  progressFill.style.width = `${(num / topics.length) * 100}%`;

  // Reset NO button to its normal, non-escaping resting state
  resetNoButton();

  // little pulse animation on the card for personality
  questionCard.classList.remove("pulse");
  void questionCard.offsetWidth;
  questionCard.classList.add("pulse");
}

yesBtn.addEventListener("click", () => {
  const topic = topics[currentIndex];
  answers[topic] = "YES";

  currentIndex++;

  if (currentIndex < topics.length) {
    // slide out / slide in effect on the question card
    questionCard.style.transition = "opacity 0.22s ease, transform 0.22s ease";
    questionCard.style.opacity = "0";
    questionCard.style.transform = "translateX(-24px)";

    setTimeout(() => {
      loadQuestion();
      questionCard.style.transform = "translateX(24px)";
      requestAnimationFrame(() => {
        questionCard.style.opacity = "1";
        questionCard.style.transform = "translateX(0)";
      });
    }, 220);
  } else {
    setTimeout(() => {
      switchScreen(screenQuestion, screenFinal);
      setTimeout(fireConfetti, 340);
    }, 150);
  }
});

// ============================================================
// RUNAWAY "NO" BUTTON
// ============================================================
let escaping = false;

function resetNoButton() {
  escaping = false;
  noBtn.classList.remove("escaping", "shake");
  noBtn.style.left = "";
  noBtn.style.top = "";
  noBtn.style.transform = "";
}

function activateEscapeMode() {
  if (!escaping) {
    // capture the button's current on-screen position relative to the zone
    const zoneRect = answerZone.getBoundingClientRect();
    const btnRect = noBtn.getBoundingClientRect();
    const startLeft = btnRect.left - zoneRect.left;
    const startTop = btnRect.top - zoneRect.top;

    noBtn.classList.add("escaping");
    noBtn.style.left = `${startLeft}px`;
    noBtn.style.top = `${startTop}px`;
    escaping = true;
  }
}

function getRandomPositionWithin(zoneEl, btnEl) {
  const zoneRect = zoneEl.getBoundingClientRect();
  const btnW = btnEl.offsetWidth || 110;
  const btnH = btnEl.offsetHeight || 54;

  // Use the wider question card as the playground so the button
  // has real room to run, but padded so it never leaves the screen.
  const cardRect = questionCard.getBoundingClientRect();
  const pad = 12;

  const minX = cardRect.left - zoneRect.left + pad;
  const maxX = cardRect.right - zoneRect.left - btnW - pad;
  const minY = -10; // allow a little upward roam within the zone
  const maxY = cardRect.bottom - zoneRect.top - btnH - pad;

  const safeMaxX = Math.max(minX, maxX);
  const safeMaxY = Math.max(minY, maxY);

  const x = minX + Math.random() * (safeMaxX - minX);
  const y = minY + Math.random() * (safeMaxY - minY);

  return { x, y };
}

function runAway() {
  activateEscapeMode();

  const { x, y } = getRandomPositionWithin(answerZone, noBtn);

  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;

  // little rotation shake for comedic effect
  const wiggle = (Math.random() * 16 - 8).toFixed(1);
  noBtn.style.setProperty("--tx", "0px");
  noBtn.style.setProperty("--ty", "0px");
  noBtn.classList.remove("shake");
  void noBtn.offsetWidth;
  noBtn.classList.add("shake");
  noBtn.style.transform = `rotate(${wiggle}deg)`;
  setTimeout(() => {
    noBtn.style.transform = "";
  }, 260);

  showToast(randomMessage());
}

function randomMessage() {
  return funnyMessages[Math.floor(Math.random() * funnyMessages.length)];
}

// Desktop: run away on hover attempt
noBtn.addEventListener("mouseenter", (e) => {
  runAway();
});

// Also dodge on pointerdown/click, in case a fast mouse manages to land on it
noBtn.addEventListener("click", (e) => {
  e.preventDefault();
  runAway();
});

// Mobile: dodge on touch attempt before the tap can register as a click
noBtn.addEventListener(
  "touchstart",
  (e) => {
    e.preventDefault();
    runAway();
  },
  { passive: false }
);

// Extra safety: if a pointer merely moves very close while already escaping,
// nudge it again so it feels alive (desktop only, lightweight).
answerZone.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || !escaping) return;
  const btnRect = noBtn.getBoundingClientRect();
  const dx = e.clientX - (btnRect.left + btnRect.width / 2);
  const dy = e.clientY - (btnRect.top + btnRect.height / 2);
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 55) {
    runAway();
  }
});

// Recalculate a safe position on resize so it's never stuck off-screen
window.addEventListener("resize", () => {
  if (!escaping) return;
  const { x, y } = getRandomPositionWithin(answerZone, noBtn);
  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;
});

// ============================================================
// TOASTS
// ============================================================
function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 1900);
}

// ============================================================
// CONFETTI (final screen)
// ============================================================
function fireConfetti() {
  const colors = ["#8b5cf6", "#f472b6", "#22d3ee", "#34d399", "#facc15"];
  const pieceCount = 40;

  for (let i = 0; i < pieceCount; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";

    const angle = Math.random() * Math.PI * 2;
    const distance = 120 + Math.random() * 180;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - 60;
    const rot = (Math.random() * 720 - 360).toFixed(0);

    piece.style.setProperty("--dx", `${dx}px`);
    piece.style.setProperty("--dy", `${dy}px`);
    piece.style.setProperty("--rot", `${rot}deg`);
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = `${Math.random() * 0.15}s`;

    confettiBurst.appendChild(piece);
  }

  setTimeout(() => {
    confettiBurst.innerHTML = "";
  }, 1600);
}
