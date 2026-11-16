export const NOMBRE_IGLESIA = "Templo Bíblico Central";
const NOMBRE_IGLESIA_ANTERIOR = "Templo Bíblico El Olivar";

export class Ajustes {

    constructor(datos = {}) {

        this.colorPrimario =
            datos.colorPrimario ?? "#1a56db";

        const nombreGuardado = datos.nombreIglesia?.trim();

        this.nombreIglesia =
            nombreGuardado === NOMBRE_IGLESIA_ANTERIOR
                ? NOMBRE_IGLESIA
                : nombreGuardado || NOMBRE_IGLESIA;

        this.telefonoWhatsApp =
            datos.telefonoWhatsApp ?? "";

        this.escalaFuente =
            datos.escalaFuente ?? "normal";
    }
}
