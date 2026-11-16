export class Servicio {

    constructor(datos = {}) {

        this.dia = datos.dia ?? "";
        const esDomingo = this.dia === "Domingo";

        this.modalidad = esDomingo && datos.modalidad === "Libre"
            ? "Presencial"
            : datos.modalidad ?? "";

        this.tipoServicio = this.modalidad === "Libre"
            ? "Día libre"
            : esDomingo
                ? "Culto de Santa Cena"
                : datos.tipoServicio ?? "";

        this.hora = datos.hora ?? "";
        this.lugar = datos.lugar ?? "";

        this.dirige = datos.dirige ?? "";
        this.predica = datos.predica ?? "";

        this.actividad = esDomingo ? "" : datos.actividad ?? "";
        this.especiales = esDomingo ? "" : datos.especiales ?? "";
        this.notas = esDomingo ? "" : datos.notas ?? "";

    }

    esDominical() {

        return this.dia === "Domingo";
    }

    esLibre() {

        return this.modalidad === "Libre";
    }

}
