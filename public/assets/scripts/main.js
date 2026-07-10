const riskZones = [
  {
    name: "Parque Central",
    level: "low",
    label: "Verde",
    crime: "luminaria",
    time: "manana",
    source: "official",
    detail: "Zona transitada con serenazgo cercano y buena iluminacion.",
  },
  {
    name: "Av. Los Olivos",
    level: "mid",
    label: "Amarillo",
    crime: "robo",
    time: "tarde",
    source: "citizen",
    detail: "Reportes de arrebatos cerca de paraderos.",
  },
  {
    name: "Pasaje Norte",
    level: "high",
    label: "Naranja",
    crime: "acoso",
    time: "noche",
    source: "citizen",
    detail: "Baja afluencia peatonal y reportes recientes.",
  },
  {
    name: "Cruce Industrial",
    level: "critical",
    label: "Rojo",
    crime: "asalto",
    time: "madrugada",
    source: "official",
    detail: "Incidencia alta durante madrugada. Evitar si es posible.",
  },
];

const reports = [
  {
    type: "Robo",
    location: "Av. La Marina",
    description: "Arrebato de celular cerca del paradero.",
    status: "pendiente",
    useful: 18,
  },
  {
    type: "Luminaria malograda",
    location: "Calle Las Flores",
    description: "Poste sin luz desde ayer por la noche.",
    status: "validado",
    useful: 31,
  },
  {
    type: "Presencia sospechosa",
    location: "Parque Sur",
    description: "Grupo merodeando autos estacionados.",
    status: "pendiente",
    useful: 12,
  },
];

const historyItems = [
  "Ruta San Isidro - Miraflores, 18 min, riesgo bajo",
  "Ruta Centro Civico - Estacion Central, 22 min, riesgo medio",
  "Reporte de luminaria enviado: validado",
  "Reporte de acoso enviado: pendiente",
];

const collaborators = [
  { name: "Lucia R.", points: 860 },
  { name: "Marco P.", points: 735 },
  { name: "Ana G.", points: 690 },
];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 3200);
}

function renderRiskZones() {
  const map = $("#riskMap");
  const detail = $("#riskDetail");
  if (!map) return;

  const crime = $("#crimeFilter")?.value || "all";
  const time = $("#timeFilter")?.value || "all";
  const filtered = riskZones.filter((zone) => {
    const crimeMatch = crime === "all" || zone.crime === crime;
    const timeMatch = time === "all" || zone.time === time;
    return crimeMatch && timeMatch;
  });

  map.innerHTML = filtered
    .map(
      (zone) => `
        <button class="risk-zone risk-${zone.level}" data-zone="${zone.name}">
          ${zone.name}
          <span>${zone.label} · ${zone.crime}</span>
        </button>
      `
    )
    .join("");

  const selected = filtered[0] || riskZones[0];
  if (detail) updateRiskDetail(selected);

  $$("#riskMap .risk-zone").forEach((zoneButton) => {
    zoneButton.addEventListener("click", () => {
      const zone = riskZones.find((item) => item.name === zoneButton.dataset.zone);
      updateRiskDetail(zone);
    });
  });
}

function updateRiskDetail(zone) {
  const detail = $("#riskDetail");
  if (!detail || !zone) return;
  detail.innerHTML = `
    <h3>${zone.name}</h3>
    <p>${zone.detail}</p>
    <span class="status ${zone.level === "low" ? "safe" : zone.level === "critical" ? "danger" : "warning"}">
      Riesgo ${zone.label}
    </span>
    <span class="source-pill ${zone.source === "official" ? "official" : "citizen"}">
      Fuente: ${zone.source === "official" ? "oficial" : "reporte ciudadano"}
    </span>
  `;
}

function renderReports() {
  const list = $("#reportsList");
  if (!list) return;
  list.innerHTML = reports
    .map(
      (report, index) => `
        <article class="report-item">
          <strong>${report.type}</strong>
          <p>${report.location} · ${report.description}</p>
          <span class="report-status ${report.status}">${report.status}</span>
          <div class="quick-actions">
            <button class="mini-btn" data-useful="${index}">Util (${report.useful})</button>
            <button class="mini-btn" data-not-useful="${index}">No util</button>
          </div>
        </article>
      `
    )
    .join("");

  $$("[data-useful]").forEach((button) => {
    button.addEventListener("click", () => {
      reports[Number(button.dataset.useful)].useful += 1;
      renderReports();
      showToast("Gracias por validar el reporte.");
    });
  });

  $$("[data-not-useful]").forEach((button) => {
    button.addEventListener("click", () => showToast("Marcaste el reporte como no util."));
  });
}

