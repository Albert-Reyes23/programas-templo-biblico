import { ControladorProgramacion } from "./controladores/ControladorProgramacion.js";
import { GestorAjustes } from "./gestores/GestorAjustes.js";
import { abrirDrawer, cerrarDrawer, cerrarModal, toggleAcordeon, seleccionarChip, enviarWhatsApp, mostrarNotif } from "./ui/UtilidadesInterfaz.js";

// ── Aplicar ajustes guardados antes de mostrar nada ──
const gestorAjustes = new GestorAjustes();
gestorAjustes.aplicar();

// Función para aplicar el tema guardado
function aplicarTemaGuardado() {
    const savedTheme = localStorage.getItem('theme');
    const esOscuro = savedTheme === 'dark';
    document.body.classList.toggle('dark-mode', esOscuro);
    document.documentElement.classList.toggle('dark-mode', esOscuro);
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
        'content',
        esOscuro ? '#0d1420' : '#eef2f7'
    );
}

// Aplicar tema al cargar
aplicarTemaGuardado();

// Escuchar cambios en localStorage
window.addEventListener('storage', (e) => {
    if (e.key === 'theme') {
        aplicarTemaGuardado();
    }
});

// ── Controlador principal ─────────────────────────────
const controlador = new ControladorProgramacion();

// Guardar referencia global
window.controlador = controlador;
window.gestorAjustes = gestorAjustes;

// Función para actualizar estadísticas
function actualizarStats() {
    const todosLosServicios = controlador.gestor.obtenerTodos();
    const filtroTipo = document.getElementById('filterTipo')?.value || '';
    const filtroMod = document.getElementById('filterMod')?.value || '';
    
    let serviciosFiltrados = todosLosServicios;
    if (filtroTipo) {
        serviciosFiltrados = serviciosFiltrados.filter(s => s.tipoServicio === filtroTipo);
    }
    if (filtroMod) {
        serviciosFiltrados = serviciosFiltrados.filter(s => s.modalidad === filtroMod);
    }
    
    const total = serviciosFiltrados.length;
    const presenciales = serviciosFiltrados.filter(s => s.modalidad === "Presencial").length;
    const virtuales = serviciosFiltrados.filter(s => s.modalidad === "Virtual").length;
    const libres = serviciosFiltrados.filter(s => s.modalidad === "Libre").length;
    
    const statTotal = document.getElementById('statTotal');
    const statPres = document.getElementById('statPres');
    const statVirt = document.getElementById('statVirt');
    const statLibre = document.getElementById('statLibre');
    
    if (statTotal) statTotal.textContent = total;
    if (statPres) statPres.textContent = presenciales;
    if (statVirt) statVirt.textContent = virtuales;
    if (statLibre) statLibre.textContent = libres;
}

// Función para aplicar filtros (sin recursión)
window.aplicarFiltros = function() {
    const filtroTipo = document.getElementById('filterTipo')?.value || '';
    const filtroMod = document.getElementById('filterMod')?.value || '';
    
    if (controlador && controlador.renderizador) {
        controlador.renderizador.setFiltros(filtroTipo, filtroMod);
        controlador.renderizarSinActualizarStats();
        actualizarStats();
    }
};

// ── Exponer funciones al HTML ──
window.guardar = () => {
    console.log("Guardar llamado");
    controlador.guardar();
};

window.generarPDF = () => {
    console.log("PDF llamado");
    controlador.generarPDF();
};

window.editarDia = (dia) => {
    console.log("Editar día:", dia);
    controlador.editar(dia);
};

window.eliminar = (dia) => {
    console.log("Eliminar día:", dia);
    controlador.eliminar(dia);
};

window.limpiarFormulario = () => {
    console.log("Limpiar formulario");
    controlador.limpiarFormulario();
};

window.abrirDrawer = () => {
    console.log("Abrir drawer");
    controlador.limpiarFormulario();
    abrirDrawer();
};

window.generarImagen = () => {
    console.log("Imagen llamada");
    controlador.generarImagen();
};

window.cerrarDrawer = cerrarDrawer;
window.cerrarModal = cerrarModal;
window.toggleAcordeon = toggleAcordeon;
window.seleccionarChip = seleccionarChip;
window.enviarWhatsApp = enviarWhatsApp;
window.mostrarNotif = mostrarNotif;

// Event listeners cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    const filterTipo = document.getElementById('filterTipo');
    const filterMod = document.getElementById('filterMod');
    
    if (filterTipo) {
        filterTipo.addEventListener('change', () => window.aplicarFiltros());
    }
    if (filterMod) {
        filterMod.addEventListener('change', () => window.aplicarFiltros());
    }
    
    // Inicializar estadísticas
    setTimeout(() => {
        actualizarStats();
    }, 100);

    inicializarProgramacionMensual();
});

