"use strict";

/* Highlight the section currently visible below the fixed navigation. */
const navigation = document.querySelector(".main-nav");
const sections = [...document.querySelectorAll("main > section[id]")];
const navLinks = [...document.querySelectorAll(".nav-links a")];

function updateNavigation() {
  const marker = navigation.getBoundingClientRect().bottom + 80;
  let current = sections[0];

  for (const section of sections) {
    if (section.getBoundingClientRect().top <= marker) {
      current = section;
    }
  }

  for (const link of navLinks) {
    if (link.hash === `#${current.id}`) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

updateNavigation();
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);

/* Keep one project expanded at a time. */
const projects = [...document.querySelectorAll("details.project")];

for (const project of projects) {
  project.addEventListener("toggle", () => {
    if (!project.open) return;

    for (const other of projects) {
      if (other !== project && other.open) other.open = false;
    }
  });
}

document.getElementById("print-resume").addEventListener("click", () => {
  window.print();
});

/* Submit the contact form without leaving the portfolio. */
const form = document.getElementById("contact-form");
const status = document.getElementById("form-status");
const sendButton = form.querySelector('button[type="submit"]');
const submissionTimes = [];

function showStatus(message, state) {
  status.textContent = message;
  status.className = `form-status ${state}`;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (sendButton.disabled || form.elements["_gotcha"].value) return;

  const name = form.elements["name"].value.trim();
  const email = form.elements["email"].value.trim();
  const message = form.elements["message"].value.trim();

  if (name.length < 2) {
    showStatus("Please enter your name.", "error");
    form.elements["name"].focus();
    return;
  }

  if (message.length < 10) {
    showStatus("Please write a message of at least 10 characters.", "error");
    form.elements["message"].focus();
    return;
  }

  if (!form.reportValidity()) return;

  const now = Date.now();
  while (submissionTimes.length && now - submissionTimes[0] >= 60000) {
    submissionTimes.shift();
  }

  if (submissionTimes.length >= 2) {
    showStatus("Please wait a minute before sending another message.", "error");
    return;
  }

  sendButton.disabled = true;
  sendButton.textContent = "Sending…";
  showStatus("", "");

  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({ name, email, message })
    });

    if (!response.ok) throw new Error("Submission failed");

    submissionTimes.push(Date.now());
    form.reset();
    showStatus("Message sent! I'll get back to you soon.", "success");
  } catch {
    showStatus(
      "Your message couldn't be sent. Please try again or email me directly.",
      "error"
    );
  } finally {
    sendButton.disabled = false;
    sendButton.textContent = "Send Message";
  }
});
