import { Ajustes, NOMBRE_IGLESIA } from "../modelos/Ajustes.js";

/**
 * Tamaño común de las exportaciones PNG y PDF.
 * La relación 4:3 reproduce la composición de la referencia suministrada.
 */
export const TAMANO_EXPORTACION = Object.freeze({
    width: 1452,
    height: 1087
});

/**
 * Genera el arte semanal como un único lienzo Canvas.
 *
 * La plantilla usa exclusivamente el logo configurado. Todos los demás
 * elementos son tipografía, bordes e iconos geométricos dibujados en Canvas;
 * no carga, genera ni sustituye fotografías, edificios o paisajes.
 */
export class GeneradorImagen {
    constructor(opciones = {}) {
        this.DIAS = [
            "Lunes", "Martes", "Miércoles", "Jueves",
            "Viernes", "Sábado", "Domingo"
        ];

        this.MESES = [
            "enero", "febrero", "marzo", "abril", "mayo", "junio",
            "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
        ];

        this.opciones = {
            logoUrl: opciones.logoUrl || "./img/3.png",
            nombreArchivo: opciones.nombreArchivo || "Programacion_Semanal_TBO.png",
            descargar: opciones.descargar !== false,
            fechaInicioSemana: opciones.fechaInicioSemana || null
        };

        this.C = {
            navy: "#06265f",
            navy2: "#0b3b86",
            blue: "#0b55a3",
            cyan: "#087c93",
            white: "#ffffff",
            paper: "#fbfcfe",
            ink: "#111827",
            muted: "#536174",
            line: "#b9cee8",
            paleBlue: "#eef6ff",
            magenta: "#d91855",
            green: "#26751e",
            orange: "#d86700",
            purple: "#5522a0",
            gold: "#b87800"
        };
    }

    hora12(hora24) {
        if (!hora24) return "";
        const variasHoras = String(hora24).split("·").map(valor => valor.trim()).filter(Boolean);
        if (variasHoras.length > 1) return variasHoras.map(valor => this.hora12(valor)).join(" · ");
        const coincidencia = String(hora24).trim().match(/^(\d{1,2})(?::(\d{2}))?$/);
        if (!coincidencia) return String(hora24);

        let hora = Number(coincidencia[1]);
        if (!Number.isFinite(hora) || hora > 23) return String(hora24);

        const minutos = coincidencia[2] || "00";
        if (Number(minutos) > 59) return String(hora24);
        const periodo = hora >= 12 ? "p.m." : "a.m.";
        hora = hora % 12 || 12;
        return `${hora}:${minutos} ${periodo}`;
    }

    _minutosHora(hora24) {
        const coincidencia = String(hora24 || "").trim().match(/^(\d{1,2}):(\d{2})$/);
        if (!coincidencia) return Number.MAX_SAFE_INTEGER;
        const hora = Number(coincidencia[1]);
        const minutos = Number(coincidencia[2]);
        if (hora > 23 || minutos > 59) return Number.MAX_SAFE_INTEGER;
        return hora * 60 + minutos;
    }

    async generar(servicios = []) {
        const lista = (Array.isArray(servicios) ? servicios : [])
            .filter(servicio => servicio && servicio.dia && servicio.tipoServicio)
            .slice()
            .sort((a, b) => {
                const diaA = this.DIAS.indexOf(a.dia);
                const diaB = this.DIAS.indexOf(b.dia);
                return (diaA < 0 ? 99 : diaA) - (diaB < 0 ? 99 : diaB)
                    || this._minutosHora(a.hora) - this._minutosHora(b.hora);
            });

        if (!lista.length) {
            if (typeof globalThis.alert === "function") {
                globalThis.alert("No hay servicios programados para generar la imagen.");
            }
            return null;
        }

        const dominicales = lista.filter(servicio => this._esDominical(servicio));
        const dominical = this._combinarDominicales(dominicales);
        const actividades = lista.filter(servicio => !this._esDominical(servicio));
        const rango = this._rangoSemana();
        const logo = await this._cargarImagen(this.opciones.logoUrl);

        const canvas = document.createElement("canvas");
        canvas.width = TAMANO_EXPORTACION.width;
        canvas.height = TAMANO_EXPORTACION.height;

        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("No fue posible crear el lienzo de exportación.");

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        this._dibujarFondo(ctx);
        this._dibujarCabecera(ctx, lista, rango, logo);
        this._dibujarProgramacion(ctx, actividades, dominical, rango, logo);
        this._dibujarPie(ctx);

        const dataUrl = canvas.toDataURL("image/png", 1);

        if (this.opciones.descargar) {
            const enlace = document.createElement("a");
            enlace.href = dataUrl;
            enlace.download = this.opciones.nombreArchivo;
            enlace.click();
        }

        return dataUrl;
    }

    _dibujarFondo(ctx) {
        const { width: W, height: H } = TAMANO_EXPORTACION;
        ctx.fillStyle = this.C.paper;
        ctx.fillRect(0, 0, W, H);

        const brillo = ctx.createRadialGradient(W * 0.72, 55, 10, W * 0.72, 55, 760);
        brillo.addColorStop(0, "rgba(255,255,255,1)");
        brillo.addColorStop(1, "rgba(231,241,252,.30)");
        ctx.fillStyle = brillo;
        ctx.fillRect(0, 0, W, 510);

        this._caja(ctx, 8, 8, 1436, 496, 17, "rgba(255,255,255,.82)", this.C.navy, 2);
    }

    _dibujarCabecera(ctx, servicios, rango, logo) {
        if (logo) this._imagenContain(ctx, logo, 37, 18, 226, 194);

        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = this.C.navy;
        ctx.font = '700 37px Arial, sans-serif';
        ctx.fillText("PROGRAMACIÓN", 838, 18);

        const mes = rango.mesTitulo.toUpperCase();
        this._fuenteAjustada(ctx, mes, 119, 74, 680, '900', '"Arial Black", Arial, sans-serif');
        ctx.fillStyle = this.C.navy;
        ctx.textAlign = "left";
        ctx.fillText(mes, 292, 55);

        const anchoMes = ctx.measureText(mes).width;
        const xAnio = Math.max(980, Math.min(1080, 292 + anchoMes + 34));
        this._fuenteAjustada(ctx, String(rango.anio), 77, 58, 1400 - xAnio, '800', 'Arial, sans-serif');
        ctx.fillStyle = this.C.cyan;
        ctx.fillText(String(rango.anio), xAnio, 81);

        ctx.textAlign = "center";
        ctx.fillStyle = this.C.navy2;
        ctx.font = 'italic 34px Georgia, "Times New Roman", serif';
        ctx.fillText("Sirviendo a Dios y a nuestra comunidad", 835, 165);

        this._dibujarLeyenda(ctx, 32, 218, 300, 217);
        this._dibujarCita(ctx, 348, 218, 510, 217);
        this._dibujarResumen(ctx, 874, 218, 546, 217, servicios, rango);
        this._dibujarFranjaInformativa(ctx);
    }

