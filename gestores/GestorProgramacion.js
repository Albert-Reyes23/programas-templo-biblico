import { ProgramacionSemanal } from "../modelos/ProgramacionSemanal.js";
import { Servicio } from "../modelos/Servicio.js";

export class GestorProgramacion {

    constructor() {

        this.CLAVE_STORAGE =
            "programacion_iglesia";

        this.programacion =
            new ProgramacionSemanal();

        this.cargar();
    }

    guardar(datos) {

        const servicio =
            new Servicio(datos);

        this.programacion
            .guardarServicio(servicio);

        this.guardarEnStorage();
    }

    eliminar(dia) {

        this.programacion
            .eliminarServicio(dia);

        this.guardarEnStorage();
    }

    obtener(dia) {

        return this.programacion
            .obtenerServicio(dia);
    }

    obtenerTodos() {

        return this.programacion
            .obtenerTodos();
    }

    guardarEnStorage() {

        localStorage.setItem(
            this.CLAVE_STORAGE,
            JSON.stringify(
                this.programacion.servicios
            )
        );
    }

    cargar() {

        const datosGuardados =
            localStorage.getItem(
                this.CLAVE_STORAGE
            );

        if (!datosGuardados) return;

        const servicios =
            JSON.parse(datosGuardados);

        Object.values(servicios)
            .forEach(servicio => {

                this.programacion
                    .guardarServicio(
                        new Servicio(servicio)
                    );

            });
    }

}