function renderHistory() {
  const list = $("#historyList");
  if (!list) return;
  list.innerHTML = historyItems
    .map((item) => `<article class="history-item">${item}</article>`)
    .join("");
}

function renderCommunity() {
  const ranking = $("#rankingList");
  if (!ranking) return;
  ranking.innerHTML = collaborators
    .map(
      (person, index) => `
        <article class="ranking-item">
          <strong>#${index + 1} ${person.name}</strong>
          <p>${person.points} puntos de reputacion</p>
        </article>
      `
    )
    .join("");
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add("open");
}

function closeModals() {
  $$(".modal").forEach((modal) => modal.classList.remove("open"));
}

function setupForms() {
  $("#routeForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const origin = $("#routeOrigin").value.trim();
    const destination = $("#routeDestination").value.trim();

    if (!origin || !destination) {
      showToast("Completa origen y destino para calcular la ruta.");
      return;
    }

    $("#routeResult").innerHTML = `
      <article class="card route-card">
        <h3>Ruta segura</h3>
        <p>${origin} hacia ${destination}</p>
        <p>24 min · 2.8 km · riesgo bajo</p>
        <span class="status safe">Recomendada</span>
      </article>
      <article class="card route-card fast">
        <h3>Ruta rapida</h3>
        <p>${origin} hacia ${destination}</p>
        <p>17 min · 2.1 km · riesgo medio</p>
        <span class="status warning">Incidente reportado en el camino</span>
      </article>
    `;
    showToast("Ruta segura calculada con datos simulados.");
  });

  $("#reportForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const type = $("#reportType").value;
    const location = $("#reportLocation").value.trim();
    const description = $("#reportDescription").value.trim();

    if (!type || !location || description.length < 8) {
      showToast("Completa el tipo, ubicacion y una descripcion valida.");
      return;
    }

    reports.unshift({ type, location, description, status: "pendiente", useful: 0 });
    renderReports();
    event.target.reset();
    showToast("Reporte enviado para validacion comunitaria.");
  });

  $("#interestForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    showToast("Registro de interes recibido. Te contactaremos pronto.");
    event.target.reset();
  });

  $("#registerForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const password = $("#password")?.value || "";
    const confirmPassword = $("#confirmPassword")?.value || "";

    if (password !== confirmPassword) {
      showToast("Las contrasenas no coinciden.");
      return;
    }

    window.location.href = "prototipo.html";
  });

  $("#profileForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    showToast("Perfil y preferencias actualizados.");
  });
}

function setupInteractions() {
  $$(".menu-toggle").forEach((button) => {
    const navbar = button.closest(".navbar");
    if (!navbar) return;

    button.addEventListener("click", () => {
      const isOpen = navbar.classList.toggle("menu-open");
      button.setAttribute("aria-expanded", String(isOpen));
      button.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
    });

    navbar.querySelectorAll(".menu a, .nav-buttons a").forEach((link) => {
      link.addEventListener("click", () => {
        navbar.classList.remove("menu-open");
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-label", "Abrir menú");
      });
    });
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 992) {
      $$(".navbar.menu-open").forEach((navbar) => {
        navbar.classList.remove("menu-open");
        navbar.querySelector(".menu-toggle")?.setAttribute("aria-expanded", "false");
      });
    }
  });

  $("#crimeFilter")?.addEventListener("change", renderRiskZones);
  $("#timeFilter")?.addEventListener("change", renderRiskZones);

  $("#newReportBtn")?.addEventListener("click", () => {
    $("#reportLocation")?.focus();
    showToast("Completa el formulario para crear un nuevo reporte.");
  });

  $("#panicButton")?.addEventListener("click", () => openModal("panicModal"));
  $("#confirmPanic")?.addEventListener("click", () => {
    closeModals();
    showToast("Ubicacion GPS enviada. Audio simulado: grabacion pendiente.");
  });
  $("#pinDeactivate")?.addEventListener("click", () => showToast("Modo emergencia desactivado con PIN simulado."));

  $$(".modal [data-close], .modal").forEach((item) => {
    item.addEventListener("click", (event) => {
      if (event.target === item || event.target.hasAttribute("data-close")) closeModals();
    });
  });

  $$(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      chip.classList.toggle("active");
      showToast("Preferencia de alerta actualizada.");
    });
  });

  $$("[data-toast]").forEach((button) => {
    button.addEventListener("click", () => showToast(button.dataset.toast));
  });

  const loginForm = $("#loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (loginForm.checkValidity()) {
        window.location.href = "prototipo.html";
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderRiskZones();
  renderReports();
  renderHistory();
  renderCommunity();
  setupForms();
  setupInteractions();
});
