export class RenderizadorDias {

    constructor(contenedor) {
        this.contenedor = contenedor;
        this.DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
        this.filtroTipo = "";
        this.filtroModalidad = "";
    }

    setFiltros(filtroTipo, filtroModalidad) {
        this.filtroTipo = filtroTipo || "";
        this.filtroModalidad = filtroModalidad || "";
    }

    hora12(hora24) {
        if (!hora24) return "";
        const [hStr, mStr] = hora24.split(":");
        let h = parseInt(hStr, 10);
        const ampm = h >= 12 ? "pm" : "am";
        h = h % 12 || 12;
        return `${h}:${mStr}${ampm}`;
    }

    crearFila(icono, etiqueta, valor) {
        if (!valor) return "";
        return `
            <div class="info-row">
                <i class="${icono}"></i>
                <b>${etiqueta}:</b>
                <span>${this.escapeHtml(valor)}</span>
            </div>
        `;
    }

    escapeHtml(texto) {
        if (!texto) return "";
        const div = document.createElement('div');
        div.textContent = texto;
        return div.innerHTML;
    }

    deberiaMostrar(servicio) {
        if (!servicio) return true;
        
        if (this.filtroTipo && servicio.tipoServicio !== this.filtroTipo) {
            return false;
        }
        
        if (this.filtroModalidad && servicio.modalidad !== this.filtroModalidad) {
            return false;
        }
        
        return true;
    }

    renderizar(servicios) {
        if (!this.contenedor) {
            console.error("Contenedor no encontrado");
            return;
        }
        
        this.contenedor.innerHTML = "";

        this.DIAS.forEach(dia => {
            const servicio = servicios.find(s => s.dia === dia);
            
            // Aplicar filtros
            if (!this.deberiaMostrar(servicio)) {
                return;
            }

            const card = document.createElement("div");
            card.className = "day-card";

            if (servicio) {
                const badgeClase = servicio.modalidad === "Virtual"
                    ? "badge-virtual"
                    : servicio.modalidad === "Libre"
                        ? "badge-libre"
                        : "badge-presencial";

                const esDomingo = servicio.dia === "Domingo";
                const tipoServicio = esDomingo
                    ? "Culto de Santa Cena"
                    : servicio.tipoServicio;

                card.innerHTML = `
                    <div class="day-card-head">
                        <div class="day-name">${dia}</div>
                        <div class="edit-link" onclick="window.editarDia('${dia}')">
                            <i class="fas fa-edit"></i>
                            Editar
                        </div>
                    </div>
                    <div class="day-card-body">
                        <div style="margin-bottom:8px;">
                            <span class="badge ${badgeClase}">${servicio.modalidad || "Presencial"}</span>
                            ${servicio.modalidad === "Libre" ? "" : `<span class="service-type">${this.escapeHtml(tipoServicio)}</span>`}
                        </div>
                        ${this.crearFila("fas fa-clock", "Hora", this.hora12(servicio.hora))}
                        ${this.crearFila("fas fa-map-marker-alt", "Lugar", servicio.lugar)}
                        ${this.crearFila("fas fa-user-tie", "Dirige", servicio.dirige)}
                        ${this.crearFila("fas fa-microphone", "Predica", servicio.predica)}
                        ${esDomingo ? "" : this.crearFila("fas fa-star", "Actividad", servicio.actividad)}
                        ${esDomingo ? "" : this.crearFila("fas fa-music", "Especial", servicio.especiales)}
                        ${esDomingo ? "" : this.crearFila("fas fa-sticky-note", "Notas", servicio.notas)}
                    </div>
                `;
            } else {
                card.innerHTML = `
                    <div class="day-card-head">
                        <div class="day-name">${dia}</div>
                        <div class="edit-link" onclick="window.abrirDrawer(); setTimeout(() => { const diaSelect = document.getElementById('dia'); if(diaSelect) diaSelect.value='${dia}'; }, 50);">
                            <i class="fas fa-plus"></i>
                            Agregar
                        </div>
                    </div>
                    <div class="day-card-body">
                        <div class="empty-msg">Sin programación para este día</div>
                    </div>
                `;
            }
            this.contenedor.appendChild(card);
        });
    }
}