    _dibujarLeyenda(ctx, x, y, w, h) {
        this._caja(ctx, x, y, w, h, 16, "rgba(255,255,255,.92)", "#70a9d4", 1.5);

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = this.C.navy;
        ctx.font = '800 19px Arial, sans-serif';
        ctx.fillText("ICONOGRAFÍA", x + w / 2, y + 21);

        const items = [
            ["Servicio Dominical", this.C.navy],
            ["Culto de Damas", this.C.magenta],
            ["Reunión de Caballeros", this.C.green],
            ["Culto de Oración", this.C.orange],
            ["Estudio Bíblico", this.C.purple],
            ["Reunión de Células", this.C.cyan],
            ["Actividad Juvenil", this.C.gold]
        ];

        items.forEach(([texto, color], indice) => {
            const cy = y + 48 + indice * 23;
            this._dibujarIconoCategoria(ctx, texto, x + 32, cy, 19, color);
            ctx.textAlign = "left";
            ctx.fillStyle = this.C.ink;
            ctx.font = '500 15px Arial, sans-serif';
            ctx.fillText(texto, x + 59, cy);
        });
    }

    _dibujarCita(ctx, x, y, w, h) {
        this._caja(ctx, x, y, w, h, 16, "rgba(255,255,255,.92)", "#70a9d4", 1.5);

        ctx.fillStyle = this.C.navy2;
        ctx.font = '700 56px Georgia, serif';
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText("“", x + 22, y + 6);
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        ctx.fillText("”", x + w - 22, y + h - 4);

        const cita = "No dejando de congregarnos, como algunos tienen por costumbre, sino exhortándonos; y tanto más, cuanto veis que aquel día se acerca.";
        ctx.font = '500 18px Arial, sans-serif';
        ctx.fillStyle = this.C.navy;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        const lineas = this._lineas(ctx, cita, w - 105, 5);
        this._pintarLineas(ctx, lineas, x + w / 2, y + 37, 25, "center");

        ctx.font = '800 19px Arial, sans-serif';
        ctx.fillText("Hebreos 10:25", x + w / 2, y + h - 34);
    }

    _dibujarResumen(ctx, x, y, w, h, servicios, rango) {
        this._caja(ctx, x, y, w, h, 16, "rgba(246,251,255,.96)", "#70a9d4", 1.5);

        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = this.C.navy;
        ctx.font = '800 19px Arial, sans-serif';
        ctx.fillText("RESUMEN DE LA SEMANA", x + 22, y + 23);

        ctx.textAlign = "right";
        ctx.fillStyle = this.C.cyan;
        ctx.font = '700 14px Arial, sans-serif';
        const rangoCorto = rango.lunes.getMonth() === rango.domingo.getMonth()
            ? `${rango.lunes.getDate()}–${rango.domingo.getDate()} ${rango.mesTitulo}`
            : `${rango.lunes.getDate()} ${this.MESES[rango.lunes.getMonth()]} – ${rango.domingo.getDate()} ${rango.mesTitulo}`;
        ctx.fillText(rangoCorto, x + w - 22, y + 23);

        const presenciales = servicios.filter(s => this._normalizar(s.modalidad || "presencial").includes("presencial")).length;
        const virtuales = servicios.filter(s => {
            const modalidad = this._normalizar(s.modalidad);
            return modalidad.includes("virtual") || modalidad.includes("zoom");
        }).length;
        const diasActivos = new Set(servicios.map(s => s.dia)).size;

        const datos = [
            { valor: servicios.length, etiqueta: "ACTIVIDADES", color: this.C.navy, icono: "calendario" },
            { valor: presenciales, etiqueta: "PRESENCIALES", color: this.C.green, icono: "pin" },
            { valor: virtuales, etiqueta: "VIRTUALES", color: this.C.purple, icono: "video" },
            { valor: diasActivos, etiqueta: "DÍAS PROGRAMADOS", color: this.C.cyan, icono: "grupo" }
        ];

        const gap = 10;
        const cardW = (w - 54) / 2;
        const cardH = 68;

        datos.forEach((dato, indice) => {
            const col = indice % 2;
            const fila = Math.floor(indice / 2);
            const bx = x + 22 + col * (cardW + gap);
            const by = y + 48 + fila * (cardH + 9);
            this._caja(ctx, bx, by, cardW, cardH, 11, this.C.white, "#d6e4f3", 1);
            this._dibujarIconoSimple(ctx, dato.icono, bx + 28, by + cardH / 2, 22, dato.color);

            ctx.fillStyle = dato.color;
            ctx.textAlign = "left";
            ctx.font = '900 25px Arial, sans-serif';
            ctx.fillText(String(dato.valor), bx + 55, by + 26);
            ctx.fillStyle = this.C.muted;
            ctx.font = '700 11px Arial, sans-serif';
            ctx.fillText(dato.etiqueta, bx + 55, by + 48);
        });
    }

    _dibujarFranjaInformativa(ctx) {
        const x = 8;
        const y = 450;
        const w = 1436;
        const h = 54;
        this._caja(ctx, x, y, w, h, 15, this.C.navy, null, 0);
        ctx.fillStyle = this.C.navy;
        ctx.fillRect(x, y, w, 20);

        const nombre = this._nombreIglesia();
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = this.C.white;
        ctx.font = '400 21px Arial, sans-serif';
        ctx.fillText("Más información:", x + 345, y + 31);

        const prefijo = ctx.measureText("Más información: ").width;
        this._fuenteAjustada(ctx, nombre, 23, 17, 470, '800', 'Arial, sans-serif');
        ctx.fillText(nombre, x + 345 + prefijo, y + 31);

        const iconos = ["facebook", "instagram", "youtube"];
        iconos.forEach((tipo, indice) => {
            this._dibujarIconoSocial(ctx, tipo, x + w - 205 + indice * 68, y + 27, 20);
        });
    }

