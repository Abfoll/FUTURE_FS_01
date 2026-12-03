const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  primaryNav.classList.toggle("is-open", !isExpanded);
});

primaryNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    primaryNav.classList.remove("is-open");
  }
});

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    document.querySelectorAll(".project-card").forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });
  });
});

const resumeDialog = document.querySelector(".resume-dialog");
document.querySelectorAll("[data-open-resume]").forEach((button) => {
  button.addEventListener("click", () => {
    resumeDialog.showModal();
    document.body.classList.add("dialog-open");
  });
});

const closeResume = () => {
  resumeDialog.close();
  document.body.classList.remove("dialog-open");
};

document.querySelector(".dialog-close").addEventListener("click", closeResume);
resumeDialog.addEventListener("click", (event) => {
  if (event.target === resumeDialog) closeResume();
});
resumeDialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));
document.querySelector(".print-button").addEventListener("click", () => window.print());

const contactForm = document.querySelector("#contact-form");
const formFeedback = document.querySelector("#form-feedback");
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;

  const formData = new FormData(contactForm);
  const name = formData.get("name").trim();
  const senderEmail = formData.get("email").trim();
  const message = formData.get("message").trim();
  if (!name || !senderEmail || !message) {
    formFeedback.textContent = "Please complete all fields before opening your email draft.";
    formFeedback.className = "form-feedback is-error";
    return;
  }

  const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
  const body = encodeURIComponent(`From: ${name}\nEmail: ${senderEmail}\n\n${message}`);
  window.location.href = `mailto:abeniteketel@gmail.com?subject=${subject}&body=${body}`;
  formFeedback.textContent = "Your email draft is ready. Send it from your email app to complete your message.";
  formFeedback.className = "form-feedback is-success";
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
