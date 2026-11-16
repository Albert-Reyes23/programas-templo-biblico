import {
    GeneradorImagen,
    TAMANO_EXPORTACION
} from "../generarimg/GeneradorImagen.js";
import { Ajustes, NOMBRE_IGLESIA } from "../modelos/Ajustes.js";

/**
 * Empaqueta en PDF el mismo PNG creado por GeneradorImagen.
 * Así ambos botones producen exactamente la misma composición visual.
 */
export class GeneradorPDF {
    constructor(opciones = {}) {
        this.opciones = {
            logoUrl: opciones.logoUrl || "./img/3.png",
            nombreArchivo: opciones.nombreArchivo || "Programacion_Semanal_TBO.pdf",
            fechaInicioSemana: opciones.fechaInicioSemana || null
        };

        this.generadorImagen = new GeneradorImagen({
            logoUrl: this.opciones.logoUrl,
            fechaInicioSemana: this.opciones.fechaInicioSemana,
            descargar: false
        });
    }

    async generar(servicios) {
        if (!globalThis.jspdf?.jsPDF) {
            throw new Error("jsPDF no está cargado. Verifique la etiqueta script de jsPDF.");
        }

        const dataUrl = await this.generadorImagen.generar(servicios);
        if (!dataUrl) return null;

        const { jsPDF } = globalThis.jspdf;
        const { width, height } = TAMANO_EXPORTACION;
        const doc = new jsPDF({
            orientation: "landscape",
            unit: "px",
            format: [width, height],
            compress: true,
            hotfixes: ["px_scaling"]
        });

        doc.setProperties({
            title: `Programación semanal - ${this._nombreIglesia()}`,
            subject: "Programación semanal de la iglesia",
            author: this._nombreIglesia(),
            creator: "Sistema de Programación TBO"
        });

        const pageWidth = doc.internal?.pageSize?.getWidth?.() || width;
        const pageHeight = doc.internal?.pageSize?.getHeight?.() || height;
        doc.addImage(dataUrl, "PNG", 0, 0, pageWidth, pageHeight, undefined, "FAST");
        doc.save(this.opciones.nombreArchivo);

        return doc;
    }

    _nombreIglesia() {
        try {
            if (typeof localStorage === "undefined") return NOMBRE_IGLESIA;
            const ajustes = JSON.parse(localStorage.getItem("ajustes_iglesia") ?? "{}");
            return new Ajustes(ajustes).nombreIglesia;
        } catch {
            return NOMBRE_IGLESIA;
        }
    }
}