    _dibujarProgramacion(ctx, actividades, dominical, rango, logo) {
        const left = { x: 8, y: 512, w: 978, h: 502 };
        const right = { x: 994, y: 512, w: 450, h: 502 };

        this._caja(ctx, left.x, left.y, left.w, left.h, 16, this.C.white, this.C.navy, 2);
        this._dibujarBannerSemana(ctx, left, rango, logo);

        const region = { x: left.x + 12, y: left.y + 119, w: left.w - 24, h: left.h - 130 };
        const tarjetas = this._resumirActividades(actividades);
        const cajas = this._distribuirTarjetas(tarjetas.length, region);
        tarjetas.forEach((servicio, indice) => this._dibujarTarjeta(ctx, servicio, cajas[indice], rango));

        this._dibujarPanelDominical(ctx, right, dominical, rango);
    }

    _dibujarBannerSemana(ctx, panel, rango, logo) {
        const badge = { x: panel.x + 21, y: panel.y + 15, w: 171, h: 88 };
        const grad = ctx.createLinearGradient(badge.x, badge.y, badge.x + badge.w, badge.y + badge.h);
        grad.addColorStop(0, this.C.navy);
        grad.addColorStop(1, this.C.navy2);
        this._caja(ctx, badge.x, badge.y, badge.w, badge.h, 12, grad, null, 0);

        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = this.C.white;
        ctx.font = '800 23px Arial, sans-serif';
        ctx.fillText("SEMANA", badge.x + badge.w / 2, badge.y + 6);
        ctx.font = '900 53px Arial, sans-serif';
        ctx.fillText(String(this._numeroSemanaMes(rango)), badge.x + badge.w / 2, badge.y + 31);

        const textoX = panel.x + 216;
        const textoW = 585;
        ctx.textAlign = "left";
        ctx.fillStyle = this.C.navy;
        this._fuenteAjustada(
            ctx,
            `Del lunes ${rango.lunes.getDate()} al domingo ${rango.domingo.getDate()}`,
            34,
            25,
            textoW,
            '900',
            'Arial, sans-serif'
        );
        ctx.fillText(`Del lunes ${rango.lunes.getDate()} al domingo ${rango.domingo.getDate()}`, textoX, panel.y + 20);

        const lineaMes = rango.lunes.getMonth() === rango.domingo.getMonth()
            ? `de ${rango.mesTitulo} de ${rango.anio}`
            : `de ${this.MESES[rango.lunes.getMonth()]} a ${rango.mesTitulo} de ${rango.anio}`;
        this._fuenteAjustada(ctx, lineaMes, 32, 23, textoW, '800', 'Arial, sans-serif');
        ctx.fillText(lineaMes, textoX, panel.y + 60);

        if (logo) this._imagenContain(ctx, logo, panel.x + panel.w - 117, panel.y + 8, 100, 100);

        ctx.strokeStyle = "#d7e3f1";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(panel.x + 12, panel.y + 112);
        ctx.lineTo(panel.x + panel.w - 12, panel.y + 112);
        ctx.stroke();
    }

    _resumirActividades(actividades) {
        if (actividades.length <= 6) return actividades;

        const visibles = actividades.slice(0, 5);
        const restantes = actividades.slice(5);
        visibles.push({
            dia: "Semana",
            tipoServicio: `${restantes.length} actividades adicionales`,
            actividad: restantes.map(item => `${item.dia}: ${item.tipoServicio}`).join(" · "),
            modalidad: "Ver programación completa"
        });
        return visibles;
    }

    _combinarDominicales(servicios) {
        if (!servicios.length) return null;
        if (servicios.length === 1) return servicios[0];

        const primero = { ...servicios[0] };
        const unir = campo => servicios
            .map(servicio => String(servicio[campo] || "").trim())
            .filter(Boolean)
            .filter((valor, indice, todos) => todos.indexOf(valor) === indice)
            .join(" · ");

        [
            "hora", "tipoServicio", "modalidad", "dirige", "predica", "actividad", "especiales", "notas",
            "guitarras", "bateria", "teclado", "vocalistas", "sonido",
            "pan", "vino", "oraSimbolo", "lugar"
        ].forEach(campo => {
            primero[campo] = unir(campo);
        });

        return primero;
    }

    _distribuirTarjetas(cantidad, region) {
        if (!cantidad) return [];

        const gap = 9;
        const mitad = (region.w - gap) / 2;
        const caja = (x, y, w, h) => ({ x, y, w, h });

        if (cantidad === 1) return [caja(region.x, region.y, region.w, region.h)];
        if (cantidad === 2) {
            return [
                caja(region.x, region.y, mitad, region.h),
                caja(region.x + mitad + gap, region.y, mitad, region.h)
            ];
        }
        if (cantidad === 3) {
            const topH = Math.round((region.h - gap) * 0.56);
            return [
                caja(region.x, region.y, mitad, topH),
                caja(region.x + mitad + gap, region.y, mitad, topH),
                caja(region.x, region.y + topH + gap, region.w, region.h - topH - gap)
            ];
        }
        if (cantidad === 4) {
            const rowH = (region.h - gap) / 2;
            return [0, 1, 2, 3].map(indice => caja(
                region.x + (indice % 2) * (mitad + gap),
                region.y + Math.floor(indice / 2) * (rowH + gap),
                mitad,
                rowH
            ));
        }
        if (cantidad === 5) {
            const topH = 139;
            const middleH = 105;
            const bottomH = region.h - topH - middleH - gap * 2;
            return [
                caja(region.x, region.y, mitad, topH),
                caja(region.x + mitad + gap, region.y, mitad, topH),
                caja(region.x, region.y + topH + gap, mitad, middleH),
                caja(region.x + mitad + gap, region.y + topH + gap, mitad, middleH),
                caja(region.x, region.y + topH + middleH + gap * 2, region.w, bottomH)
            ];
        }

        const rowH = (region.h - gap * 2) / 3;
        return [0, 1, 2, 3, 4, 5].map(indice => caja(
            region.x + (indice % 2) * (mitad + gap),
            region.y + Math.floor(indice / 2) * (rowH + gap),
            mitad,
            rowH
        ));
    }