// ── Programación mensual ────────────────────────────────────────────────────
const CLAVE_MENSUAL = 'programacion_mensual_iglesia';
let mesVisible = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let actividadesMensuales = [];

const escaparHTML = (valor = '') => String(valor).replace(/[&<>'"]/g, caracter => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' })[caracter]);
const fechaISO = fecha => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
const etiquetaMes = fecha => fecha.toLocaleDateString('es-DO', { month: 'long', year: 'numeric' }).replace(/^./, letra => letra.toUpperCase());

function cargarActividadesMensuales() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_MENSUAL) || '[]');
        actividadesMensuales = Array.isArray(datos) ? datos : [];
    } catch (_) { actividadesMensuales = []; }
}

function guardarActividadesMensuales() {
    localStorage.setItem(CLAVE_MENSUAL, JSON.stringify(actividadesMensuales));
}

function obtenerActividadesDelMes() {
    const prefijo = `${mesVisible.getFullYear()}-${String(mesVisible.getMonth() + 1).padStart(2, '0')}`;
    return actividadesMensuales.filter(actividad => actividad.fecha?.startsWith(prefijo)).sort((a, b) => `${a.fecha}${a.hora || ''}`.localeCompare(`${b.fecha}${b.hora || ''}`));
}

function renderizarProgramacionMensual() {
    const picker = document.getElementById('monthlyPicker');
    const titulo = document.getElementById('monthlyTitle');
    if (!picker || !titulo) return;
    picker.value = `${mesVisible.getFullYear()}-${String(mesVisible.getMonth() + 1).padStart(2, '0')}`;
    titulo.textContent = etiquetaMes(mesVisible);
    document.getElementById('monthlySubtitle').textContent = `Agenda y actividades de ${etiquetaMes(mesVisible).toLowerCase()}.`;

    const actividades = obtenerActividadesDelMes();
    const especiales = actividades.filter(a => a.tipo === 'Especial').length;
    const responsables = new Set(actividades.map(a => a.responsable?.trim()).filter(Boolean)).size;
    document.getElementById('monthlySummary').innerHTML = [
        ['Actividades programadas', actividades.length],
        ['Eventos especiales', especiales],
        ['Responsables asignados', responsables]
    ].map(([etiqueta, valor]) => `<div class="month-stat"><small>${etiqueta}</small><strong>${valor}</strong></div>`).join('');
    document.getElementById('monthlyCount').textContent = actividades.length;

    const primerDia = new Date(mesVisible.getFullYear(), mesVisible.getMonth(), 1);
    const ultimoDia = new Date(mesVisible.getFullYear(), mesVisible.getMonth() + 1, 0);
    const inicio = (primerDia.getDay() + 6) % 7;
    const totalCeldas = Math.ceil((inicio + ultimoDia.getDate()) / 7) * 7;
    const hoy = fechaISO(new Date());
    const calendario = document.getElementById('monthCalendar');
    calendario.innerHTML = Array.from({ length: totalCeldas }, (_, indice) => {
        const numero = indice - inicio + 1;
        if (numero < 1 || numero > ultimoDia.getDate()) return '<div class="calendar-day muted"></div>';
        const fecha = `${picker.value}-${String(numero).padStart(2, '0')}`;
        const delDia = actividades.filter(a => a.fecha === fecha);
        return `<button type="button" class="calendar-day ${fecha === hoy ? 'today' : ''}" onclick="abrirActividadMensual(null, '${fecha}')" aria-label="Agregar actividad el ${numero}"><span class="calendar-date">${numero}</span><span class="calendar-events">${delDia.slice(0, 2).map(a => `<span class="calendar-event event-${escaparHTML(a.tipo)}" title="${escaparHTML(a.titulo)}">${escaparHTML(a.titulo)}</span>`).join('')}${delDia.length > 2 ? `<span class="calendar-event">+${delDia.length - 2} más</span>` : ''}</span></button>`;
    }).join('');

    const agenda = document.getElementById('monthlyAgenda');
    agenda.innerHTML = actividades.length ? actividades.map(actividad => {
        const [, , dia] = actividad.fecha.split('-');
        const fecha = new Date(`${actividad.fecha}T12:00:00`);
        const diaSemana = fecha.toLocaleDateString('es-DO', { weekday: 'short' }).replace('.', '');
        const hora = actividad.hora ? `Hora: ${actividad.hora}` : '';
        const meta = [hora, actividad.tipo, actividad.responsable].filter(Boolean).join(' · ');
        return `<button type="button" class="agenda-item" onclick="editarActividadMensual('${actividad.id}')"><span class="agenda-date"><b>${Number(dia)}</b>${diaSemana}</span><span><span class="agenda-title">${escaparHTML(actividad.titulo)}</span><span class="agenda-meta">${escaparHTML(meta || 'Sin detalles adicionales')}</span></span><i class="fas fa-pen agenda-edit"></i></button>`;
    }).join('') : '<div class="agenda-empty"><i class="fas fa-calendar-plus"></i><br><br>Aún no hay actividades para este mes.</div>';
}

