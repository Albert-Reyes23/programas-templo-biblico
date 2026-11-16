import { Ajustes } from "../modelos/Ajustes.js";

export class GestorAjustes {

    constructor() {

        this.CLAVE = "ajustes_iglesia";

        this.ajustes = this.cargar();
    }

    cargar() {

        try {

            const guardado =
                localStorage.getItem(
                    this.CLAVE
                );

            if (!guardado) {
                return new Ajustes();
            }

            const datos = JSON.parse(guardado);
            const ajustes = new Ajustes(datos);

            // Actualiza instalaciones que conservaron el nombre anterior.
            if (datos.nombreIglesia !== ajustes.nombreIglesia) {
                localStorage.setItem(
                    this.CLAVE,
                    JSON.stringify(ajustes)
                );
            }

            return ajustes;

        } catch {

            return new Ajustes();
        }
    }

    guardar(datos) {

        this.ajustes =
            new Ajustes(datos);

        localStorage.setItem(
            this.CLAVE,
            JSON.stringify(this.ajustes)
        );

        this.aplicar();
    }

    aplicar() {

        const root =
            document.documentElement;

        // Color primario y derivados
        const hex =
            this.ajustes.colorPrimario;

        root.style.setProperty(
            "--pri",
            hex
        );

        root.style.setProperty(
            "--pri-hover",
            this._oscurecer(hex, 15)
        );

        root.style.setProperty(
            "--pri-light",
            this._aclarar(hex, 92)
        );

        root.style.setProperty(
            "--pri-text",
            this._oscurecer(hex, 25)
        );

        root.style.setProperty(
            "--pri-border",
            this._aclarar(hex, 60)
        );

        // Nombre de la iglesia en el sidebar
        const logoTexto =
            document.querySelector(
                ".logo-text"
            );

        if (logoTexto) {

            const span =
                logoTexto.querySelector(
                    "span"
                );

            logoTexto.childNodes[0].textContent =
                this.ajustes.nombreIglesia + " ";

            if (span) {
                span.textContent =
                    "Sistema de Programación";
            }
        }
    }

    obtener() {

        return this.ajustes;
    }

    // ── Utilidades de color ─────────────────

    _hexARgb(hex) {

        const limpio =
            hex.replace("#", "");

        return {
            r: parseInt(limpio.slice(0, 2), 16),
            g: parseInt(limpio.slice(2, 4), 16),
            b: parseInt(limpio.slice(4, 6), 16)
        };
    }

    _rgbAHex(r, g, b) {

        return "#" + [r, g, b]
            .map(v =>
                Math.min(255, Math.max(0, Math.round(v)))
                    .toString(16)
                    .padStart(2, "0")
            )
            .join("");
    }

    _oscurecer(hex, pct) {

        const { r, g, b } =
            this._hexARgb(hex);

        const f = 1 - pct / 100;

        return this._rgbAHex(
            r * f, g * f, b * f
        );
    }

    _aclarar(hex, pct) {

        const { r, g, b } =
            this._hexARgb(hex);

        const f = pct / 100;

        return this._rgbAHex(
            r + (255 - r) * f,
            g + (255 - g) * f,
            b + (255 - b) * f
        );
    }
}