    _dibujarTarjeta(ctx, servicio, caja, rango) {
        const estilo = this._estiloServicio(servicio.tipoServicio);
        const headerH = Math.min(29, Math.max(25, caja.h * 0.24));
        const cuerpoY = caja.y + headerH;
        const cuerpoH = caja.h - headerH;

        this._caja(ctx, caja.x, caja.y, caja.w, caja.h, 10, this.C.white, estilo.color, 1.5);

        ctx.save();
        this._roundRect(ctx, caja.x, caja.y, caja.w, caja.h, 10);
        ctx.clip();
        const grad = ctx.createLinearGradient(caja.x, caja.y, caja.x + caja.w, caja.y);
        grad.addColorStop(0, this.C.navy);
        grad.addColorStop(1, this.C.navy2);
        ctx.fillStyle = grad;
        ctx.fillRect(caja.x, caja.y, caja.w, headerH);
        ctx.restore();

        const fecha = this._fechaDia(servicio.dia, rango.lunes);
        const fechaTexto = fecha
            ? `${servicio.dia.toUpperCase()} ${fecha.getDate()} DE ${this.MESES[fecha.getMonth()].toUpperCase()}`
            : String(servicio.dia || "ACTIVIDAD").toUpperCase();
        const horaTexto = servicio.hora ? this.hora12(servicio.hora) : "HORA POR CONFIRMAR";
        const cabecera = `${fechaTexto}  |  ${horaTexto}`;

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = this.C.white;
        this._fuenteAjustada(ctx, cabecera, 15, 10, caja.w - 20, '800', 'Arial, sans-serif');
        ctx.fillText(cabecera, caja.x + caja.w / 2, caja.y + headerH / 2 + 1);

        ctx.save();
        ctx.beginPath();
        ctx.rect(caja.x + 1, cuerpoY, caja.w - 2, cuerpoH - 1);
        ctx.clip();

        const iconX = caja.x + 31;
        const titleY = cuerpoY + Math.min(22, cuerpoH * 0.24);
        this._dibujarIconoCategoria(ctx, servicio.tipoServicio, iconX, titleY, Math.min(29, cuerpoH * 0.28), estilo.color);

        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = estilo.color;
        this._fuenteAjustada(ctx, servicio.tipoServicio, caja.w > 700 ? 22 : 19, 13, caja.w - 92, '800', 'Arial, sans-serif');
        ctx.fillText(
            this._elipsis(ctx, servicio.tipoServicio, caja.w - 92),
            caja.x + 58,
            titleY
        );

        const detalles = this._detallesTarjeta(servicio);
        const yDetalles = titleY + 19;
        const espacio = caja.y + caja.h - 8 - yDetalles;
        const interlineado = caja.h < 130 ? 15 : 16;
        const maxLineas = Math.max(0, Math.floor(espacio / interlineado));

        if (maxLineas > 0 && detalles.length) {
            const lineas = this._lineasDetalles(ctx, detalles, caja.w - 72, maxLineas);

            lineas.forEach((linea, indice) => {
                const separador = linea.indexOf(":");
                const py = yDetalles + indice * interlineado;
                ctx.textAlign = "left";
                ctx.textBaseline = "top";

                if (separador > 0) {
                    const etiqueta = linea.slice(0, separador + 1);
                    const valor = linea.slice(separador + 1).trim();
                    ctx.font = '800 13px Arial, sans-serif';
                    ctx.fillStyle = this.C.ink;
                    ctx.fillText(etiqueta, caja.x + 14, py);
                    const ancho = ctx.measureText(`${etiqueta} `).width;
                    ctx.font = '500 13px Arial, sans-serif';
                    ctx.fillText(valor, caja.x + 14 + ancho, py);
                } else {
                    ctx.font = '500 13px Arial, sans-serif';
                    ctx.fillStyle = this.C.ink;
                    ctx.fillText(linea, caja.x + 14, py);
                }
            });
        }

        const modalidad = servicio.modalidad || "Presencial";
        const tipoModalidad = this._normalizar(modalidad).includes("virtual")
            || this._normalizar(modalidad).includes("zoom") ? "video" : "pin";
        this._dibujarSelloModalidad(ctx, tipoModalidad, caja.x + caja.w - 27, caja.y + caja.h - 25, 20, estilo.color);
        ctx.restore();
    }

    _lineasDetalles(ctx, detalles, anchoDisponible, maxLineas) {
        ctx.font = '500 13px Arial, sans-serif';

        if (detalles.length <= maxLineas) {
            return detalles.map(detalle =>
                this._elipsis(ctx, `${detalle.etiqueta}: ${detalle.valor}`, anchoDisponible)
            );
        }

        if (maxLineas === 1) {
            const resumen = detalles.map(detalle => `${detalle.etiqueta}: ${detalle.valor}`).join(" · ");
            return [this._elipsis(ctx, resumen, anchoDisponible)];
        }

        const visibles = detalles.slice(0, maxLineas - 1).map(detalle =>
            this._elipsis(ctx, `${detalle.etiqueta}: ${detalle.valor}`, anchoDisponible)
        );
        const restantes = detalles.slice(maxLineas - 1)
            .map(detalle => `${detalle.etiqueta}: ${detalle.valor}`)
            .join(" · ");
        visibles.push(this._elipsis(ctx, restantes, anchoDisponible));
        return visibles;
    }

    _detallesTarjeta(servicio) {
        return [
            { etiqueta: "Dirige", valor: servicio.dirige },
            { etiqueta: "Predica", valor: servicio.predica },
            { etiqueta: "Actividad", valor: servicio.actividad },
            { etiqueta: "Lugar", valor: servicio.lugar },
            { etiqueta: "Modalidad", valor: servicio.modalidad || "Presencial" },
            { etiqueta: "Notas", valor: servicio.notas }
        ].filter(item => String(item.valor || "").trim());
    }

