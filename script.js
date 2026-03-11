const navbar = document.getElementById("navbar");
const mobileToggle = document.getElementById("mobileToggle");
const navMenu = document.getElementById("navMenu");
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const sections = Array.from(document.querySelectorAll("main section, header#home"));
const revealElements = Array.from(document.querySelectorAll(".reveal"));
const counters = Array.from(document.querySelectorAll("[data-counter]"));
const bookingForm = document.getElementById("bookingForm");
const formFeedback = document.getElementById("formFeedback");
const checkInDate = document.getElementById("checkInDate");
const checkOutDate = document.getElementById("checkOutDate");
const yearEl = document.getElementById("year");

const testimonialItems = Array.from(document.querySelectorAll(".testimonial"));
const prevTestimonial = document.getElementById("prevTestimonial");
const nextTestimonial = document.getElementById("nextTestimonial");
let testimonialIndex = 0;
let testimonialTimer = null;

function setYear() {
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

function updateNavbarOnScroll() {
  if (!navbar) {
    return;
  }
  navbar.classList.toggle("scrolled", window.scrollY > 16);
}

function toggleMobileMenu(forceClose = false) {
  if (!mobileToggle || !navMenu) {
    return;
  }

  const shouldOpen = forceClose ? false : !navMenu.classList.contains("open");
  navMenu.classList.toggle("open", shouldOpen);
  mobileToggle.classList.toggle("open", shouldOpen);
  mobileToggle.setAttribute("aria-expanded", String(shouldOpen));
}

function setupNavigation() {
  if (!mobileToggle || !navMenu) {
    return;
  }

  mobileToggle.addEventListener("click", () => toggleMobileMenu(false));

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || !targetId.startsWith("#")) {
        return;
      }

      const targetEl = document.querySelector(targetId);
      if (!targetEl) {
        return;
      }

      event.preventDefault();
      const offset = navbar ? navbar.offsetHeight : 0;
      const top = targetEl.getBoundingClientRect().top + window.scrollY - offset + 1;

      window.scrollTo({
        top,
        behavior: "smooth"
      });

      if (window.innerWidth <= 860) {
        toggleMobileMenu(true);
      }
    });
  });

  document.addEventListener("click", (event) => {
    if (window.innerWidth > 860) {
      return;
    }

    const target = event.target;
    if (!(target instanceof Node)) {
      return;
    }

    const clickedInsideNav = navMenu.contains(target) || mobileToggle.contains(target);
    if (!clickedInsideNav && navMenu.classList.contains("open")) {
      toggleMobileMenu(true);
    }
  });
}

function setActiveNav() {
  const offset = navbar ? navbar.offsetHeight + 30 : 100;
  let currentSectionId = "home";

  for (const section of sections) {
    if (!section.id) {
      continue;
    }
    const sectionTop = section.offsetTop;
    if (window.scrollY >= sectionTop - offset) {
      currentSectionId = section.id;
    }
  }

  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    const isActive = href === `#${currentSectionId}`;
    link.classList.toggle("active", isActive);
  });
}

function setupRevealOnScroll() {
  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: "0px 0px -40px 0px"
    }
  );

  revealElements.forEach((el) => revealObserver.observe(el));
}

function animateCounter(counterEl) {
  const target = Number(counterEl.dataset.counter || 0);
  const decimals = Number(counterEl.dataset.decimals || 0);
  const prefix = counterEl.dataset.prefix || "";
  const duration = 1600;
  const start = performance.now();

  function update(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;

    if (decimals > 0) {
      counterEl.textContent = `${prefix}${value.toFixed(decimals)}`;
    } else {
      counterEl.textContent = `${prefix}${Math.round(value).toLocaleString()}`;
    }

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      if (decimals > 0) {
        counterEl.textContent = `${prefix}${target.toFixed(decimals)}`;
      } else {
        counterEl.textContent = `${prefix}${target.toLocaleString()}`;
      }
    }
  }

  requestAnimationFrame(update);
}

function setupCounters() {
  if (counters.length === 0) {
    return;
  }

  if (!("IntersectionObserver" in window)) {
    counters.forEach((counterEl) => animateCounter(counterEl));
    return;
  }

  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.4
    }
  );

  counters.forEach((counterEl) => counterObserver.observe(counterEl));
}

