import { GestorProgramacion } from "../gestores/GestorProgramacion.js";
import { InterfazProgramacion } from "../ui/InterfazProgramacion.js";
import { RenderizadorDias } from "../renderizadores/RenderizadorDias.js";
import { GeneradorPDF } from "../pdf/GeneradorPDF.js";
import { cerrarDrawer, mostrarNotif } from "../ui/UtilidadesInterfaz.js";
import { GeneradorImagen } from "../generarimg/GeneradorImagen.js";

export class ControladorProgramacion {

    constructor() {
        this.gestor = new GestorProgramacion();
        this.interfaz = new InterfazProgramacion();
        this.renderizador = new RenderizadorDias(
            document.getElementById("daysContainer")
        );
        this.generadorPDF = new GeneradorPDF();
        this.generadorImagen = new GeneradorImagen({
            logoUrl: "./img/3.png",
            nombreArchivo: "Programacion_Semanal_TBO.png",
            semanaNumero: 1
        });
        this.inicializar();
    }

    inicializar() {
        this.renderizar();

        const tipoServicio = document.getElementById("tipoServicio");
        if (tipoServicio) {
            tipoServicio.addEventListener("change", () => {
                const contenedor = document.getElementById("domingoExtra");
                if (contenedor) {
                    contenedor.style.display = tipoServicio.value === "Servicio Dominical" ? "block" : "none";
                }
            });
        }
    }

    guardar() {
        console.log("Guardando servicio...");
        const datos = this.interfaz.leerFormulario();

        if (!datos.dia) {
            mostrarNotif("❌ Debe seleccionar un día", "err");
            return;
        }

        if (datos.modalidad !== "Libre" && !datos.tipoServicio) {
            mostrarNotif("❌ Debe seleccionar un tipo de servicio", "err");
            return;
        }

        this.gestor.guardar(datos);
        this.renderizar();
        this.interfaz.limpiarFormulario();
        cerrarDrawer();
        mostrarNotif("✅ Programación guardada correctamente", "ok");
        
        // Actualizar estadísticas
        this.actualizarStats();
    }

    editar(dia) {
        console.log("Editando día:", dia);
        const servicio = this.gestor.obtener(dia);
        if (!servicio) {
            console.log("No se encontró servicio para:", dia);
            return;
        }

        this.interfaz.llenarFormulario(servicio);
        
        // Abrir el drawer
        abrirDrawer();
    }

    eliminar(dia) {
        const confirmar = confirm(`¿Eliminar la programación de ${dia}?`);
        if (!confirmar) return;

        this.gestor.eliminar(dia);
        this.renderizar();
        this.interfaz.limpiarFormulario();
        mostrarNotif(`✅ Programación de ${dia} eliminada`, "ok");
        
        // Actualizar estadísticas
        this.actualizarStats();
    }

    limpiarFormulario() {
        this.interfaz.limpiarFormulario();
    }

    renderizar() {
        console.log("Renderizando...");
        const servicios = this.gestor.obtenerTodos();
        const filtroTipo = document.getElementById('filterTipo')?.value || '';
        const filtroMod = document.getElementById('filterMod')?.value || '';
        
        this.renderizador.setFiltros(filtroTipo, filtroMod);
        this.renderizador.renderizar(servicios);
        this.actualizarStats();
    }
    
    renderizarSinActualizarStats() {
        console.log("Renderizando sin actualizar stats...");
        const servicios = this.gestor.obtenerTodos();
        this.renderizador.renderizar(servicios);
    }
    
    actualizarStats() {
        const todosLosServicios = this.gestor.obtenerTodos();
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

    generarPDF() {
        this.generadorPDF.generar(this.gestor.obtenerTodos());
    }

    async generarImagen() {
        try {
            const imagen = await this.generadorImagen.generar(this.gestor.obtenerTodos());
            if (!imagen) return;
            mostrarNotif("✅ Imagen generada correctamente", "ok");
        } catch (error) {
            console.error("Error al generar la imagen:", error);
            mostrarNotif("❌ No se pudo generar la imagen", "err");
        }
    }
}

// Necesitamos importar abrirDrawer aquí también
function abrirDrawer() {
    const drawer = document.getElementById("drawer");
    const overlay = document.getElementById("drawerOverlay");
    
    if (drawer) drawer.classList.add("open");
    if (overlay) overlay.classList.add("open");
    
    document.body.style.overflow = "hidden";
}
