export function abrirDrawer() {
    const drawer = document.getElementById("drawer");
    const overlay = document.getElementById("drawerOverlay");
    
    if (drawer) drawer.classList.add("open");
    if (overlay) overlay.classList.add("open");
    
    document.body.style.overflow = "hidden";
}

export function cerrarDrawer() {
    const drawer = document.getElementById("drawer");
    const overlay = document.getElementById("drawerOverlay");
    
    if (drawer) drawer.classList.remove("open");
    if (overlay) overlay.classList.remove("open");
    
    document.body.style.overflow = "";
}

export function abrirModal() {
    const modal = document.getElementById("modalOverlay");
    if (modal) modal.classList.add("open");
}

export function cerrarModal() {
    const modal = document.getElementById("modalOverlay");
    if (modal) modal.classList.remove("open");
}

export function toggleAcordeon(id) {
    const btn = document.getElementById(`btn-${id}`);
    const content = document.getElementById(`acc-${id}`);
    
    if (btn) btn.classList.toggle("open");
    if (content) content.classList.toggle("open");
}

export function seleccionarChip(elemento, campoId) {
    const chips = elemento.closest(".chips");
    if (chips) {
        chips.querySelectorAll(".chip").forEach(chip => {
            chip.classList.remove("active");
        });
    }
    
    elemento.classList.add("active");
    
    const campo = document.getElementById(campoId);
    if (campo) {
        campo.value = elemento.dataset.val;
    }

    if (campoId === "modalidad") {
        actualizarEstadoDiaLibre(elemento.dataset.val === "Libre");
    }
}

export function actualizarEstadoDiaLibre(esDiaLibre) {
    const drawer = document.getElementById("drawer");
    if (!drawer) return;

    drawer.classList.toggle("is-free-day", esDiaLibre);

    drawer.querySelectorAll(".service-only input, .service-only select, .service-only textarea, .service-only button")
        .forEach(campo => {
            campo.disabled = esDiaLibre;
            if (esDiaLibre && "value" in campo) campo.value = "";
        });
}

export function limpiarChips() {
    const chips = document.querySelectorAll(".chip");
    chips.forEach(chip => chip.classList.remove("active"));
    
    const modalidad = document.getElementById("modalidad");
    if (modalidad) modalidad.value = "";
}

export function mostrarNotif(msg, tipo = "ok") {
    const el = document.getElementById("notif");
    if (!el) return;

    el.textContent = msg;
    el.className = tipo === "ok" ? "notif-ok" : "notif-err";
    el.style.display = "block";

    setTimeout(() => {
        el.className = "";
        el.style.display = "none";
        el.textContent = "";
    }, 3000);
}

export function enviarWhatsApp() {
    // Obtener número guardado en ajustes
    let telefono = "";
    try {
        const ajustes = JSON.parse(localStorage.getItem("ajustes_iglesia") ?? "{}");
        telefono = ajustes.telefonoWhatsApp ?? "";
    } catch { }

    const semana = document.getElementById("topbarSemana")?.textContent ?? "";
    const texto = encodeURIComponent(`📋 Programación Semanal — ${semana}`);

    const baseUrl = telefono
        ? `https://wa.me/${telefono}?text=${texto}`
        : `https://web.whatsapp.com/`;

    window.open(baseUrl, "_blank");
    mostrarNotif("WhatsApp abierto. Comparte la programación.", "ok");
}
