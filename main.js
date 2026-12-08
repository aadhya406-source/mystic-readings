/* ==========================================================
   SETTINGS: already filled in. Nothing needs changing.
   ========================================================== */
const SETTINGS = {
  // WhatsApp number with country code, digits only.
  whatsappNumber: "916005013446",
  // OPTIONAL. Left empty, the booking form sends the booking to WhatsApp, which works right away.
  // To get bookings by email instead, make a free form at formspree.io and paste its ID here, e.g. "xyzabcd".
  formspreeId: "",
};

/* ---------- Mobile navigation ---------- */
const nav = document.querySelector(".nav");
const navToggle = document.querySelector(".nav-toggle");
if (nav && navToggle) {
  navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", open);
    navToggle.textContent = open ? "Close" : "Menu";
  });
}

/* ---------- WhatsApp links ---------- */
function whatsappLink(message) {
  return `https://wa.me/${SETTINGS.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  const message = link.dataset.whatsapp || "Hello, I'd like to book a reading.";
  link.href = whatsappLink(message);
  link.target = "_blank";
  link.rel = "noopener";
});

/* ---------- Footer year ---------- */
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

/* ---------- Gentle reveal on scroll ---------- */
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

/* ---------- Card of the day ----------
   The 22 Major Arcana, each with a short reflection (not a prediction).
   The card is chosen from today's date, so everyone sees the same card all day. */
const MAJOR_ARCANA = [
  ["0", "The Fool", "Where could you begin before you feel completely ready?"],
  ["I", "The Magician", "You already hold more of what you need than you think. What will you use today?"],
  ["II", "The High Priestess", "Something quiet is asking to be noticed. Give it a few minutes of silence."],
  ["III", "The Empress", "What in your life needs tending rather than fixing?"],
  ["IV", "The Emperor", "A little structure could make today lighter. Where would a boundary help?"],
  ["V", "The Hierophant", "Whose advice have you been meaning to ask for?"],
  ["VI", "The Lovers", "A choice is easier when you name what you truly value. Name it."],
  ["VII", "The Chariot", "Pick one direction and move, even slowly."],
  ["VIII", "Strength", "Gentleness is also a kind of strength. Where can you soften?"],
  ["IX", "The Hermit", "Step back from the noise for a while. The answer may be inside, not out there."],
  ["X", "Wheel of Fortune", "Things are moving. What would it mean to move with them?"],
  ["XI", "Justice", "Be honest with yourself about one thing you have been avoiding."],
  ["XII", "The Hanged Man", "A pause is not a failure. What do you see when you look from another angle?"],
  ["XIII", "Death", "Something is ending so something else can start. What are you ready to release?"],
  ["XIV", "Temperance", "Balance over extremes today. Where can you meet yourself halfway?"],
  ["XV", "The Devil", "Notice one habit that holds you more than you hold it."],
  ["XVI", "The Tower", "If something shifts unexpectedly, ask what it is making room for."],
  ["XVII", "The Star", "Hope is allowed. Let yourself want something good."],
  ["XVIII", "The Moon", "Not everything is clear yet, and that is fine. Go one step at a time."],
  ["XIX", "The Sun", "Let yourself enjoy something simple today, without earning it first."],
  ["XX", "Judgement", "What is calling you back, or calling you forward?"],
  ["XXI", "The World", "Notice how far you have come. Mark it, then begin again."],
];

function cardForToday() {
  const now = new Date();
  const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  // Simple hash so neighbouring days don't give neighbouring cards
  const index = (Math.imul(seed, 2654435761) >>> 0) % MAJOR_ARCANA.length;
  return MAJOR_ARCANA[index];
}

const flip = document.querySelector(".flip");
if (flip) {
  const [numeral, name, prompt] = cardForToday();
  const promptEl = document.querySelector("[data-cotd-prompt]");
  const hintEl = document.querySelector("[data-cotd-hint]");

  flip.addEventListener("click", () => {
    if (flip.classList.contains("is-flipped")) return;
    flip.querySelector(".numeral").textContent = numeral;
    flip.querySelector(".name").textContent = name;
    flip.classList.add("is-flipped");
    flip.setAttribute("aria-label", `Today's card: ${name}`);
    promptEl.textContent = prompt;
    hintEl.textContent = `Today's card is ${name}. Come back tomorrow for a new one.`;
  });

  // A link ending in #today opens the page with the card already turned over.
  if (location.hash === "#today") flip.click();
}

/* ---------- Booking form ---------- */
const form = document.querySelector("#booking-form");
if (form) {
  const readingSelect = form.querySelector("#reading");
  const status = form.querySelector(".form-status");
  const waButton = form.querySelector("[data-form-whatsapp]");

  // Pre-select a reading if the link said ?reading=...
  const preset = new URLSearchParams(location.search).get("reading");
  if (preset) {
    const match = [...readingSelect.options].find((o) => o.value === preset);
    if (match) readingSelect.value = preset;
  }

  function showStatus(kind, text) {
    status.hidden = false;
    status.className = `form-status ${kind}`;
    status.textContent = text;
    status.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function summary() {
    const data = new FormData(form);
    const lines = [
      `Hello Aadhya, I'd like to book a reading.`,
      `Name: ${data.get("name")}`,
      `Reading: ${readingSelect.selectedOptions[0]?.textContent.trim()}`,
      `Mode: ${data.get("mode")}`,
    ];
    if (data.get("preferred_time")) lines.push(`Preferred time: ${data.get("preferred_time")}`);
    if (data.get("question")) lines.push(`About: ${data.get("question")}`);
    return lines.join("\n");
  }

  function sendToWhatsApp() {
    window.open(whatsappLink(summary()), "_blank", "noopener");
    showStatus("ok", "WhatsApp is opening with your booking details. Just press send, and Aadhya will reply to confirm a time.");
  }

  // Without Formspree, the main button sends to WhatsApp, so the extra button isn't needed.
  if (!SETTINGS.formspreeId) {
    waButton.hidden = true;
    form.querySelector("button[type=submit]").textContent = "Book via WhatsApp";
  }

  waButton.addEventListener("click", () => {
    if (!form.reportValidity()) return;
    sendToWhatsApp();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    if (!SETTINGS.formspreeId) {
      sendToWhatsApp();
      return;
    }

    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    button.textContent = "Sending…";

    try {
      const response = await fetch(`https://formspree.io/f/${SETTINGS.formspreeId}`, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Request failed");
      form.reset();
      showStatus("ok", "Thank you. Your request has been received, and you'll hear back within a day to confirm a time.");
    } catch {
      showStatus("err", "Something went wrong while sending. Please try again, or use WhatsApp instead.");
    } finally {
      button.disabled = false;
      button.textContent = "Send booking request";
    }
  });
}
