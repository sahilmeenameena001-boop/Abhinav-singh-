const form = document.querySelector("[data-appointment]");

if (form) {
  const steps = Array.from(form.querySelectorAll("[data-step]"));
  const progress = document.querySelector("#appointment-progress");
  const status = document.querySelector("#appointment-status");
  const endpoint = form.dataset.endpoint;
  const approved = form.dataset.approved === "true";
  const canSend = approved && /^\/api\/[a-z0-9/-]+$/i.test(endpoint);
  const preference = form.elements.date;
  const email = form.elements.email;
  const phone = form.elements.phone;
  const submitButton = form.querySelector('[type="submit"]');
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let active = 0;
  let sending = false;
  let moving = false;
  let sent = false;
  let requestId = "";
  let lastPayload = "";

  function todayInKolkata() {
    const date = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts(new Date());
    const part = name => date.find(entry => entry.type === name).value;
    return `${part("year")}-${part("month")}-${part("day")}`;
  }

  function fieldError(input, message) {
    const error = document.getElementById(input.getAttribute("aria-describedby"));
    if (error) error.textContent = message;
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function invalidFields(index) {
    preference.min = todayInKolkata();
    email.setCustomValidity(email.value.trim() || phone.value.trim() ? "" : "Enter an email address or a phone number.");
    const inputs = Array.from(steps[index].querySelectorAll("input, select"));
    const invalid = inputs.filter(input => {
      let message = input.validationMessage;
      if (input === form.elements.name && !input.value.trim()) message = "Enter your name.";
      if (input === phone && phone.value.trim() && (!/^[+0-9 ()-]+$/.test(phone.value.trim()) || phone.value.replace(/\D/g, "").length < 7)) {
        message = "Enter a phone number with at least seven digits.";
      }
      fieldError(input, message);
      return Boolean(message);
    });
    return invalid;
  }

  function valid(index) {
    const invalid = invalidFields(index);
    invalid[0]?.focus();
    return invalid.length === 0;
  }

  function data() {
    const values = new FormData(form);
    return Object.fromEntries(Array.from(values, ([key, value]) => [key, value.trim()]));
  }

  function review() {
    const values = data();
    const date = values.date ? new Date(`${values.date}T12:00:00+05:30`) : null;
    if (date && !Number.isNaN(date.getTime())) {
      values.date = new Intl.DateTimeFormat("en-IN", {dateStyle: "medium", timeZone: "Asia/Kolkata"}).format(date);
    }
    Object.entries(values).forEach(([key, value]) => {
      const field = steps[3].querySelector(`[data-review="${key}"]`);
      if (field) field.textContent = value || "Not provided";
    });
  }

  async function show(index) {
    if (moving || sending || sent || index === active) return;
    moving = true;
    if (index === 3) review();
    const previous = steps[active];
    const next = steps[index];
    try {
      if (!reducedMotion.matches && previous.animate) {
        await previous.animate([{opacity: 1}, {opacity: 0, transform: "translateY(-8px)"}],
          {duration: 150, fill: "forwards"}).finished.catch(() => {});
        previous.getAnimations().forEach(animation => animation.cancel());
      }
      previous.hidden = true;
      next.hidden = false;
      active = index;
      progress.value = index + 1;
      status.textContent = `Step ${index + 1} of 4`;
      next.querySelector("h2").focus();
      if (!reducedMotion.matches && next.animate) {
        next.animate([{opacity: 0, transform: "translateY(12px)"}, {opacity: 1, transform: "translateY(0)"}],
          {duration: 250, easing: "cubic-bezier(.22,1,.36,1)"});
      }
    } finally { moving = false; }
  }

  preference.min = todayInKolkata();
  submitButton.disabled = !canSend;
  document.querySelector("#appointment-unavailable").hidden = canSend;
  progress.hidden = false;
  status.hidden = false;
  form.hidden = false;
  form.addEventListener("input", event => {
    if (event.target === email || event.target === phone) {
      email.setCustomValidity("");
      fieldError(email, "");
      fieldError(phone, "");
    } else if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) {
      fieldError(event.target, "");
    }
  });
  form.addEventListener("click", event => {
    const action = event.target.closest("button[data-go]");
    if (!action || moving || sending || sent) return;
    const target = action.dataset.go === "next" ? active + 1 : Number(action.dataset.go);
    if (target > active && !valid(active)) return;
    show(target);
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (moving || sending || sent) return;
    if (active < 3) { if (valid(active)) show(active + 1); return; }
    if (!canSend) return;
    for (let index = 0; index < 3; index++) {
      const invalid = invalidFields(index);
      if (!invalid.length) continue;
      await show(index);
      invalid[0].focus();
      return;
    }
    const payload = JSON.stringify({...data(), timezone: "Asia/Kolkata"});
    if (!requestId || payload !== lastPayload) {
      requestId = crypto.randomUUID();
      lastPayload = payload;
    }
    const controls = Array.from(steps[3].querySelectorAll("button"));
    const result = document.querySelector("#appointment-result");
    sending = true;
    controls.forEach(button => { button.disabled = true; });
    submitButton.textContent = "Sending request…";
    result.textContent = "";
    try {
      const response = await fetch(endpoint, {
        method: "POST", headers: {"Content-Type": "application/json", "Idempotency-Key": requestId},
        body: payload, signal: AbortSignal.timeout(12000),
      });
      const receipt = await response.json();
      if (!response.ok || receipt.received !== true) throw new Error("Request not accepted");
      sent = true;
      form.reset();
      const reference = typeof receipt.reference === "string" && /^[a-z0-9-]{1,80}$/i.test(receipt.reference) ? receipt.reference : "";
      result.textContent = "Request received. Appointment confirmation is pending." + (reference ? ` Reference ${reference}.` : "");
      form.hidden = true;
      result.focus();
    } catch {
      result.textContent = "Receipt could not be confirmed. You can retry or contact the chambers directly.";
    } finally {
      sending = false;
      if (!sent) {
        controls.forEach(button => { button.disabled = false; });
        submitButton.textContent = "Send appointment request";
      }
    }
  });
}
