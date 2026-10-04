import { actualizarEstadoDiaLibre } from "./UtilidadesInterfaz.js";

export class InterfazProgramacion {

    leerFormulario() {

        const modalidad = document.getElementById("modalidad")?.value ?? "";
        const esDiaLibre = modalidad === "Libre";

        return {

            dia:
                document.getElementById(
                    "dia"
                )?.value ?? "",

            tipoServicio: esDiaLibre ? "Día libre" : document.getElementById("tipoServicio")?.value ?? "",

            modalidad,

            hora:
                document.getElementById(
                    "hora"
                )?.value ?? "",

            lugar:
                document.getElementById(
                    "lugar"
                )?.value ?? "",

            dirige:
                document.getElementById(
                    "dirige"
                )?.value ?? "",

            predica:
                document.getElementById(
                    "predica"
                )?.value ?? "",

            actividad:
                document.getElementById(
                    "actividad"
                )?.value ?? "",

            especiales:
                document.getElementById(
                    "especiales"
                )?.value ?? "",

            notas:
                document.getElementById(
                    "notas"
                )?.value ?? "",

            guitarras:
                document.getElementById(
                    "guitarras"
                )?.value ?? "",

            bateria:
                document.getElementById(
                    "bateria"
                )?.value ?? "",

            teclado:
                document.getElementById(
                    "teclado"
                )?.value ?? "",

            vocalistas:
                document.getElementById(
                    "vocalistas"
                )?.value ?? "",

            sonido:
                document.getElementById(
                    "sonido"
                )?.value ?? "",

            pan:
                document.getElementById(
                    "pan"
                )?.value ?? "",

            vino:
                document.getElementById(
                    "vino"
                )?.value ?? "",

            oraSimbolo:
                document.getElementById(
                    "oraSimbolo"
                )?.value ?? ""
        };
    }

    llenarFormulario(servicio) {

        const campos = [
            "dia", "tipoServicio", "modalidad",
            "hora", "lugar", "dirige", "predica",
            "actividad", "especiales", "notas",
            "guitarras", "bateria", "teclado",
            "vocalistas", "sonido",
            "pan", "vino", "oraSimbolo"
        ];

        campos.forEach(campo => {

            const el =
                document.getElementById(campo);

            if (el) {
                el.value =
                    servicio[campo] ?? "";
            }
        });

        // Chips de modalidad
        document
            .querySelectorAll(".chip")
            .forEach(chip => {

                chip.classList.remove("active");

                if (
                    chip.dataset.val ===
                    servicio.modalidad
                ) {
                    chip.classList.add("active");
                }
            });

        actualizarEstadoDiaLibre(servicio.modalidad === "Libre");

        // Mostrar/ocultar sección Dominical
        const extra =
            document.getElementById(
                "domingoExtra"
            );

        if (extra) {
            extra.style.display =
                servicio.tipoServicio ===
                "Servicio Dominical"
                    ? "block"
                    : "none";
        }

        // Mostrar botón eliminar
        const btnEliminar =
            document.getElementById(
                "btnEliminar"
            );

        if (btnEliminar) {
            btnEliminar.style.display =
                "inline-flex";

            btnEliminar.onclick =
                () => window.eliminar(
                    servicio.dia
                );
        }

        // Título del drawer
        const titulo =
            document.getElementById(
                "drawerTitulo"
            );

        if (titulo) {
            titulo.textContent =
                `Editando — ${servicio.dia}`;
        }
    }

    limpiarFormulario() {

        const campos = [
            "dia", "tipoServicio", "hora",
            "lugar", "dirige", "predica",
            "actividad", "especiales", "notas",
            "guitarras", "bateria", "teclado",
            "vocalistas", "sonido",
            "pan", "vino", "oraSimbolo"
        ];

        campos.forEach(campo => {

            const el =
                document.getElementById(campo);

            if (el) el.value = "";
        });

        // Hidden
        const modalidad =
            document.getElementById("modalidad");

        if (modalidad) modalidad.value = "";

        // Chips
        document
            .querySelectorAll(".chip")
            .forEach(c =>
                c.classList.remove("active")
            );

        // Ocultar sección dominical
        const extra =
            document.getElementById(
                "domingoExtra"
            );

        if (extra) extra.style.display = "none";

        actualizarEstadoDiaLibre(false);

        // Ocultar eliminar
        const btnEliminar =
            document.getElementById(
                "btnEliminar"
            );

        if (btnEliminar) {
            btnEliminar.style.display = "none";
        }

        // Título
        const titulo =
            document.getElementById(
                "drawerTitulo"
            );

        if (titulo) {
            titulo.textContent = "Nuevo servicio";
        }
    }
}
