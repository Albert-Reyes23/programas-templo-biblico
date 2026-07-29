export class Servicio {

    constructor(datos = {}) {

        this.dia = datos.dia ?? "";

        this.tipoServicio = datos.tipoServicio ?? "";
        this.modalidad = datos.modalidad ?? "";

        this.hora = datos.hora ?? "";
        this.lugar = datos.lugar ?? "";

        this.dirige = datos.dirige ?? "";
        this.predica = datos.predica ?? "";

        this.actividad = datos.actividad ?? "";
        this.especiales = datos.especiales ?? "";
        this.notas = datos.notas ?? "";

        this.guitarras = datos.guitarras ?? "";
        this.bateria = datos.bateria ?? "";
        this.teclado = datos.teclado ?? "";
        this.vocalistas = datos.vocalistas ?? "";
        this.sonido = datos.sonido ?? "";

        this.pan = datos.pan ?? "";
        this.vino = datos.vino ?? "";
        this.oraSimbolo = datos.oraSimbolo ?? "";
    }

    esDominical() {

        return this.tipoServicio === "Servicio Dominical";
    }

    esLibre() {

        return this.modalidad === "Libre";
    }

}