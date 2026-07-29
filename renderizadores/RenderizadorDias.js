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

                let informacionExtra = "";

                if (servicio.tipoServicio === "Servicio Dominical") {
                    const alabanza = [
                        servicio.guitarras && `Guitarras: ${this.escapeHtml(servicio.guitarras)}`,
                        servicio.bateria && `Batería: ${this.escapeHtml(servicio.bateria)}`,
                        servicio.teclado && `Teclado: ${this.escapeHtml(servicio.teclado)}`,
                        servicio.vocalistas && `Vocalistas: ${this.escapeHtml(servicio.vocalistas)}`,
                        servicio.sonido && `Sonido: ${this.escapeHtml(servicio.sonido)}`
                    ].filter(Boolean);

                    const simbolos = [
                        servicio.pan && `Pan: ${this.escapeHtml(servicio.pan)}`,
                        servicio.vino && `Vino: ${this.escapeHtml(servicio.vino)}`,
                        servicio.oraSimbolo && `Ora: ${this.escapeHtml(servicio.oraSimbolo)}`
                    ].filter(Boolean);

                    if (alabanza.length || simbolos.length) {
                        informacionExtra = `<div class="card-special">`;
                        if (alabanza.length) {
                            informacionExtra += `<div class="card-special-title">🎵 Alabanza</div>`;
                            alabanza.forEach(item => {
                                informacionExtra += `<div class="info-row" style="font-size:.82rem;margin-bottom:4px;"><span>${item}</span></div>`;
                            });
                        }
                        if (simbolos.length) {
                            informacionExtra += `<div class="card-special-title" style="margin-top:8px;">🕊️ Símbolos</div>`;
                            simbolos.forEach(item => {
                                informacionExtra += `<div class="info-row" style="font-size:.82rem;margin-bottom:4px;"><span>${item}</span></div>`;
                            });
                        }
                        informacionExtra += `</div>`;
                    }
                }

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
                            <span style="font-size:.78rem;margin-left:6px;color:var(--navy);font-weight:700;">${this.escapeHtml(servicio.tipoServicio)}</span>
                        </div>
                        ${this.crearFila("fas fa-clock", "Hora", this.hora12(servicio.hora))}
                        ${this.crearFila("fas fa-map-marker-alt", "Lugar", servicio.lugar)}
                        ${this.crearFila("fas fa-user-tie", "Dirige", servicio.dirige)}
                        ${this.crearFila("fas fa-microphone", "Predica", servicio.predica)}
                        ${this.crearFila("fas fa-star", "Actividad", servicio.actividad)}
                        ${this.crearFila("fas fa-music", "Especial", servicio.especiales)}
                        ${this.crearFila("fas fa-sticky-note", "Notas", servicio.notas)}
                        ${informacionExtra}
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