    _dibujarPanelDominical(ctx, panel, servicio, rango) {
        this._caja(ctx, panel.x, panel.y, panel.w, panel.h, 16, this.C.white, this.C.navy, 2);

        const header = { x: panel.x + 12, y: panel.y + 14, w: panel.w - 24, h: 111 };
        const grad = ctx.createLinearGradient(header.x, header.y, header.x + header.w, header.y + header.h);
        grad.addColorStop(0, this.C.blue);
        grad.addColorStop(1, this.C.navy);
        this._caja(ctx, header.x, header.y, header.w, header.h, 11, grad, null, 0);

        this._dibujarIconoCategoria(ctx, "Servicio Dominical", header.x + 44, header.y + 55, 51, this.C.white);

        const domingo = rango.domingo;
        const titleX = header.x + 82;
        const titleW = header.w - 96;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillStyle = this.C.white;
        const fecha = `DOMINGO ${domingo.getDate()} DE ${this.MESES[domingo.getMonth()].toUpperCase()}`;
        this._fuenteAjustada(ctx, fecha, 24, 17, titleW, '900', 'Arial, sans-serif');
        ctx.fillText(fecha, titleX, header.y + 14);

        const titulo = servicio?.tipoServicio || "Servicio Dominical";
        this._fuenteAjustada(ctx, titulo, 21, 15, titleW, '700', 'Arial, sans-serif');
        ctx.fillText(this._elipsis(ctx, titulo, titleW), titleX, header.y + 48);

        const hora = servicio?.hora ? this.hora12(servicio.hora) : "Horario por confirmar";
        ctx.font = '700 19px Arial, sans-serif';
        ctx.fillText(hora, titleX, header.y + 76);

        if (!servicio) {
            this._dibujarDominicalVacio(ctx, panel, header);
            return;
        }

        const filas = [
            { icono: "persona", etiqueta: "Dirección", valor: servicio.dirige, alto: 44 },
            { icono: "microfono", etiqueta: "Predicación", valor: servicio.predica, alto: 44 },
            { icono: "grupo", etiqueta: "Actividad regular", valor: this._actividadDominical(servicio), alto: 50 },
            { icono: "estrella", etiqueta: "Participación especial", valor: servicio.especiales, alto: 48 },
            { icono: "simbolos", etiqueta: "Distribución de símbolos", valor: this._simbolosDominicales(servicio), alto: 58 },
            // La música suele contener varios ministerios; dos renglones evitan
            // que el último dato, como Batería, quede fuera de la exportación.
            { icono: "musica", etiqueta: "Música", valor: this._musicaDominical(servicio), alto: 64, maxLineas: 2 }
        ];

        const informacionAdicional = [
            servicio.lugar ? `Lugar: ${servicio.lugar}` : "",
            servicio.modalidad ? `Modalidad: ${servicio.modalidad}` : "",
            servicio.notas ? `Notas: ${servicio.notas}` : ""
        ].filter(Boolean).join(" · ");
        if (informacionAdicional) {
            filas.push({ icono: "pin", etiqueta: "Información", valor: informacionAdicional, alto: 58 });
        }

        let y = header.y + header.h + 10;
        filas.forEach((fila, indice) => {
            this._dibujarFilaDominical(ctx, panel.x + 18, y, panel.w - 36, fila, indice === filas.length - 1);
            y += fila.alto;
        });
    }

    _dibujarDominicalVacio(ctx, panel, header) {
        const cx = panel.x + panel.w / 2;
        const cy = header.y + header.h + (panel.y + panel.h - header.y - header.h) / 2;
        this._dibujarIconoSimple(ctx, "calendario", cx, cy - 37, 46, "#8aa5c7");
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = this.C.navy;
        ctx.font = '800 19px Arial, sans-serif';
        ctx.fillText("Sin programación dominical", cx, cy + 17);
        ctx.fillStyle = this.C.muted;
        ctx.font = '500 15px Arial, sans-serif';
        ctx.fillText("Agregue el servicio desde la página principal.", cx, cy + 46);
    }

    _dibujarFilaDominical(ctx, x, y, w, fila, ultima) {
        const alto = fila.alto;
        const color = fila.icono === "simbolos" ? this.C.purple : this.C.navy2;
        this._dibujarIconoSimple(ctx, fila.icono, x + 22, y + alto / 2, 22, color);

        const tx = x + 52;
        const maxW = w - 57;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillStyle = this.C.navy;
        ctx.font = '800 15px Arial, sans-serif';
        ctx.fillText(`${fila.etiqueta}:`, tx, y + 6);

        ctx.fillStyle = this.C.ink;
        const maxLineas = fila.maxLineas || (alto >= 56 ? 2 : 1);
        const estiloValor = this._ajustarFuenteEnLineas(ctx, fila.valor || "—", maxW, maxLineas);
        ctx.font = `500 ${estiloValor.tamano}px Arial, sans-serif`;
        const valor = String(fila.valor || "—");
        const lineas = this._lineas(ctx, valor, maxW, maxLineas);
        this._pintarLineas(ctx, lineas, tx, y + 25, 17, "left");

        if (!ultima) {
            ctx.strokeStyle = "#e2eaf4";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(tx, y + alto - 2);
            ctx.lineTo(x + w, y + alto - 2);
            ctx.stroke();
        }
    }

    _actividadDominical(servicio) {
        if (!servicio) return "";
        if (servicio.actividad) return servicio.actividad;
        if ([servicio.vocalistas, servicio.guitarras, servicio.bateria, servicio.teclado].some(Boolean)) {
            return "Grupo de alabanzas";
        }
        return servicio.tipoServicio || "";
    }

    _simbolosDominicales(servicio) {
        const partes = [
            servicio.pan ? `Pan: ${servicio.pan}` : "",
            servicio.vino ? `Vino: ${servicio.vino}` : "",
            servicio.oraSimbolo ? `Oración: ${servicio.oraSimbolo}` : ""
        ].filter(Boolean);
        return partes.join(" · ");
    }

    _musicaDominical(servicio) {
        const partes = [
            servicio.vocalistas ? `Voces: ${servicio.vocalistas}` : "",
            servicio.guitarras ? `Guitarras: ${servicio.guitarras}` : "",
            servicio.bateria ? `Batería: ${servicio.bateria}` : "",
            servicio.teclado ? `Teclado: ${servicio.teclado}` : "",
            servicio.sonido ? `Sonido: ${servicio.sonido}` : ""
        ].filter(Boolean);
        return partes.join(" · ");
    }

