const motionTokens = Object.freeze({
  reveal: "power3.out", offset: 22, stagger: 0.075, mask: 0.72,
});

function reveal(engine, targets, trigger) {
  const nodes = Array.from(targets).filter(node => node.getBoundingClientRect().top >= innerHeight * .8);
  if (!nodes.length) return;
  engine.from(nodes, {
    y: motionTokens.offset, opacity: 0, duration: .55, stagger: motionTokens.stagger,
    ease: motionTokens.reveal,
    scrollTrigger: {trigger, start: "top 87%", once: true},
    clearProps: "transform,opacity",
  });
}

function maskImage(engine, frame, { hero = false, parallax = false } = {}) {
  const img = frame.querySelector("img");
  if (!img) return;
  const tween = engine.fromTo(frame, {clipPath: "inset(100% 0 0 0)"}, {
    clipPath: "inset(0% 0 0 0)", duration: motionTokens.mask, ease: motionTokens.reveal,
    clearProps: "clipPath",
    ...(hero ? {paused: true} : {scrollTrigger: {trigger: frame, start: "top 90%", once: true}}),
  });
  if (parallax) {
    engine.fromTo(img, {scale: 1.12, yPercent: -5}, {
      scale: 1.12, yPercent: 5, ease: "none",
      scrollTrigger: {trigger: frame, start: "top bottom", end: "bottom top", scrub: .6},
    });
  }
  return tween;
}

function installMotion() {
  const { gsap, ScrollTrigger, SplitText } = window;
  if (!gsap || !ScrollTrigger || !SplitText) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const queries = gsap.matchMedia();
  queries.add({
    motion: "(prefers-reduced-motion: no-preference)",
    desktop: "(min-width: 1024px) and (pointer: fine)",
  }, ({conditions}) => {
    if (!conditions.motion) return;
    const heading = document.querySelector("main h1");
    const hero = document.querySelector(".chambers-hero-copy");
    const art = document.querySelector(".chambers-hero-art");
    const cleanups = [];
    if (conditions.desktop) cleanups.push(installPracticePreview(gsap));
    const context = gsap.context(() => {
      if (heading && !animatedHeadings.has(heading) && heading.getBoundingClientRect().top < innerHeight) {
        animatedHeadings.add(heading);
        const timeline = gsap.timeline({defaults: {ease: motionTokens.reveal}});
        const split = SplitText.create(heading, {type: "lines", mask: "lines"});
        timeline.from(split.lines, {yPercent: 105, stagger: motionTokens.stagger, duration: .68}, .05);
        if (hero) {
          timeline.from(hero.querySelector("h1 + p"), {y: 16, opacity: 0, duration: .48, clearProps: "transform,opacity"}, .26);
          if (art && getComputedStyle(art).display !== "none") {
            art.classList.add("motion-hero-managed");
            const mask = maskImage(gsap, art, {hero: true});
            if (mask) timeline.add(mask.play(), 0);
            timeline.from(art.querySelector("img"), {scale: 1.06, duration: .8, clearProps: "transform"}, 0);
          }
        }
        timeline.eventCallback("onComplete", () => split.revert());
        cleanups.push(() => split.revert());
      }
      document.querySelectorAll(".chambers-work-frame, .chambers-portrait-frame, .chambers-speaking-frame, [data-motion-photo]").forEach(frame => {
        if (frame.getBoundingClientRect().top < innerHeight * .75) return;
        maskImage(gsap, frame, {parallax: conditions.desktop && frame.matches(".chambers-work-frame")});
      });
      document.querySelectorAll("main > section, main > footer, .chambers-detail-main").forEach(group => {
        if (group.id === "hero") return;
        reveal(gsap, group.querySelectorAll("h2, .chambers-team-copy > p, [data-motion-card]"), group);
      });
      const articles = document.querySelectorAll("main > div article.group");
      if (articles.length) reveal(gsap, articles, articles[0]);
    });
    return () => {
      context.revert();
      cleanups.forEach(clean => clean());
    };
  });
  const refresh = () => ScrollTrigger.refresh();
  if (document.readyState === "complete") refresh();
  else window.addEventListener("load", refresh, {once: true});
  window.addEventListener("pagehide", event => { if (!event.persisted) queries.revert(); });
}