function inicializarProgramacionMensual() {
    cargarActividadesMensuales();
    renderizarProgramacionMensual();
    document.getElementById('monthlyPicker')?.addEventListener('change', evento => {
        const [ano, mes] = evento.target.value.split('-').map(Number);
        if (ano && mes) { mesVisible = new Date(ano, mes - 1, 1); renderizarProgramacionMensual(); }
    });
    document.getElementById('monthlyForm')?.addEventListener('submit', evento => {
        evento.preventDefault();
        const id = document.getElementById('monthlyActivityId').value || String(Date.now());
        const actividad = {
            id,
            fecha: document.getElementById('monthlyActivityDate').value,
            titulo: document.getElementById('monthlyActivityTitle').value.trim(),
            hora: document.getElementById('monthlyActivityTime').value,
            tipo: document.getElementById('monthlyActivityType').value,
            responsable: document.getElementById('monthlyActivityLeader').value.trim(),
            notas: document.getElementById('monthlyActivityNotes').value.trim()
        };
        if (!actividad.fecha || !actividad.titulo) return;
        const indice = actividadesMensuales.findIndex(item => item.id === id);
        if (indice >= 0) actividadesMensuales[indice] = actividad; else actividadesMensuales.push(actividad);
        guardarActividadesMensuales();
        mesVisible = new Date(`${actividad.fecha}T12:00:00`);
        cerrarActividadMensual(); renderizarProgramacionMensual(); mostrarNotif('✓ Actividad mensual guardada', 'ok');
    });
}

window.cambiarVista = vista => {
    const mensual = vista === 'mensual';
    document.getElementById('weeklyView').hidden = mensual;
    document.getElementById('monthlyView').hidden = !mensual;
    document.getElementById('weeklyTab').classList.toggle('active', !mensual);
    document.getElementById('monthlyTab').classList.toggle('active', mensual);
    document.getElementById('weeklyTab').setAttribute('aria-selected', String(!mensual));
    document.getElementById('monthlyTab').setAttribute('aria-selected', String(mensual));
    document.getElementById('pageTitle').textContent = mensual ? 'Programación Mensual' : 'Programación Semanal';
    document.getElementById('newServiceButton').hidden = mensual;
    if (mensual) renderizarProgramacionMensual();
};
window.cambiarMes = salto => { mesVisible = new Date(mesVisible.getFullYear(), mesVisible.getMonth() + salto, 1); renderizarProgramacionMensual(); };
window.abrirActividadMensual = (id = null, fecha = null) => {
    const actividad = actividadesMensuales.find(item => item.id === id);
    const modal = document.getElementById('monthlyModal');
    document.getElementById('monthlyForm').reset();
    document.getElementById('monthlyActivityId').value = actividad?.id || '';
    document.getElementById('monthlyActivityDate').value = actividad?.fecha || fecha || fechaISO(mesVisible);
    document.getElementById('monthlyActivityTitle').value = actividad?.titulo || '';
    document.getElementById('monthlyActivityTime').value = actividad?.hora || '';
    document.getElementById('monthlyActivityType').value = actividad?.tipo || 'Culto';
    document.getElementById('monthlyActivityLeader').value = actividad?.responsable || '';
    document.getElementById('monthlyActivityNotes').value = actividad?.notas || '';
    document.getElementById('monthlyModalTitle').textContent = actividad ? 'Editar actividad' : 'Nueva actividad';
    document.getElementById('deleteMonthlyActivity').hidden = !actividad;
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
    setTimeout(() => document.getElementById('monthlyActivityTitle').focus(), 0);
};
window.editarActividadMensual = id => window.abrirActividadMensual(id);
window.cerrarActividadMensual = () => { const modal = document.getElementById('monthlyModal'); modal?.classList.remove('open'); modal?.setAttribute('aria-hidden', 'true'); };
window.eliminarActividadMensual = () => {
    const id = document.getElementById('monthlyActivityId').value;
    if (!id || !confirm('¿Eliminar esta actividad mensual?')) return;
    actividadesMensuales = actividadesMensuales.filter(item => item.id !== id);
    guardarActividadesMensuales(); cerrarActividadMensual(); renderizarProgramacionMensual(); mostrarNotif('Actividad mensual eliminada', 'ok');
};
