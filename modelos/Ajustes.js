export class Ajustes {

    constructor(datos = {}) {

        this.colorPrimario =
            datos.colorPrimario ?? "#1a56db";

        this.nombreIglesia =
            datos.nombreIglesia ??
            "Templo Bíblico El Olivar";

        this.telefonoWhatsApp =
            datos.telefonoWhatsApp ?? "";

        this.escalaFuente =
            datos.escalaFuente ?? "normal";
    }
}