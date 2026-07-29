export class ProgramacionSemanal {

    constructor() {

        this.servicios = {};
    }

    guardarServicio(servicio) {

        this.servicios[servicio.dia] = servicio;
    }

    obtenerServicio(dia) {

        return this.servicios[dia] ?? null;
    }

    eliminarServicio(dia) {

        delete this.servicios[dia];
    }

    obtenerTodos() {

        return Object.values(this.servicios);
    }

}