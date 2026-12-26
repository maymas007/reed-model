const SCHOOL_CONFIG = {
  name: "Reed Model Secondary School",
  address: "Nagarjun-3, Nagarjun Municipality, Kathmandu 44620, Nepal",
  phone: "01-4890465",
  email: "reedcolz2023@gmail.com",
  mission: "Reed Model Secondary School is committed to meaningful learning, strong character and the confidence to help every student prepare for the future.",
  levels: [
    { name: "Primary", description: "Building strong foundations through attentive teaching and active participation.", outcomes: "Literacy, numeracy, curiosity and confidence." },
    { name: "Lower Secondary", description: "Developing deeper subject knowledge, practical skills and independent learning.", outcomes: "Academic breadth, critical thinking and responsible teamwork." },
    { name: "Secondary", description: "Preparing students for examinations and the next stage of study.", outcomes: "Focused preparation, leadership and readiness for future goals." }
  ],
  FORM_ENDPOINT: "" // URL of a form service; empty = open the visitor's email app
};

const $ = (selector) => document.querySelector(selector);
const real = (value) => value && !value.startsWith("[");

function fillText() {
  document.querySelectorAll("[data-config]").forEach((el) => {
    const key = el.dataset.config;
    const fallback = {
      phone: "Phone available from the school",
      email: "Email available from the school"
    };
    el.textContent = real(SCHOOL_CONFIG[key]) ? SCHOOL_CONFIG[key] : (fallback[key] || SCHOOL_CONFIG[key]);
  });
  if (real(SCHOOL_CONFIG.name)) document.title = SCHOOL_CONFIG.name + " | Admissions and academics";
}

function buildTabs() {
  const list = $("#tabs"), panels = $("#panels");
  panels.textContent = "";
  const tabs = SCHOOL_CONFIG.levels.map((level, i) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = "tab" + i;
    tab.textContent = level.name;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", "panel" + i);
    const panel = document.createElement("div");
    panel.id = "panel" + i;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    [level.description, level.outcomes].forEach((text) => {
      panel.appendChild(document.createElement("p")).textContent = text;
    });
    list.appendChild(tab);
    panels.appendChild(panel);
    return tab;
  });
  const select = (n) => tabs.forEach((tab, i) => {
    tab.setAttribute("aria-selected", i === n);
    tab.tabIndex = i === n ? 0 : -1;
    panels.children[i].hidden = i !== n;
  });
  tabs.forEach((tab, i) => {
    tab.onclick = () => select(i);
    tab.onkeydown = (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = (i + step + tabs.length) % tabs.length;
      select(next);
      tabs[next].focus();
    };
  });
  if (tabs.length) select(0);
}

function setUpMenu() {
  const menu = $("#menu");
  const menuBtn = $("#menuBtn");
  const closeMenu = () => {
    menu.close();
    menuBtn.setAttribute("aria-expanded", "false");
  };
  menuBtn.onclick = () => {
    menu.showModal();
    menuBtn.setAttribute("aria-expanded", "true");
  };
  $("#menuClose").onclick = closeMenu;
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  menu.addEventListener("close", () => menuBtn.setAttribute("aria-expanded", "false"));
}

function setUpForm() {
  const form = $("#enquiry"), status = $("#status");
  form.onsubmit = async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    if (data.get("website")) return; // spam trap
    data.delete("website");
    const { FORM_ENDPOINT: url, email } = SCHOOL_CONFIG;
    if (url) {
      status.textContent = "Sending…";
      try {
        const res = await fetch(url, { method: "POST", body: data, headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error();
        form.reset();
        status.textContent = "Your enquiry was sent.";
      } catch {
        status.textContent = "Your enquiry was not sent. Please try again or call the school.";
      }
    } else if (real(email)) {
      const body = [...data].map(([key, value]) => key + ": " + value).join("\n");
      location.href = "mailto:" + email + "?subject=Admission%20enquiry&body=" + encodeURIComponent(body);
      status.textContent = "Your email app should open. Press send there to deliver the enquiry.";
    } else {
      status.textContent = "This form is not set up yet, so nothing was sent.";
    }
  };
}

function setUpHeader() {
  const header = document.querySelector("header");
  if (!header) return;

  let lastScrollY = window.pageYOffset;
  const updateHeader = () => {
    const currentScrollY = window.pageYOffset;
    const delta = currentScrollY - lastScrollY;
    header.classList.toggle("scrolled", currentScrollY > 12);

    if (currentScrollY <= 20) {
      header.classList.remove("hidden-header");
    } else if (delta > 4) {
      header.classList.add("hidden-header");
    } else if (delta < -4) {
      header.classList.remove("hidden-header");
    }

    lastScrollY = currentScrollY;
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

function setUpAnimations() {
  const targets = document.querySelectorAll(
    "main section:not(.hero), .split > *, .strengths li, #tabs, #panels, #enquiry, .map-wrap"
  );

  targets.forEach((target) => target.classList.add("reveal"));

  if (!("IntersectionObserver" in window)) {
    targets.forEach((target) => target.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -8%" });

  targets.forEach((target) => observer.observe(target));

}

fillText();
buildTabs();
setUpMenu();
setUpForm();
setUpHeader();
setUpAnimations();
