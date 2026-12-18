document.addEventListener("DOMContentLoaded", () => {
  const state = {
    intentosNo: 0,
    fecha: "",
    horario: "",
    horarioSeleccionado: false,
    esHoraPersonalizada: false,
    comida: "",
    nota: ""
  };

  let ultimoEscape = 0;

  // Helpers de fecha local (evita desfase UTC en la tarde/noche)
  function obtenerFechaLocalISO(fecha = new Date()) {
    const y = fecha.getFullYear();
    const m = String(fecha.getMonth() + 1).padStart(2, "0");
    const d = String(fecha.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  // Suma exactamente 1 mes respetando meses cortos (ej. 31 ene -> 28/29 feb)
  function obtenerFechaMaximaLocal(hoy = new Date()) {
    const anioDestino = hoy.getFullYear() + Math.floor((hoy.getMonth() + 1) / 12);
    const mesDestino = (hoy.getMonth() + 1) % 12;
    const ultimoDiaMesDestino = new Date(anioDestino, mesDestino + 1, 0).getDate();
    const diaDestino = Math.min(hoy.getDate(), ultimoDiaMesDestino);
    return new Date(anioDestino, mesDestino, diaDestino);
  }

  function crearFechaDesdeISO(fechaISO) {
    const [y, m, d] = fechaISO.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function esFechaISOValida(valor) {
    return typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor);
  }

  function formatearFechaBonita(fechaISO) {
    const fecha = crearFechaDesdeISO(fechaISO);
    return fecha.toLocaleDateString("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function capitalizar(texto) {
    if (!texto) return "";
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  function obtenerLabelHorario(item) {
    return typeof item === "string" ? item : item.label;
  }

  function esOpcionHoraPersonalizada(item) {
    if (item && typeof item === "object") {
      if (item.hora === null) return true;
      if (item.personalizada === true) return true;
    }
    const normalizado = obtenerLabelHorario(item)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return (
      normalizado.includes("tu dime") ||
      normalizado.includes("otra hora") ||
      normalizado.includes("elegir hora")
    );
  }

  function formatearHora12h(hora24) {
    if (!hora24 || !hora24.includes(":")) return hora24;
    const [hStr, mStr] = hora24.split(":");
    const h24 = Number(hStr);
    const m = mStr.padStart(2, "0");
    if (!Number.isFinite(h24)) return hora24;
    const periodo = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${m} ${periodo}`;
  }

  function lanzarConfeti(cantidad, dispersion) {
    if (typeof confetti !== "function") return;
    const esMovil = window.innerWidth <= 600;
    confetti({
      particleCount: esMovil ? Math.round(cantidad * 0.6) : cantidad,
      spread: dispersion,
      origin: { y: 0.62 }
    });
  }

  function mostrarError(idElemento, mensaje) {
    const el = document.getElementById(idElemento);
    el.textContent = mensaje;
    el.classList.add("visible");
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");
  }

  function limpiarError(idElemento) {
    const el = document.getElementById(idElemento);
    el.textContent = "";
    el.classList.remove("visible", "shake");
  }

  // Cargar pantalla de portada (Paso 0)
  const introCfg = CONFIG.intro || {};
  const introBadge = document.getElementById("intro-badge");
  const introTitle = document.getElementById("intro-title");
  const introText = document.getElementById("intro-text");
  const introImage = document.getElementById("intro-image");
  const btnContinue = document.getElementById("btn-continue");

  if (introCfg.badge) {
    introBadge.textContent = introCfg.badge;
  } else {
    introBadge.style.display = "none";
  }

  if (introCfg.titulo) {
    introTitle.textContent = introCfg.titulo;
  } else {
    introTitle.style.display = "none";
  }

  if (introCfg.texto) {
    introText.textContent = introCfg.texto;
  } else {
    introText.style.display = "none";
  }

  if (introCfg.imagen) {
    introImage.src = introCfg.imagen;
    introImage.alt = introCfg.altImagen || "Portada";
  } else {
    introImage.closest(".intro-image-wrap").style.display = "none";
  }

  if (introCfg.botonContinuar) {
    btnContinue.textContent = introCfg.botonContinuar;
  }

  // Cargar textos y stickers desde config.js
  document.getElementById("main-title").textContent = CONFIG.textos.tituloPrincipal;
  document.getElementById("main-subtitle").textContent = CONFIG.textos.subtituloPrincipal;
  document.getElementById("btn-yes").textContent = CONFIG.textos.botonSi;

  document.getElementById("step2-title").textContent = CONFIG.textos.tituloPaso2;
  document.getElementById("step2-subtitle").textContent = CONFIG.textos.subtituloPaso2;
  document.getElementById("step3-title").textContent = CONFIG.textos.tituloPaso3;
  document.getElementById("step3-subtitle").textContent = CONFIG.textos.subtituloPaso3;
  document.getElementById("final-title").textContent = CONFIG.textos.tituloFinal;
  document.getElementById("final-message").textContent = CONFIG.textos.mensajeFinal;

  document.getElementById("sticker-tl").src = CONFIG.stickers.arribaIzquierda;
  document.getElementById("sticker-tr").src = CONFIG.stickers.arribaDerecha;
  document.getElementById("sticker-bl").src = CONFIG.stickers.abajoIzquierda;
  document.getElementById("sticker-br").src = CONFIG.stickers.abajoDerecha;

  // Renderizar opciones de comida (con opción de desmarcar al volver a tocar)
  function renderChips(containerId, items, stateKey, errorId, isObject = false) {
    const container = document.getElementById(containerId);
    if (!container || !Array.isArray(items)) return;

    items.forEach((item) => {
      const label = isObject ? `${item.emoji} ${item.nombre}` : item;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "option-chip";
      chip.setAttribute("aria-pressed", "false");
      chip.textContent = label;

      chip.addEventListener("click", () => {
        const yaEstabaSeleccionado = chip.classList.contains("selected");
        container.querySelectorAll(".option-chip").forEach((c) => {
          c.classList.remove("selected");
          c.setAttribute("aria-pressed", "false");
        });
        if (yaEstabaSeleccionado) {
          state[stateKey] = "";
        } else {
          chip.classList.add("selected");
          chip.setAttribute("aria-pressed", "true");
          state[stateKey] = label;
          if (errorId) limpiarError(errorId);
        }
      });

      container.appendChild(chip);
    });
  }

  renderChips("food-options", CONFIG.comidas, "comida", "error-step3", true);

  // Calendario personalizado (solo permite desde hoy hasta 1 mes adelante)
  const dateInput = document.getElementById("date-input");
  const calPrevBtn = document.getElementById("cal-prev");
  const calNextBtn = document.getElementById("cal-next");
  const calMonthTitle = document.getElementById("cal-month-title");
  const calDaysContainer = document.getElementById("cal-days");
  const selectedDateDisplay = document.getElementById("selected-date-display");

  const hoyInit = new Date();
  let calAnio = hoyInit.getFullYear();
  let calMes = hoyInit.getMonth();

  function actualizarResumenFecha() {
    if (esFechaISOValida(dateInput.value)) {
      selectedDateDisplay.textContent = `📅 ${capitalizar(formatearFechaBonita(dateInput.value))}`;
    } else {
      selectedDateDisplay.textContent = "Selecciona un día en el calendario";
    }
  }

  function renderCalendario() {
    const hoy = new Date();
    const hoyAnio = hoy.getFullYear();
    const hoyMes = hoy.getMonth();
    const hoyISO = obtenerFechaLocalISO(hoy);

    const maxFecha = obtenerFechaMaximaLocal(hoy);
    const maxAnio = maxFecha.getFullYear();
    const maxMes = maxFecha.getMonth();
    const maxISO = obtenerFechaLocalISO(maxFecha);

    // No permitir salir del rango [mes actual, mes límite]
    if (calAnio < hoyAnio || (calAnio === hoyAnio && calMes < hoyMes)) {
      calAnio = hoyAnio;
      calMes = hoyMes;
    } else if (calAnio > maxAnio || (calAnio === maxAnio && calMes > maxMes)) {
      calAnio = maxAnio;
      calMes = maxMes;
    }

    calPrevBtn.disabled = calAnio === hoyAnio && calMes === hoyMes;
    calNextBtn.disabled = calAnio === maxAnio && calMes === maxMes;

    const fechaMes = new Date(calAnio, calMes, 1);
    calMonthTitle.textContent = capitalizar(
      fechaMes.toLocaleDateString("es-ES", { month: "long", year: "numeric" })
    );

    calDaysContainer.innerHTML = "";

    // Semana iniciando en lunes (L=0 ... D=6)
    const offsetInicio = (fechaMes.getDay() + 6) % 7;
    for (let i = 0; i < offsetInicio; i++) {
      const vacio = document.createElement("span");
      vacio.className = "cal-empty";
      vacio.setAttribute("aria-hidden", "true");
      calDaysContainer.appendChild(vacio);
    }

    const diasEnMes = new Date(calAnio, calMes + 1, 0).getDate();

    for (let dia = 1; dia <= diasEnMes; dia++) {
      const fechaCelda = new Date(calAnio, calMes, dia);
      const celdaISO = obtenerFechaLocalISO(fechaCelda);
      const esPasado = celdaISO < hoyISO;
      const esMuyLejano = celdaISO > maxISO;
      const esHoy = celdaISO === hoyISO;
      const estaSeleccionado = celdaISO === dateInput.value;

      const btnDia = document.createElement("button");
      btnDia.type = "button";
      btnDia.className = "cal-day";
      btnDia.textContent = String(dia);

      if (esPasado || esMuyLejano) {
        btnDia.disabled = true;
        btnDia.classList.add(esPasado ? "is-past" : "is-out-of-range");
        btnDia.setAttribute("aria-disabled", "true");
        btnDia.setAttribute("aria-label", `${formatearFechaBonita(celdaISO)} (no disponible)`);
      } else {
        btnDia.setAttribute("aria-label", formatearFechaBonita(celdaISO));
        btnDia.setAttribute("aria-pressed", estaSeleccionado ? "true" : "false");
        if (esHoy) btnDia.classList.add("is-today");
        if (estaSeleccionado) btnDia.classList.add("selected");

        btnDia.addEventListener("click", () => {
          const hoyActual = new Date();
          const hoyActualISO = obtenerFechaLocalISO(hoyActual);
          const maxActualISO = obtenerFechaLocalISO(obtenerFechaMaximaLocal(hoyActual));

          if (celdaISO < hoyActualISO) {
            renderCalendario();
            mostrarError("error-step2", "No puedes elegir una fecha pasada 📅");
            return;
          }
          if (celdaISO > maxActualISO) {
            renderCalendario();
            mostrarError(
              "error-step2",
              `Solo puedes elegir hasta el ${formatearFechaBonita(maxActualISO)} 📅`
            );
            return;
          }

          dateInput.value = celdaISO;
          limpiarError("error-step2");
          actualizarResumenFecha();
          renderCalendario();
        });
      }

      calDaysContainer.appendChild(btnDia);
    }
  }

  function actualizarRangoFecha({ corregirFecha = false } = {}) {
    const hoy = new Date();
    const hoyISO = obtenerFechaLocalISO(hoy);
    const maxISO = obtenerFechaLocalISO(obtenerFechaMaximaLocal(hoy));

    if (
      corregirFecha &&
      (!esFechaISOValida(dateInput.value) || dateInput.value < hoyISO || dateInput.value > maxISO)
    ) {
      dateInput.value = hoyISO;
      calAnio = hoy.getFullYear();
      calMes = hoy.getMonth();
    }

    actualizarResumenFecha();
    renderCalendario();
  }

  calPrevBtn.addEventListener("click", () => {
    const hoy = new Date();
    if (calAnio === hoy.getFullYear() && calMes === hoy.getMonth()) return;
    calMes--;
    if (calMes < 0) {
      calMes = 11;
      calAnio--;
    }
    renderCalendario();
  });

  calNextBtn.addEventListener("click", () => {
    const maxFecha = obtenerFechaMaximaLocal(new Date());
    if (
      calAnio > maxFecha.getFullYear() ||
      (calAnio === maxFecha.getFullYear() && calMes >= maxFecha.getMonth())
    ) {
      return;
    }
    calMes++;
    if (calMes > 11) {
      calMes = 0;
      calAnio++;
    }
    renderCalendario();
  });

  actualizarRangoFecha({ corregirFecha: true });

  // Renderizar opciones de horario + selector desplegable para "Tú dime la hora"
  const timeContainer = document.getElementById("time-options");
  const customTimeWrap = document.getElementById("custom-time-wrap");
  const customTimeInput = document.getElementById("custom-time-input");
  const timeChips = [];

  function sincronizarHoraPersonalizada() {
    limpiarError("error-step2");
    state.horario = customTimeInput.value ? formatearHora12h(customTimeInput.value) : "";
  }

  customTimeInput.addEventListener("input", sincronizarHoraPersonalizada);
  customTimeInput.addEventListener("change", sincronizarHoraPersonalizada);

  (CONFIG.horarios || []).forEach((item) => {
    const label = obtenerLabelHorario(item);
    const esPersonalizada = esOpcionHoraPersonalizada(item);

    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "option-chip";
    chip.setAttribute("aria-pressed", "false");
    chip.textContent = label;

    chip.addEventListener("click", () => {
      timeChips.forEach((entry) => {
        entry.classList.remove("selected");
        entry.setAttribute("aria-pressed", "false");
      });
      chip.classList.add("selected");
      chip.setAttribute("aria-pressed", "true");

      state.horarioSeleccionado = true;
      state.esHoraPersonalizada = esPersonalizada;
      limpiarError("error-step2");

      if (esPersonalizada) {
        customTimeWrap.hidden = false;
        state.horario = customTimeInput.value ? formatearHora12h(customTimeInput.value) : "";
        customTimeWrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        customTimeWrap.hidden = true;
        state.horario = label;
      }
    });

    timeContainer.appendChild(chip);
    timeChips.push(chip);
  });

  // Lógica del botón "No" con soporte para GIFs y movimiento en pantalla táctil
  const btnNo = document.getElementById("btn-no");
  const btnYes = document.getElementById("btn-yes");

  function renderBotonNo(item) {
    const el = document.getElementById("btn-no");
    if (!item) return;

    const esTexto = typeof item === "string";
    const tipo = esTexto ? "texto" : item.tipo;
    const valor = esTexto ? item : item.valor;

    if (tipo === "gif") {
      el.classList.add("is-gif");
      el.textContent = "";
      el.setAttribute("aria-label", item.alt || "No");

      const img = document.createElement("img");
      img.src = valor;
      img.alt = item.alt || "No";
      img.draggable = false;
      el.appendChild(img);
    } else {
      el.classList.remove("is-gif");
      el.removeAttribute("aria-label");
      el.textContent = valor;
    }
  }

  function precargarGifsBotonNo() {
    const items = [CONFIG.botonNoInicial, ...(CONFIG.frasesBotonNo || [])];
    items.forEach((item) => {
      if (item && typeof item === "object" && item.tipo === "gif" && item.valor) {
        const img = new Image();
        img.src = item.valor;
      }
    });
  }

  renderBotonNo(CONFIG.botonNoInicial || CONFIG.textos.botonNoInicial);
  precargarGifsBotonNo();

  function posicionarBotonNoDentroDePantalla() {
    const vw = window.visualViewport ? window.visualViewport.width : window.innerWidth;
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const padX = 16;
    const padTop = vh < 550 ? 20 : 72;
    const padBottom = vh < 550 ? 20 : 82;

    const noRect = btnNo.getBoundingClientRect();
    const yesRect = btnYes.getBoundingClientRect();

    const maxX = Math.max(padX, vw - noRect.width - padX);
    const maxY = Math.max(padTop, vh - noRect.height - padBottom);

    let randomX = padX;
    let randomY = padTop;

    for (let i = 0; i < 20; i++) {
      const candidateX = Math.floor(padX + Math.random() * (maxX - padX + 1));
      const candidateY = Math.floor(padTop + Math.random() * (maxY - padTop + 1));

      const margen = 12;
      const seSolapa =
        candidateX < yesRect.right + margen &&
        candidateX + noRect.width > yesRect.left - margen &&
        candidateY < yesRect.bottom + margen &&
        candidateY + noRect.height > yesRect.top - margen;

      randomX = candidateX;
      randomY = candidateY;
      if (!seSolapa) break;
    }

    btnNo.style.left = `${randomX}px`;
    btnNo.style.top = `${randomY}px`;
  }

  function escaparBotonNo(e) {
    if (e && e.type === "pointerenter" && e.pointerType !== "mouse") return;
    if (e && (e.type === "touchstart" || e.type === "click")) {
      e.preventDefault();
    }

    const ahora = Date.now();
    if (ahora - ultimoEscape < 220) return;
    ultimoEscape = ahora;

    state.intentosNo++;

    const esMovil = window.innerWidth <= 520;
    const maxFont = esMovil ? 1.65 : 2.3;
    const maxPadY = esMovil ? 22 : 30;
    const maxPadX = esMovil ? 32 : 52;

    const nuevoFontSize = Math.min(1.05 + state.intentosNo * 0.14, maxFont);
    const nuevoPaddingY = Math.min(14 + state.intentosNo * 2, maxPadY);
    const nuevoPaddingX = Math.min(24 + state.intentosNo * 5, maxPadX);
    btnYes.style.fontSize = `${nuevoFontSize}rem`;
    btnYes.style.padding = `${nuevoPaddingY}px ${nuevoPaddingX}px`;

    if (btnNo.parentElement !== document.body) {
      document.body.appendChild(btnNo);
    }

    if (CONFIG.frasesBotonNo && CONFIG.frasesBotonNo.length > 0) {
      const indice = (state.intentosNo - 1) % CONFIG.frasesBotonNo.length;
      renderBotonNo(CONFIG.frasesBotonNo[indice]);
    }

    btnNo.style.position = "fixed";
    btnNo.style.right = "auto";
    btnNo.style.bottom = "auto";
    btnNo.style.margin = "0";
    btnNo.style.maxWidth = "calc(100vw - 32px)";

    posicionarBotonNoDentroDePantalla();
  }

  btnNo.addEventListener("pointerenter", escaparBotonNo);
  btnNo.addEventListener("touchstart", escaparBotonNo, { passive: false });
  btnNo.addEventListener("click", escaparBotonNo);

  window.addEventListener("resize", () => {
    if (btnNo.style.position === "fixed" && btnNo.style.display !== "none") {
      posicionarBotonNoDentroDePantalla();
    }
  });

  // Navegación entre pasos
  function showStep(stepNumber, hacerScroll = true) {
    document.querySelectorAll(".card").forEach((c) => c.classList.remove("active"));
    document.getElementById(`step-${stepNumber}`).classList.add("active");

    const ocultarStickers = stepNumber === 0 && introCfg.mostrarStickers === false;
    document.body.classList.toggle("hide-stickers", ocultarStickers);

    btnNo.style.display = stepNumber === 1 ? "" : "none";

    if (hacerScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  // Arrancar siempre en la portada
  showStep(0, false);

  btnContinue.addEventListener("click", () => {
    showStep(1);
  });

  btnYes.addEventListener("click", () => {
    lanzarConfeti(70, 60);
    actualizarRangoFecha({ corregirFecha: true });
    showStep(2);
  });

  document.getElementById("btn-to-step3").addEventListener("click", () => {
    const fechaVal = dateInput.value;
    const hoy = new Date();
    const hoyISO = obtenerFechaLocalISO(hoy);
    const maxISO = obtenerFechaLocalISO(obtenerFechaMaximaLocal(hoy));

    if (!esFechaISOValida(fechaVal)) {
      mostrarError("error-step2", "¡Elige un día en el calendario! 📅");
      return;
    }

    if (fechaVal < hoyISO) {
      actualizarRangoFecha({ corregirFecha: true });
      mostrarError("error-step2", "No puedes elegir una fecha pasada. Actualicé el calendario 📅");
      return;
    }

    if (fechaVal > maxISO) {
      actualizarRangoFecha({ corregirFecha: true });
      mostrarError(
        "error-step2",
        `Solo puedes elegir dentro del próximo mes (hasta el ${formatearFechaBonita(maxISO)}) 📅`
      );
      return;
    }

    if (!state.horarioSeleccionado) {
      mostrarError("error-step2", "¡Elige un horario para continuar! ⏰");
      return;
    }

    if (state.esHoraPersonalizada) {
      if (!customTimeInput.value) {
        mostrarError("error-step2", "¡Selecciona o escribe la hora que prefieras! ⏰");
        return;
      }
      state.horario = formatearHora12h(customTimeInput.value);
    }

    limpiarError("error-step2");
    state.fecha = fechaVal;
    showStep(3);
  });

  document.getElementById("btn-back-step2").addEventListener("click", () => {
    limpiarError("error-step3");
    actualizarRangoFecha({ corregirFecha: true });
    showStep(2);
  });

  // Cerrar teclado en móvil al presionar Listo y limpiar error al escribir
  const extraNoteInput = document.getElementById("extra-note");
  extraNoteInput.addEventListener("input", () => {
    if (extraNoteInput.value.trim()) {
      limpiarError("error-step3");
    }
  });
  extraNoteInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      extraNoteInput.blur();
    }
  });

  // Construir resumen de forma segura sin innerHTML
  function renderResumen(datos) {
    const box = document.getElementById("summary-box");
    box.innerHTML = "";
    datos.forEach(([etiqueta, valor]) => {
      const row = document.createElement("div");
      row.className = "summary-row";
      const strong = document.createElement("strong");
      strong.textContent = `${etiqueta}: `;
      row.appendChild(strong);
      row.appendChild(document.createTextNode(valor));
      box.appendChild(row);
    });
  }

  // Envío silencioso al correo al confirmar
  const btnConfirm = document.getElementById("btn-confirm");

  btnConfirm.addEventListener("click", async () => {
    const hoy = new Date();
    const hoyISO = obtenerFechaLocalISO(hoy);
    const maxISO = obtenerFechaLocalISO(obtenerFechaMaximaLocal(hoy));

    if (!state.fecha || state.fecha < hoyISO || state.fecha > maxISO) {
      actualizarRangoFecha({ corregirFecha: true });
      showStep(2);
      mostrarError(
        "error-step2",
        `Elige una fecha entre hoy y el ${formatearFechaBonita(maxISO)} 📅`
      );
      return;
    }

    const notaTexto = extraNoteInput.value.trim();

    if (!state.comida && !notaTexto) {
      mostrarError("error-step3", "¡Elige alguna opción de comida o escribe que te gustaría! 🍽️");
      extraNoteInput.focus();
      return;
    }

    limpiarError("error-step3");
    if (document.activeElement) document.activeElement.blur();

    const comidaFinal = state.comida || "Otra opción (ver nota)";
    state.nota = notaTexto || "Ninguna";
    const fechaLegible = formatearFechaBonita(state.fecha);

    btnConfirm.disabled = true;
    btnConfirm.textContent = "Agendando...";

    if (CONFIG.web3formsAccessKey && CONFIG.web3formsAccessKey !== "PEGA_AQUI_TU_ACCESS_KEY") {
      try {
        await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            access_key: CONFIG.web3formsAccessKey,
            subject: CONFIG.emailSubject,
            from_name: "Invitación Web Interactiva 💖",
            Fecha_Elegida: fechaLegible,
            Horario: state.horario,
            Comida_Favorita: comidaFinal,
            Algo_Distinto: state.nota,
            Veces_Que_Intento_Darle_Al_No: `${state.intentosNo} veces 😄`
          })
        });
      } catch (error) {
        console.error("Error enviando notificación:", error);
      }
    } else {
      console.warn("⚠️ Modo prueba: Pega tu Access Key de Web3Forms en config.js para recibir el correo real.");
    }

    const resumenDatos = [
      ["📅 Fecha", fechaLegible],
      ["⏰ Horario", state.horario]
    ];

    if (state.comida) {
      resumenDatos.push(["🍽️ Comida", state.comida]);
      if (notaTexto) resumenDatos.push(["💬 Algo distinto", notaTexto]);
    } else {
      resumenDatos.push(["🍽️ Quisiera...", notaTexto]);
    }

    renderResumen(resumenDatos);

    showStep(4);
    lanzarConfeti(130, 90);
  });

  // Pantalla de despedida (Paso 5)
  const byeBadge = document.getElementById("bye-badge");
  const byeTitle = document.getElementById("bye-title");
  const byeMessage = document.getElementById("bye-message");
  const byeGif = document.getElementById("bye-gif");
  const byeGifWrap = byeGif ? byeGif.closest(".bye-gif-wrap") : null;
  const btnExit = document.getElementById("btn-exit");
  const btnBackSummary = document.getElementById("btn-back-summary");

  if (byeBadge) {
    if (CONFIG.textos.badgeDespedida) {
      byeBadge.textContent = CONFIG.textos.badgeDespedida;
      byeBadge.style.display = "";
    } else {
      byeBadge.style.display = "none";
    }
  }

  if (byeTitle) {
    byeTitle.textContent = CONFIG.textos.tituloDespedida || "Misión cumplida";
  }

  if (byeMessage) {
    byeMessage.textContent = CONFIG.textos.mensajeDespedida || "Ya puedes cerrar esto.";
  }

  if (byeGif && byeGifWrap) {
    if (CONFIG.textos.gifDespedida) {
      byeGif.src = CONFIG.textos.gifDespedida;
      byeGif.alt = CONFIG.textos.altGifDespedida || "Misión cumplida";
      byeGifWrap.style.display = "";
    } else {
      byeGifWrap.style.display = "none";
    }
  }

  if (btnExit && CONFIG.textos.botonSalir) {
    btnExit.textContent = CONFIG.textos.botonSalir;
  }

  if (btnExit) {
    btnExit.addEventListener("click", () => {
      showStep(5);
    });
  }

  if (btnBackSummary) {
    btnBackSummary.addEventListener("click", () => {
      showStep(4);
    });
  }
});