    _ajustarFuenteEnLineas(ctx, texto, anchoMaximo, maxLineas) {
        // Reduce moderadamente el tamaño antes de truncar: así los datos de
        // música se conservan completos dentro del espacio disponible.
        for (let tamano = 14; tamano >= 10; tamano -= 1) {
            ctx.font = `500 ${tamano}px Arial, sans-serif`;
            if (this._lineas(ctx, texto, anchoMaximo).length <= maxLineas) {
                return { tamano };
            }
        }
        return { tamano: 10 };
    }

    _dibujarPie(ctx) {
        const x = 8;
        const y = 1022;
        const w = 1436;
        const h = 57;
        const grad = ctx.createLinearGradient(x, y, x + w, y);
        grad.addColorStop(0, this.C.navy);
        grad.addColorStop(0.5, this.C.navy2);
        grad.addColorStop(1, this.C.navy);
        this._caja(ctx, x, y, w, h, 14, grad, null, 0);

        ctx.fillStyle = this.C.white;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = 'italic 35px Georgia, "Times New Roman", serif';
        ctx.fillText("La Palabra transforma vidas.", x + w / 2, y + h / 2 + 1);
    }

    _estiloServicio(tipo) {
        const normal = this._normalizar(tipo);
        if (normal.includes("dama")) return { color: this.C.magenta };
        if (normal.includes("caballero")) return { color: this.C.green };
        if (normal.includes("oracion")) return { color: this.C.orange };
        if (normal.includes("biblico") || normal.includes("biblia")) return { color: this.C.purple };
        if (normal.includes("juvenil") || normal.includes("joven")) return { color: this.C.gold };
        if (normal.includes("celula")) return { color: this.C.cyan };
        return { color: this.C.navy2 };
    }

    _esDominical(servicio) {
        return this._normalizar(servicio?.dia) === "domingo"
            || this._normalizar(servicio?.tipoServicio).includes("dominical");
    }

    _dibujarIconoCategoria(ctx, tipo, cx, cy, size, color) {
        const normal = this._normalizar(tipo);
        if (normal.includes("dominical")) {
            this._dibujarCruz(ctx, cx, cy, size, color);
        } else if (normal.includes("biblico") || normal.includes("biblia")) {
            this._dibujarLibro(ctx, cx, cy, size, color);
        } else if (normal.includes("oracion")) {
            this._dibujarOracion(ctx, cx, cy, size, color);
        } else if (normal.includes("juvenil") || normal.includes("celula")) {
            this._dibujarGrupo(ctx, cx, cy, size, color);
        } else if (normal.includes("dama")) {
            this._dibujarPersona(ctx, cx, cy, size, color, true);
        } else if (normal.includes("caballero")) {
            this._dibujarPersona(ctx, cx, cy, size, color, false);
        } else {
            this._dibujarCalendario(ctx, cx, cy, size, color);
        }
    }

    _dibujarIconoSimple(ctx, tipo, cx, cy, size, color) {
        switch (tipo) {
            case "persona":
                this._dibujarPersona(ctx, cx, cy, size, color, false);
                break;
            case "microfono":
                this._dibujarMicrofono(ctx, cx, cy, size, color);
                break;
            case "grupo":
                this._dibujarGrupo(ctx, cx, cy, size, color);
                break;
            case "estrella":
                this._dibujarEstrella(ctx, cx, cy, size, color);
                break;
            case "simbolos":
                this._dibujarSimbolos(ctx, cx, cy, size, color);
                break;
            case "musica":
                this._dibujarMusica(ctx, cx, cy, size, color);
                break;
            case "video":
                this._dibujarVideo(ctx, cx, cy, size, color);
                break;
            case "pin":
                this._dibujarPin(ctx, cx, cy, size, color);
                break;
            default:
                this._dibujarCalendario(ctx, cx, cy, size, color);
        }
    }

    _dibujarCruz(ctx, cx, cy, size, color) {
        ctx.save();
        ctx.fillStyle = color;
        const verticalW = Math.max(3, size * 0.20);
        const verticalH = size * 0.88;
        const horizontalW = size * 0.68;
        const horizontalH = Math.max(3, size * 0.18);
        ctx.fillRect(cx - verticalW / 2, cy - verticalH / 2, verticalW, verticalH);
        ctx.fillRect(cx - horizontalW / 2, cy - size * 0.17, horizontalW, horizontalH);
        ctx.restore();
    }

