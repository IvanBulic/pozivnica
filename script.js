(function () {
  "use strict";

  const WEDDING_DATE = new Date("2027-04-24T15:00:00+02:00");

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* ---------- Intro: photobooth print ---------- */
  const intro = document.getElementById("intro");
  const printStrip = document.getElementById("print-strip");
  const printShots = Array.from(printStrip.querySelectorAll(".shot"));
  const openBtn = document.getElementById("open-invite");
  const inviteHero = document.querySelector(".invite-hero");

  function imagesReady(imgs) {
    return Promise.race([
      Promise.all(imgs.map(function (img) {
        return img.complete ? Promise.resolve() : new Promise(function (r) { img.onload = img.onerror = r; });
      })),
      wait(4000)
    ]);
  }

  function move(el, y, ms, easing) {
    el.style.transition = ms ? "transform " + ms + "ms " + easing : "none";
    el.style.transform = y ? "translateY(" + y + "px)" : "none";
    return wait(ms);
  }

  async function printPhotos() {
    await imagesReady(printShots.map(function (s) { return s.querySelector("img"); }));

    // The strip feeds down out of the top slot, so its bottom frame emerges first; it eases at every frame boundary.
    const height = printStrip.offsetHeight;
    const start = -height - 4;
    await move(printStrip, start, 0);
    await wait(700);
    const stops = [start].concat(printShots.slice(1).reverse().map(function (s) { return -s.offsetTop; }), [0]);
    const keyframes = stops.map(function (y) {
      return {
        transform: "translateY(" + y + "px)",
        offset: (y - start) / -start,
        easing: "cubic-bezier(.4, .15, .6, .85)"
      };
    });
    printStrip.style.transition = "none";
    const feed = printStrip.animate(keyframes, { duration: Math.round(height * 9), fill: "forwards" });
    feed.onfinish = function () { printStrip.style.transform = "none"; feed.cancel(); };
  }
  printPhotos();

  const finalePattern = document.getElementById("finale-pattern");
  for (let i = 0; i < 18; i++) {
    const row = document.createElement("div");
    row.textContent = Array(8).fill("Anamarija & Ivan").join("   ·   ");
    finalePattern.appendChild(row);
  }

  openBtn.addEventListener("click", function () {
    window.scrollTo(0, 0);
    document.body.classList.remove("locked");
    intro.classList.add("opened");
    setTimeout(function () { inviteHero.classList.add("open"); }, 500);
    setTimeout(function () { intro.classList.add("gone"); }, 1300);
  });

  /* ---------- Countdown ---------- */
  const cd = {
    days: document.getElementById("cd-days"),
    hours: document.getElementById("cd-hours"),
    mins: document.getElementById("cd-mins"),
    secs: document.getElementById("cd-secs")
  };
  function tick() {
    let diff = Math.max(0, WEDDING_DATE - new Date());
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    const s = Math.floor(diff / 1e3);
    cd.days.textContent = d;
    cd.hours.textContent = String(h).padStart(2, "0");
    cd.mins.textContent = String(m).padStart(2, "0");
    cd.secs.textContent = String(s).padStart(2, "0");
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (n) { io.observe(n); });

  /* ---------- RSVP form ---------- */
  const form = document.getElementById("rsvp-form");
  const dolazakField = document.getElementById("dolazak-field");
  const smjestajField = document.getElementById("smjestaj-field");
  const brojPratnje = document.getElementById("broj-pratnje");
  const attendingFields = document.getElementById("attending-fields");
  const guestsBox = document.getElementById("guests");
  const errorBox = document.getElementById("form-error");
  const submitBtn = document.getElementById("submit-btn");
  const thankYou = document.getElementById("thank-you");
  const thankYouText = document.getElementById("thank-you-text");

  function isAttending() { return form.elements.dolazak.value === "Dolazim"; }

  dolazakField.addEventListener("change", function () {
    dolazakField.classList.remove("invalid");
    attendingFields.classList.toggle("open", isAttending());
  });

  function renderGuests() {
    const n = parseInt(brojPratnje.value, 10) || 0;
    const existing = guestsBox.querySelectorAll(".guest");
    for (let i = existing.length; i < n; i++) {
      const g = document.createElement("div");
      g.className = "guest";
      g.innerHTML =
        '<p class="guest-label">Gost ' + (i + 1) + "</p>" +
        '<div class="row">' +
        '<label class="field"><span>Ime *</span><input type="text" name="gost_ime" required /></label>' +
        '<label class="field"><span>Prezime *</span><input type="text" name="gost_prezime" required /></label>' +
        "</div>";
      guestsBox.appendChild(g);
    }
    for (let i = existing.length - 1; i >= n; i--) existing[i].remove();
  }
  brojPratnje.addEventListener("change", renderGuests);

  form.addEventListener("input", function (e) {
    const f = e.target.closest(".field");
    if (f) f.classList.remove("invalid");
  });

  function validate() {
    let ok = form.elements.dolazak.value !== "";
    dolazakField.classList.toggle("invalid", !ok);
    const smjestajOk = !isAttending() || form.elements.smjestaj.value !== "";
    smjestajField.classList.toggle("invalid", !smjestajOk);
    if (!smjestajOk) ok = false;
    form.querySelectorAll("input[required], select[required]").forEach(function (input) {
      const hidden = !isAttending() && attendingFields.contains(input);
      const valid = hidden || input.value.trim() !== "";
      input.closest(".field").classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    return ok;
  }

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.hidden = !msg;
  }

  function collect() {
    const data = new FormData(form);
    const attending = isAttending();
    const n = attending ? parseInt(brojPratnje.value, 10) || 0 : 0;
    const imena = data.getAll("gost_ime");
    const prezimena = data.getAll("gost_prezime");
    const pratnja = [];
    for (let i = 0; i < n; i++) pratnja.push((imena[i] || "").trim() + " " + (prezimena[i] || "").trim());

    return {
      vrijeme: new Date().toLocaleString("hr-HR"),
      ime: data.get("ime").trim(),
      prezime: data.get("prezime").trim(),
      dolazak: data.get("dolazak"),
      smjestaj: attending ? data.get("smjestaj") : "",
      broj_pratnje: String(n),
      ukupno_osoba: String(attending ? n + 1 : 0),
      pratnja: pratnja.join(", "),
      poruka: (data.get("poruka") || "").trim()
    };
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    showError("");
    if (!validate()) {
      showError("Molimo ispunite sva obavezna polja označena zvjezdicom (*).");
      const first = form.querySelector(".field.invalid input, .field.invalid select");
      if (first) first.focus();
      return;
    }

    const endpoint = (window.RSVP_CONFIG || {}).endpoint;
    if (!endpoint) {
      showError("Slanje trenutno nije dostupno. Molimo javite nam se na mobitel.");
      return;
    }

    const payload = collect();
    submitBtn.disabled = true;
    submitBtn.textContent = "Šaljem…";

    try {
      await fetch(endpoint, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(payload).toString()
      });

      thankYouText.textContent = payload.dolazak === "Dolazim"
        ? "Vaš odgovor je zaprimljen. Veselimo se što ćemo zajedno proslaviti naš dan!"
        : "Vaš odgovor je zaprimljen. Žao nam je što nećete moći doći – bit ćete nam u mislima.";
      form.hidden = true;
      thankYou.hidden = false;
      thankYou.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (err) {
      showError("Došlo je do greške pri slanju. Pokušajte ponovno ili nas kontaktirajte na mobitel.");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Pošalji odgovor";
    }
  });

  document.getElementById("send-another").addEventListener("click", function () {
    form.reset();
    guestsBox.innerHTML = "";
    attendingFields.classList.remove("open");
    thankYou.hidden = true;
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  });
})();