const animatedHeadings = new WeakSet();

function installPracticePreview(engine) {
  const index = document.querySelector(".motion-practice-index");
  if (!index) return () => {};
  const preview = index.querySelector(".motion-practice-preview");
  const images = Array.from(preview.querySelectorAll("img"));
  const rows = Array.from(index.querySelectorAll("details"));
  const controls = new AbortController();
  const options = {signal: controls.signal};
  const move = engine.quickTo(preview, "y", {duration: .45, ease: motionTokens.reveal});
  function select(row) {
    const image = images[rows.indexOf(row) % images.length];
    images.forEach(item => item.classList.toggle("is-current", item === image));
  }
  rows.forEach(row => {
    row.addEventListener("pointerenter", () => select(row), options);
    row.addEventListener("focusin", () => { select(row); move(0); }, options);
  });
  index.addEventListener("pointermove", event => {
    const bounds = index.getBoundingClientRect();
    move(Math.max(-12, Math.min(12, (event.clientY - bounds.top - bounds.height / 2) * .05)));
  }, {...options, passive: true});
  index.addEventListener("pointerleave", () => move(0), options);
  return () => {
    controls.abort();
    move.tween.kill();
    preview.style.removeProperty("transform");
    images.forEach(item => item.classList.remove("is-current"));
  };
}

function installPhoneMenu() {
  const fallback = document.querySelector(".chambers-phone-menu");
  const header = document.querySelector("#hero > header");
  if (!fallback || !header || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "motion-menu-toggle";
  toggle.setAttribute("aria-label", "Open navigation");
  toggle.setAttribute("aria-controls", "motion-phone-navigation");
  toggle.setAttribute("aria-expanded", "false");
  const bars = fallback.querySelectorAll("summary span");
  bars.forEach(bar => toggle.append(bar.cloneNode()));
  const dialog = document.createElement("dialog");
  dialog.id = "motion-phone-navigation";
  dialog.className = "motion-menu";
  dialog.setAttribute("aria-label", "Main navigation");
  const close = document.createElement("button");
  close.type = "button";
  close.className = "motion-menu-close";
  close.textContent = "Close menu";
  close.autofocus = true;
  const nav = fallback.querySelector("nav").cloneNode(true);
  dialog.append(close, nav);
  fallback.after(toggle, dialog);
  header.classList.add("motion-menu-ready");
  const release = () => {
    document.documentElement.classList.remove("motion-menu-open");
    toggle.setAttribute("aria-expanded", "false");
  };
  toggle.addEventListener("click", () => {
    dialog.showModal();
    document.documentElement.classList.add("motion-menu-open");
    toggle.setAttribute("aria-expanded", "true");
  });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => { release(); toggle.focus({preventScroll: true}); });
  nav.querySelectorAll("a").forEach((link, index) => {
    link.style.setProperty("--menu-item", index);
    link.addEventListener("click", () => { dialog.close(); release(); });
  });
  window.addEventListener("pagehide", () => { if (dialog.open) dialog.close(); release(); });
  matchMedia("(min-width: 768px)").addEventListener("change", event => {
    if (event.matches && !document.documentElement.classList.contains("chambers-phone") && dialog.open) dialog.close();
  });
}

