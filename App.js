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
});