function validateForm() {
  if (!bookingForm || !formFeedback) {
    return;
  }

  const fullName = document.getElementById("fullName");
  const contactNumber = document.getElementById("contactNumber");
  const guests = document.getElementById("guests");
  const checkIn = checkInDate;
  const checkOut = checkOutDate;
  const fields = [fullName, contactNumber, guests, checkIn, checkOut];

  fields.forEach((field) => {
    if (field) {
      field.classList.remove("error");
    }
  });

  const errors = [];

  if (!fullName || fullName.value.trim().length < 3) {
    errors.push("Please enter your full name.");
    fullName?.classList.add("error");
  }

  const phonePattern = /^\+?[0-9\s-]{10,15}$/;
  if (!contactNumber || !phonePattern.test(contactNumber.value.trim())) {
    errors.push("Please enter a valid contact number.");
    contactNumber?.classList.add("error");
  }

  const guestValue = Number(guests?.value || 0);
  if (!guests || Number.isNaN(guestValue) || guestValue < 1) {
    errors.push("Number of guests must be at least 1.");
    guests?.classList.add("error");
  }

  if (!checkIn || !checkIn.value) {
    errors.push("Please select a check-in date.");
    checkIn?.classList.add("error");
  }

  if (!checkOut || !checkOut.value) {
    errors.push("Please select a check-out date.");
    checkOut?.classList.add("error");
  }

  if (checkIn?.value && checkOut?.value) {
    const inDate = new Date(checkIn.value);
    const outDate = new Date(checkOut.value);

    if (outDate <= inDate) {
      errors.push("Check-out date must be later than check-in date.");
      checkOut.classList.add("error");
    }
  }

  if (errors.length > 0) {
    formFeedback.className = "form-feedback error";
    formFeedback.textContent = errors[0];
    return false;
  }

  formFeedback.className = "form-feedback success";
  formFeedback.textContent = "Inquiry sent successfully. Our team will contact you shortly.";
  bookingForm.reset();
  if (checkInDate) {
    checkInDate.min = new Date().toISOString().split("T")[0];
  }
  if (checkOutDate) {
    checkOutDate.min = new Date().toISOString().split("T")[0];
  }
  return true;
}

function setupForm() {
  if (!bookingForm) {
    return;
  }

  const today = new Date().toISOString().split("T")[0];
  if (checkInDate) {
    checkInDate.min = today;
  }

  if (checkOutDate) {
    checkOutDate.min = today;
  }

  if (checkInDate && checkOutDate) {
    checkInDate.addEventListener("change", () => {
      checkOutDate.min = checkInDate.value || today;
      if (checkOutDate.value && checkOutDate.value <= checkInDate.value) {
        checkOutDate.value = "";
      }
    });
  }

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    validateForm();
  });
}

function showTestimonial(index) {
  if (testimonialItems.length === 0) {
    return;
  }

  testimonialItems.forEach((item, i) => {
    item.classList.toggle("active", i === index);
  });
}

function stepTestimonial(direction = 1) {
  if (testimonialItems.length === 0) {
    return;
  }

  testimonialIndex = (testimonialIndex + direction + testimonialItems.length) % testimonialItems.length;
  showTestimonial(testimonialIndex);
}

function startTestimonialAutoplay() {
  if (testimonialItems.length <= 1) {
    return;
  }

  if (testimonialTimer) {
    clearInterval(testimonialTimer);
  }

  testimonialTimer = setInterval(() => {
    stepTestimonial(1);
  }, 5500);
}

function setupTestimonialSlider() {
  if (testimonialItems.length === 0) {
    return;
  }

  showTestimonial(testimonialIndex);

  prevTestimonial?.addEventListener("click", () => {
    stepTestimonial(-1);
    startTestimonialAutoplay();
  });

  nextTestimonial?.addEventListener("click", () => {
    stepTestimonial(1);
    startTestimonialAutoplay();
  });

  startTestimonialAutoplay();
}

window.addEventListener("scroll", () => {
  updateNavbarOnScroll();
  setActiveNav();
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 860) {
    toggleMobileMenu(true);
  }
});

setYear();
updateNavbarOnScroll();
setupNavigation();
setActiveNav();
setupRevealOnScroll();
setupCounters();
setupForm();
setupTestimonialSlider();