    _dibujarLibro(ctx, cx, cy, size, color) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.6, size * 0.08);
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy - size * 0.32);
        ctx.quadraticCurveTo(cx - size * 0.25, cy - size * 0.48, cx - size * 0.48, cy - size * 0.28);
        ctx.lineTo(cx - size * 0.48, cy + size * 0.33);
        ctx.quadraticCurveTo(cx - size * 0.24, cy + size * 0.15, cx, cy + size * 0.37);
        ctx.quadraticCurveTo(cx + size * 0.24, cy + size * 0.15, cx + size * 0.48, cy + size * 0.33);
        ctx.lineTo(cx + size * 0.48, cy - size * 0.28);
        ctx.quadraticCurveTo(cx + size * 0.25, cy - size * 0.48, cx, cy - size * 0.32);
        ctx.lineTo(cx, cy + size * 0.37);
        ctx.stroke();
        ctx.restore();
    }

    _dibujarOracion(ctx, cx, cy, size, color) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.8, size * 0.09);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.10, cy + size * 0.45);
        ctx.quadraticCurveTo(cx - size * 0.42, cy + size * 0.10, cx - size * 0.25, cy - size * 0.40);
        ctx.quadraticCurveTo(cx - size * 0.04, cy - size * 0.08, cx, cy + size * 0.12);
        ctx.moveTo(cx + size * 0.10, cy + size * 0.45);
        ctx.quadraticCurveTo(cx + size * 0.42, cy + size * 0.10, cx + size * 0.25, cy - size * 0.40);
        ctx.quadraticCurveTo(cx + size * 0.04, cy - size * 0.08, cx, cy + size * 0.12);
        ctx.stroke();
        ctx.restore();
    }

    _dibujarPersona(ctx, cx, cy, size, color, falda) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(cx, cy - size * 0.31, size * 0.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(2, size * 0.12);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy - size * 0.08);
        ctx.lineTo(cx, cy + size * 0.22);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx - size * 0.29, cy + size * 0.12);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + size * 0.29, cy + size * 0.12);
        if (!falda) {
            ctx.moveTo(cx, cy + size * 0.20);
            ctx.lineTo(cx - size * 0.20, cy + size * 0.45);
            ctx.moveTo(cx, cy + size * 0.20);
            ctx.lineTo(cx + size * 0.20, cy + size * 0.45);
        }
        ctx.stroke();
        if (falda) {
            ctx.beginPath();
            ctx.moveTo(cx, cy + size * 0.08);
            ctx.lineTo(cx - size * 0.23, cy + size * 0.44);
            ctx.lineTo(cx + size * 0.23, cy + size * 0.44);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    _dibujarGrupo(ctx, cx, cy, size, color) {
        ctx.save();
        ctx.fillStyle = color;
        const r = size * 0.13;
        [[0, -0.27], [-0.30, -0.10], [0.30, -0.10]].forEach(([dx, dy]) => {
            ctx.beginPath();
            ctx.arc(cx + size * dx, cy + size * dy, r, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.8, size * 0.11);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(cx, cy + size * 0.27, size * 0.28, Math.PI, 0);
        ctx.moveTo(cx - size * 0.48, cy + size * 0.30);
        ctx.arc(cx - size * 0.30, cy + size * 0.30, size * 0.18, Math.PI, 0);
        ctx.moveTo(cx + size * 0.12, cy + size * 0.30);
        ctx.arc(cx + size * 0.30, cy + size * 0.30, size * 0.18, Math.PI, 0);
        ctx.stroke();
        ctx.restore();
    }

    _dibujarCalendario(ctx, cx, cy, size, color) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.5, size * 0.08);
        const w = size * 0.88;
        const h = size * 0.78;
        this._roundRect(ctx, cx - w / 2, cy - h / 2 + size * 0.06, w, h, size * 0.10);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - w / 2, cy - size * 0.13);
        ctx.lineTo(cx + w / 2, cy - size * 0.13);
        ctx.moveTo(cx - size * 0.24, cy - size * 0.48);
        ctx.lineTo(cx - size * 0.24, cy - size * 0.25);
        ctx.moveTo(cx + size * 0.24, cy - size * 0.48);
        ctx.lineTo(cx + size * 0.24, cy - size * 0.25);
        ctx.stroke();
        ctx.fillStyle = color;
        [-0.23, 0, 0.23].forEach(dx => {
            [0.03, 0.25].forEach(dy => {
                ctx.beginPath();
                ctx.arc(cx + size * dx, cy + size * dy, Math.max(1.2, size * 0.045), 0, Math.PI * 2);
                ctx.fill();
            });
        });
        ctx.restore();
    }

    _dibujarMicrofono(ctx, cx, cy, size, color) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.8, size * 0.10);
        ctx.lineCap = "round";
        this._roundRect(ctx, cx - size * 0.16, cy - size * 0.43, size * 0.32, size * 0.54, size * 0.16);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy - size * 0.02, size * 0.35, 0, Math.PI);
        ctx.moveTo(cx, cy + size * 0.34);
        ctx.lineTo(cx, cy + size * 0.49);
        ctx.moveTo(cx - size * 0.22, cy + size * 0.49);
        ctx.lineTo(cx + size * 0.22, cy + size * 0.49);
        ctx.stroke();
        ctx.restore();
    }

    _dibujarEstrella(ctx, cx, cy, size, color) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let i = 0; i < 10; i += 1) {
            const radio = i % 2 === 0 ? size * 0.50 : size * 0.22;
            const angulo = -Math.PI / 2 + i * Math.PI / 5;
            const x = cx + Math.cos(angulo) * radio;
            const y = cy + Math.sin(angulo) * radio;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    _dibujarSimbolos(ctx, cx, cy, size, color) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = Math.max(1.5, size * 0.08);
        this._roundRect(ctx, cx - size * 0.48, cy - size * 0.25, size * 0.38, size * 0.48, size * 0.07);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + size * 0.06, cy - size * 0.43);
        ctx.lineTo(cx + size * 0.40, cy - size * 0.43);
        ctx.lineTo(cx + size * 0.32, cy + size * 0.17);
        ctx.quadraticCurveTo(cx + size * 0.23, cy + size * 0.40, cx + size * 0.14, cy + size * 0.17);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + size * 0.23, cy + size * 0.18);
        ctx.lineTo(cx + size * 0.23, cy + size * 0.43);
        ctx.moveTo(cx + size * 0.06, cy + size * 0.43);
        ctx.lineTo(cx + size * 0.40, cy + size * 0.43);
        ctx.stroke();
        ctx.restore();
    }

    _dibujarMusica(ctx, cx, cy, size, color) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = Math.max(1.8, size * 0.10);
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.08, cy + size * 0.24);
        ctx.lineTo(cx - size * 0.08, cy - size * 0.38);
        ctx.lineTo(cx + size * 0.42, cy - size * 0.49);
        ctx.lineTo(cx + size * 0.42, cy + size * 0.12);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx - size * 0.24, cy + size * 0.32, size * 0.20, size * 0.14, -0.3, 0, Math.PI * 2);
        ctx.ellipse(cx + size * 0.27, cy + size * 0.20, size * 0.20, size * 0.14, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    _dibujarVideo(ctx, cx, cy, size, color) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = Math.max(1.5, size * 0.08);
        this._roundRect(ctx, cx - size * 0.48, cy - size * 0.31, size * 0.65, size * 0.62, size * 0.10);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + size * 0.18, cy - size * 0.17);
        ctx.lineTo(cx + size * 0.50, cy - size * 0.34);
        ctx.lineTo(cx + size * 0.50, cy + size * 0.34);
        ctx.lineTo(cx + size * 0.18, cy + size * 0.17);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    _dibujarPin(ctx, cx, cy, size, color) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(cx, cy - size * 0.14, size * 0.37, Math.PI * 0.10, Math.PI * 0.90, true);
        ctx.lineTo(cx, cy + size * 0.50);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = this.C.white;
        ctx.beginPath();
        ctx.arc(cx, cy - size * 0.14, size * 0.13, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    _dibujarSelloModalidad(ctx, tipo, cx, cy, size, color) {
        ctx.save();
        ctx.globalAlpha = 0.96;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(cx, cy, size, 0, Math.PI * 2);
        ctx.fill();
        this._dibujarIconoSimple(ctx, tipo, cx, cy, size * 0.95, this.C.white);
        ctx.restore();
    }

    _dibujarIconoSocial(ctx, tipo, cx, cy, radio) {
        ctx.save();
        ctx.strokeStyle = this.C.white;
        ctx.fillStyle = this.C.white;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, radio, 0, Math.PI * 2);
        ctx.stroke();

        if (tipo === "facebook") {
            ctx.font = '900 24px Arial, sans-serif';
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("f", cx, cy + 2);
        } else if (tipo === "instagram") {
            this._roundRect(ctx, cx - 9, cy - 9, 18, 18, 5);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx, cy, 4, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx + 5.5, cy - 5.5, 1.3, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.moveTo(cx - 5, cy - 8);
            ctx.lineTo(cx + 9, cy);
            ctx.lineTo(cx - 5, cy + 8);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    _caja(ctx, x, y, w, h, radio, relleno, borde, grosor = 1) {
        ctx.save();
        this._roundRect(ctx, x, y, w, h, radio);
        if (relleno) {
            ctx.fillStyle = relleno;
            ctx.fill();
        }
        if (borde && grosor > 0) {
            ctx.strokeStyle = borde;
            ctx.lineWidth = grosor;
            ctx.stroke();
        }
        ctx.restore();
    }

    _roundRect(ctx, x, y, w, h, radio) {
        const r = Math.max(0, Math.min(radio, w / 2, h / 2));
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    _imagenContain(ctx, imagen, x, y, w, h) {
        const ratio = Math.min(w / imagen.width, h / imagen.height);
        const dw = imagen.width * ratio;
        const dh = imagen.height * ratio;
        ctx.drawImage(imagen, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    }

    _fuenteAjustada(ctx, texto, maximo, minimo, ancho, peso = '700', familia = 'Arial, sans-serif') {
        let tamano = maximo;
        do {
            ctx.font = `${peso} ${tamano}px ${familia}`;
            if (ctx.measureText(String(texto || "")).width <= ancho) break;
            tamano -= 1;
        } while (tamano > minimo);
        return tamano;
    }

    _lineas(ctx, texto, anchoMaximo, maxLineas = Infinity) {
        const parrafos = String(texto || "").split(/\n/);
        const lineas = [];

        for (const parrafo of parrafos) {
            const palabras = parrafo.trim().split(/\s+/).filter(Boolean);
            if (!palabras.length) continue;
            let linea = "";

            for (const palabra of palabras) {
                const prueba = linea ? `${linea} ${palabra}` : palabra;
                if (ctx.measureText(prueba).width <= anchoMaximo || !linea) {
                    linea = prueba;
                } else {
                    lineas.push(linea);
                    linea = palabra;
                }
            }
            if (linea) lineas.push(linea);
        }

        if (lineas.length > maxLineas) {
            const visibles = lineas.slice(0, maxLineas);
            visibles[maxLineas - 1] = this._elipsis(ctx, visibles[maxLineas - 1], anchoMaximo);
            if (!visibles[maxLineas - 1].endsWith("…")) {
                visibles[maxLineas - 1] = this._elipsis(ctx, `${visibles[maxLineas - 1]}…`, anchoMaximo);
            }
            return visibles;
        }
        return lineas;
    }

    _pintarLineas(ctx, lineas, x, y, interlineado, alineacion = "left") {
        ctx.textAlign = alineacion;
        ctx.textBaseline = "top";
        lineas.forEach((linea, indice) => ctx.fillText(linea, x, y + indice * interlineado));
    }

    _elipsis(ctx, texto, anchoMaximo) {
        let resultado = String(texto || "");
        if (ctx.measureText(resultado).width <= anchoMaximo) return resultado;

        while (resultado.length > 1 && ctx.measureText(`${resultado}…`).width > anchoMaximo) {
            resultado = resultado.slice(0, -1);
        }
        return `${resultado.trimEnd()}…`;
    }

    _cargarImagen(url) {
        return new Promise(resolve => {
            if (!url || typeof Image === "undefined") return resolve(null);
            const imagen = new Image();
            if (/^(https?:|data:)/i.test(url)) imagen.crossOrigin = "anonymous";
            imagen.onload = () => resolve(imagen);
            imagen.onerror = () => resolve(null);
            imagen.src = url;
        });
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

    _lunes() {
        let fecha = this._parsearFecha(this.opciones.fechaInicioSemana) || new Date();
        fecha = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate(), 12, 0, 0, 0);
        const diaSemana = fecha.getDay();
        const diferencia = diaSemana === 0 ? -6 : 1 - diaSemana;
        fecha.setDate(fecha.getDate() + diferencia);
        return fecha;
    }

    _parsearFecha(valor) {
        if (!valor) return null;
        if (valor instanceof Date && !Number.isNaN(valor.getTime())) return new Date(valor);
        if (typeof valor === "string") {
            const isoLocal = valor.match(/^(\d{4})-(\d{2})-(\d{2})$/);
            if (isoLocal) {
                return new Date(Number(isoLocal[1]), Number(isoLocal[2]) - 1, Number(isoLocal[3]), 12);
            }
        }
        const fecha = new Date(valor);
        return Number.isNaN(fecha.getTime()) ? null : fecha;
    }

    _fechaDia(dia, lunes = this._lunes()) {
        const indice = this.DIAS.indexOf(dia);
        if (indice < 0) return null;
        const fecha = new Date(lunes);
        fecha.setDate(fecha.getDate() + indice);
        return fecha;
    }

    _rangoSemana() {
        const lunes = this._lunes();
        const domingo = new Date(lunes);
        domingo.setDate(domingo.getDate() + 6);
        return {
            lunes,
            domingo,
            mesTitulo: this.MESES[domingo.getMonth()],
            anio: domingo.getFullYear()
        };
    }

    _numeroSemanaMes(rango = this._rangoSemana()) {
        const domingo = rango.domingo;
        const inicioMes = new Date(domingo.getFullYear(), domingo.getMonth(), 1, 12);
        const desplazamiento = (inicioMes.getDay() + 6) % 7;
        return Math.ceil((domingo.getDate() + desplazamiento) / 7);
    }

    _normalizar(texto) {
        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();
    }
}
