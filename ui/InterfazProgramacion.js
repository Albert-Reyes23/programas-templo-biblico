import { actualizarEstadoDiaLibre } from "./UtilidadesInterfaz.js";

export class InterfazProgramacion {

    leerFormulario() {

        const modalidad = document.getElementById("modalidad")?.value ?? "";
        const esDiaLibre = modalidad === "Libre";
        const dia = document.getElementById("dia")?.value ?? "";
        const esDomingo = dia === "Domingo";

        return {

            dia,

            tipoServicio: esDiaLibre
                ? "Día libre"
                : esDomingo
                    ? "Culto de Santa Cena"
                    : document.getElementById("tipoServicio")?.value ?? "",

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

            actividad: esDomingo
                ? ""
                : document.getElementById("actividad")?.value ?? "",

            especiales: esDomingo
                ? ""
                : document.getElementById("especiales")?.value ?? "",

            notas: esDomingo
                ? ""
                : document.getElementById("notas")?.value ?? ""
        };
    }

    actualizarFormularioDomingo() {

        const esDomingo =
            document.getElementById("dia")?.value === "Domingo";

        const tipoServicio = document.getElementById("tipoServicio");
        const tipoServicioField = document.getElementById("tipoServicioField");
        const domingoTipoFijo = document.getElementById("domingoTipoFijo");
        const modalidad = document.getElementById("modalidad");
        const chipDiaLibre = document.getElementById("modalidadLibre");

        if (tipoServicio) {
            tipoServicio.disabled = esDomingo;
            if (esDomingo) tipoServicio.value = "Culto de Santa Cena";
        }

        if (tipoServicioField) tipoServicioField.hidden = esDomingo;
        if (domingoTipoFijo) domingoTipoFijo.hidden = !esDomingo;

        ["actividadField", "especialesField", "notasSection"]
            .forEach(id => {
                const campo = document.getElementById(id);
                if (campo) campo.hidden = esDomingo;
            });

        if (chipDiaLibre) chipDiaLibre.hidden = esDomingo;

        if (esDomingo && modalidad && (!modalidad.value || modalidad.value === "Libre")) {
            modalidad.value = "Presencial";
            document.querySelectorAll(".chip").forEach(chip => {
                chip.classList.toggle("active", chip.dataset.val === "Presencial");
            });
        }

        actualizarEstadoDiaLibre(modalidad?.value === "Libre");

        if (tipoServicio) tipoServicio.disabled = esDomingo;
    }

    llenarFormulario(servicio) {

        const campos = [
            "dia", "tipoServicio", "modalidad",
            "hora", "lugar", "dirige", "predica",
            "actividad", "especiales", "notas"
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

        this.actualizarFormularioDomingo();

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
            "actividad", "especiales", "notas"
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

        actualizarEstadoDiaLibre(false);
        this.actualizarFormularioDomingo();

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