function installAccordions() {
  document.querySelectorAll("details.chambers-disclosure").forEach(details => {
    details.addEventListener("toggle", () => {
      if (CSS.supports("interpolate-size: allow-keywords") || !details.open || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const body = details.querySelector("summary")?.nextElementSibling;
      body?.animate([{opacity: 0, transform: "translateY(-5px)"}, {opacity: 1, transform: "translateY(0)"}],
        {duration: 240, easing: "cubic-bezier(.22,1,.36,1)"});
    });
  });
}

function installReadingProgress() {
  const article = document.querySelector("main > article, main article[class*='articleBody']");
  if (!article) return;
  const indicator = document.createElement("div");
  indicator.className = "motion-reading-progress";
  indicator.setAttribute("aria-hidden", "true");
  document.body.append(indicator);
  let pending = false;
  const update = () => {
    pending = false;
    const box = article.getBoundingClientRect();
    const progress = (innerHeight * .25 - box.top) / Math.max(box.height - innerHeight * .5, 1);
    indicator.style.transform = `scaleX(${Math.max(0, Math.min(1, progress))})`;
  };
  const schedule = () => {
    if (!pending) { pending = true; requestAnimationFrame(update); }
  };
  addEventListener("scroll", schedule, {passive: true});
  addEventListener("resize", schedule);
  update();
}

function markNavigation() {
  const path = value => value.replace(/\/?index\.html$/, "").replace(/\/+$/, "") || "/";
  const links = document.querySelectorAll("header nav a, .motion-menu nav a");
  links.forEach(link => {
    if (link.hash || link.origin !== location.origin) return;
    if (path(link.pathname) === path(location.pathname)) link.setAttribute("aria-current", "page");
  });
  const anchors = Array.from(links).filter(link => link.hash && path(link.pathname) === path(location.pathname));
  if (!anchors.length) return;
  const update = () => anchors.forEach(link => {
    if (link.hash === (location.hash || "#hero")) link.setAttribute("aria-current", "location");
    else if (link.getAttribute("aria-current") === "location") link.removeAttribute("aria-current");
  });
  addEventListener("hashchange", update);
  update();
}

function installHeader() {
  const header = document.querySelector("#hero > header");
  if (!header || !window.IntersectionObserver) return;
  const sentinel = document.createElement("span");
  sentinel.className = "motion-header-sentinel";
  sentinel.setAttribute("aria-hidden", "true");
  header.before(sentinel);
  const observer = new IntersectionObserver(([entry]) => {
    header.classList.toggle("motion-header-scrolled", entry.boundingClientRect.top < 0);
  });
  observer.observe(sentinel);
  addEventListener("pagehide", event => { if (!event.persisted) observer.disconnect(); });
}

function signature() {
  if (!document.querySelector("#hero") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    if (sessionStorage.getItem("chambers-signature")) return;
    sessionStorage.setItem("chambers-signature", "1");
  } catch { return; }
  const logo = document.querySelector("#hero .chambers-logo");
  logo?.animate([{opacity: .35}, {opacity: 1}], {duration: 520, easing: "cubic-bezier(.22,1,.36,1)"});
}

function openLinkedPractice() {
  if (!document.querySelector("main.chambers-detail-main")) return;
  const id = location.hash.slice(1);
  const row = document.getElementById(id);
  if (row instanceof HTMLDetailsElement) row.open = true;
}

openLinkedPractice();
addEventListener("hashchange", openLinkedPractice);
installPhoneMenu();
markNavigation();
installHeader();
installAccordions();
installReadingProgress();
signature();
installMotion();
addEventListener("pagereveal", event => {
  if (!event.viewTransition || performance.getEntriesByType("navigation")[0]?.type === "back_forward" || location.hash) return;
  const heading = document.querySelector("main h1");
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({preventScroll: true});
});


function installSectionNavigation() {
  const nav = document.querySelector(".motion-section-nav");
  if (!nav || !window.IntersectionObserver) return;
  const links = Array.from(nav.querySelectorAll("a"));
  const observer = new IntersectionObserver(entries => {
    const visible = entries.find(entry => entry.isIntersecting);
    if (!visible) return;
    links.forEach(link => {
      if (link.hash === `#${visible.target.id}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, {rootMargin: "-10% 0px -55% 0px"});
  links.forEach(link => {
    const section = document.getElementById(link.hash.slice(1));
    if (section) observer.observe(section);
  });
  addEventListener("pagehide", event => { if (!event.persisted) observer.disconnect(); });
}

installSectionNavigation();
