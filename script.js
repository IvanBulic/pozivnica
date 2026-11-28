(function () {
  "use strict";

  const WEDDING_DATE = new Date("2027-04-24T15:00:00+02:00");
  const SVG_NS = "http://www.w3.org/2000/svg";

  /* ---------- Gypsophila (procedurally drawn) ---------- */
  function rng(seed) {
    return function () {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }

  function el(name, attrs) {
    const node = document.createElementNS(SVG_NS, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    return node;
  }

  function drawFloral(svg, opts) {
    const rand = rng(opts.seed);
    const stems = el("g", { fill: "none", stroke: "#7f9468", "stroke-linecap": "round" });
    const buds = el("g", { fill: "#fff", stroke: "#c3cbbd", "stroke-width": "0.6" });
    const dots = el("g", { fill: "#9aa58f" });
    svg.appendChild(stems);
    svg.appendChild(buds);
    svg.appendChild(dots);

    function floret(x, y, size) {
      const petals = 4 + Math.floor(rand() * 4);
      for (let i = 0; i < petals; i++) {
        const a = rand() * Math.PI * 2;
        const d = rand() * size * 1.1;
        buds.appendChild(el("circle", {
          cx: (x + Math.cos(a) * d).toFixed(1),
          cy: (y + Math.sin(a) * d).toFixed(1),
          r: (size * (0.45 + rand() * 0.5)).toFixed(1)
        }));
      }
      if (rand() > 0.5) dots.appendChild(el("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: (size * 0.25).toFixed(1) }));
    }

    function branch(x, y, angle, len, width, depth) {
      const bend = (rand() - 0.5) * 0.6;
      const mx = x + Math.cos(angle + bend) * len * 0.5;
      const my = y + Math.sin(angle + bend) * len * 0.5;
      const ex = x + Math.cos(angle) * len;
      const ey = y + Math.sin(angle) * len;
      stems.appendChild(el("path", {
        d: `M${x.toFixed(1)} ${y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
        "stroke-width": width.toFixed(2)
      }));

      if (depth <= 0 || len < 14) {
        floret(ex, ey, 3 + rand() * 3.5);
        return;
      }
      const kids = 2 + Math.floor(rand() * 2);
      for (let i = 0; i < kids; i++) {
        const t = 0.45 + rand() * 0.55;
        const bx = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * mx + t * t * ex;
        const by = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * my + t * t * ey;
        const spread = (rand() - 0.5) * 1.5;
        branch(bx, by, angle + spread, len * (0.45 + rand() * 0.3), width * 0.7, depth - 1);
      }
      floret(ex, ey, 3 + rand() * 3);
    }

    opts.origins.forEach(function (o) { branch(o.x, o.y, o.angle, o.len, o.width || 1.4, o.depth || 4); });
  }

  function topOrigins() {
    const list = [];
    const rand = rng(7);
    for (let i = 0; i <= 26; i++) {
      const x = -40 + i * (1280 / 26) + (rand() - 0.5) * 30;
      const fromCenter = Math.abs(x - 600) / 600;
      const len = 30 + Math.pow(fromCenter, 1.6) * 190 + rand() * 30;
      const tilt = (x < 600 ? -1 : 1) * (0.15 + fromCenter * 0.35);
      list.push({ x: x, y: -8, angle: Math.PI / 2 - tilt, len: len, depth: fromCenter > 0.5 ? 4 : 3 });
    }
    return list;
  }

  function bottomOrigins() {
    const list = [];
    const rand = rng(31);
    for (let i = 0; i <= 18; i++) {
      const x = -40 + i * (1280 / 18) + (rand() - 0.5) * 40;
      const fromCenter = Math.abs(x - 600) / 600;
      const len = 30 + Math.pow(fromCenter, 1.4) * 150 + rand() * 30;
      const tilt = (x < 600 ? 1 : -1) * (0.1 + fromCenter * 0.3);
      list.push({ x: x, y: 268, angle: -Math.PI / 2 - tilt, len: len, depth: 3 });
    }
    return list;
  }

  drawFloral(document.getElementById("floral-top"), { seed: 42, origins: topOrigins() });
  drawFloral(document.getElementById("floral-bottom"), { seed: 99, origins: bottomOrigins() });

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
  const dolazak = document.getElementById("dolazak");
  const smjestaj = document.getElementById("smjestaj");
  const brojPratnje = document.getElementById("broj-pratnje");
  const attendingFields = document.getElementById("attending-fields");
  const guestsBox = document.getElementById("guests");
  const errorBox = document.getElementById("form-error");
  const submitBtn = document.getElementById("submit-btn");
  const thankYou = document.getElementById("thank-you");
  const thankYouText = document.getElementById("thank-you-text");

  function isAttending() { return dolazak.value === "Dolazim"; }

  dolazak.addEventListener("change", function () {
    attendingFields.classList.toggle("open", isAttending());
    smjestaj.required = isAttending();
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
    let ok = true;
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
