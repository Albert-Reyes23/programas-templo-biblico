import { GeneradorImagen } from "../generarimg/GeneradorImagen.js";

/**
 * Genera el PDF reutilizando exactamente la misma plantilla visual del PNG.
 * De esta manera ambos formatos conservan el mismo diseño, posiciones,
 * tipografías, colores, iconos y panel de programación dominical.
 */
export class GeneradorPDF {
    constructor(opciones = {}) {
        this.opciones = {
            logoUrl: opciones.logoUrl || "./img/3.png",
            bibliaUrl: opciones.bibliaUrl || "./img/biblia-cruz.png",
            nombreArchivo: opciones.nombreArchivo || "Programacion_Semanal_TBO.pdf",
            semanaNumero: opciones.semanaNumero || 1
        };

        // El generador de imagen no descarga nada: entrega el PNG como Data URL.
        this.generadorImagen = new GeneradorImagen({
            logoUrl: this.opciones.logoUrl,
            bibliaUrl: this.opciones.bibliaUrl,
            semanaNumero: this.opciones.semanaNumero,
            descargar: false
        });
    }

    async generar(servicios) {
        if (!window.jspdf?.jsPDF) {
            throw new Error("jsPDF no está cargado. Verifique la etiqueta script de jsPDF.");
        }

        const dataUrl = await this.generadorImagen.generar(servicios);
        if (!dataUrl) return null;

        const { jsPDF } = window.jspdf;

        // El lienzo original es 1600 x 900. Usar el mismo formato evita
        // deformaciones y hace que el PDF sea visualmente idéntico al PNG.
        const W = 1600;
        const H = 900;
        const doc = new jsPDF({
            orientation: "landscape",
            unit: "px",
            format: [W, H],
            compress: true,
            hotfixes: ["px_scaling"]
        });

        doc.setProperties({
            title: "Programación semanal - Templo Bíblico El Olivar",
            subject: "Programación semanal de la iglesia",
            author: this._nombreIglesia(),
            creator: "Sistema de Programación TBO"
        });

        doc.addImage(dataUrl, "PNG", 0, 0, W, H, undefined, "FAST");
        doc.save(this.opciones.nombreArchivo);

        return doc;
    }

    _nombreIglesia() {
        try {
            const ajustes = JSON.parse(localStorage.getItem("ajustes_iglesia") ?? "{}");
            return ajustes.nombreIglesia || "Templo Bíblico El Olivar";
        } catch {
            return "Templo Bíblico El Olivar";
        }
    }
}
