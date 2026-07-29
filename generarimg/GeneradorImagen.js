/**
 * Generador de imagen semanal inspirado en el diseño de
 * "Templo Bíblico El Olivar – Presentado por semanas".
 *
 * Uso:
 *   const generador = new GeneradorImagen({
 *     logoUrl: "./img/logo.png",
 *     bibliaUrl: "./img/biblia.png"
 *   });
 *   await generador.generar(servicios);
 */
export class GeneradorImagen {
    constructor(opciones = {}) {
        this.DIAS = [
            "Lunes", "Martes", "Miércoles",
            "Jueves", "Viernes", "Sábado", "Domingo"
        ];

        this.opciones = {
            logoUrl: opciones.logoUrl || "./img/3.png",
            bibliaUrl: opciones.bibliaUrl || "./img/biblia-cruz.png",
            nombreArchivo: opciones.nombreArchivo || "Programacion_Semanal_TBO.png",
            descargar: opciones.descargar !== false,
            semanaNumero: opciones.semanaNumero || 1
        };

        this.C = {
            navy: "#08275d",
            navy2: "#0d3974",
            green: "#2d6d2f",
            greenDark: "#164d20",
            gold: "#c97819",
            goldSoft: "#e3b46e",
            cream: "#fffaf1",
            cream2: "#f7efe2",
            white: "#ffffff",
            text: "#122344",
            muted: "#6f6f6f",
            line: "#d8d8d8"
        };
    }

    hora12(hora24) {
        if (!hora24) return "";
        const [hStr, mStr] = hora24.split(":");
        let h = parseInt(hStr, 10);
        const m = mStr || "00";
        const ampm = h >= 12 ? "p.m." : "a.m.";
        h = h % 12 || 12;
        return `${h}:${m} ${ampm}`;
    }

    async generar(servicios) {
        const filas = this.DIAS
            .map(dia => ({ dia, d: servicios.find(s => s.dia === dia) }))
            .filter(({ d }) => d && d.tipoServicio);

        if (filas.length === 0) {
            alert("No hay servicios programados para generar la imagen.");
            return null;
        }

        const dominical = servicios.find(
            s => s.dia === "Domingo" || s.tipoServicio === "Servicio Dominical"
        ) || null;

        const W = 1600;
        const H = 900;
        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        this._pintarFondo(ctx, W, H);

        const [logo, biblia] = await Promise.all([
            this._cargarImagen(this.opciones.logoUrl),
            this._cargarImagen(this.opciones.bibliaUrl)
        ]);

        this._dibujarCabecera(ctx, W, logo, biblia);
        this._dibujarSemana(ctx, W, filas, dominical);

        const dataUrl = canvas.toDataURL("image/png", 1);

        if (this.opciones.descargar) {
            const link = document.createElement("a");
            link.href = dataUrl;
            link.download = this.opciones.nombreArchivo;
            link.click();
        }

        return dataUrl;
    }

    _pintarFondo(ctx, W, H) {
        ctx.fillStyle = this.C.white;
        ctx.fillRect(0, 0, W, H);

        const grad = ctx.createLinearGradient(0, 0, W, 0);
        grad.addColorStop(0, "rgba(255,255,255,1)");
        grad.addColorStop(0.7, "rgba(255,255,255,1)");
        grad.addColorStop(1, "rgba(255,247,230,.75)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, 330);

        // Franjas curvas superiores izquierdas.
        ctx.lineCap = "round";
        this._curva(ctx, "#08275d", 20, -90, 470, 40);
        this._curva(ctx, "#e2a81f", 10, -70, 420, 55);
        this._curva(ctx, "#397146", 10, -45, 375, 75);
    }

    _curva(ctx, color, width, startY, endX, endY) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(-40, startY + 150);
        ctx.bezierCurveTo(100, startY, 210, endY - 20, endX, endY);
        ctx.stroke();
    }

    _dibujarCabecera(ctx, W, logo, biblia) {
        if (logo) {
            this._drawImageContain(ctx, logo, 70, 20, 250, 240);
        } else {
            this._dibujarLogoAlterno(ctx, 90, 38, 210, 190);
        }

        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";

        ctx.fillStyle = this.C.navy;
        ctx.font = 'bold 74px "Arial Narrow", Arial, sans-serif';
        ctx.fillText(this._nombreIglesia(), 355, 105);

        const rango = this._rangoSemana();
        ctx.font = 'bold 47px "Arial Narrow", Arial, sans-serif';
        ctx.fillStyle = this.C.greenDark;
        ctx.fillText("Programa del mes de", 355, 185);

        const anchoPrefijo = ctx.measureText("Programa del mes de ").width;
        ctx.fillStyle = this.C.gold;
        ctx.fillText(`${rango.mesTitulo} ${rango.anio}`, 355 + anchoPrefijo, 185);

        // Etiqueta central.
        const tagW = 470;
        const tagX = 570;
        this._roundRect(ctx, tagX, 220, tagW, 58, 18);
        ctx.fillStyle = this.C.navy;
        ctx.fill();
        this._sombra(ctx, 0, 5, 10, "rgba(0,0,0,.20)");
        ctx.fill();
        this._resetSombra(ctx);

        ctx.fillStyle = this.C.white;
        ctx.font = 'bold 31px Arial, sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Presentado por semanas", tagX + tagW / 2, 249);

        // Ramitas decorativas.
        ctx.font = "42px Georgia, serif";
        ctx.fillStyle = this.C.green;
        ctx.fillText("❧", tagX - 55, 247);
        ctx.save();
        ctx.translate(tagX + tagW + 55, 247);
        ctx.scale(-1, 1);
        ctx.fillText("❧", 0, 0);
        ctx.restore();

        if (biblia) {
            this._drawImageContain(ctx, biblia, 1155, 25, 410, 255);
        } else {
            this._dibujarBibliaAlterna(ctx, 1195, 80);
        }
    }

    _dibujarSemana(ctx, W, filas, dominical) {
        const panelX = 25;
        const panelY = 315;
        const panelW = W - 50;
        const panelH = 555;
        const rightW = 495;
        const gap = 20;
        const leftW = panelW - rightW - gap;

        // Contenedor principal.
        this._roundRect(ctx, panelX, panelY, panelW, panelH, 28);
        ctx.fillStyle = this.C.white;
        ctx.fill();
        ctx.strokeStyle = "#e6e0d7";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Barra semana.
        const bandH = 68;
        this._roundRect(ctx, panelX, panelY, panelW, bandH, 24);
        ctx.fillStyle = this.C.navy;
        ctx.fill();
        ctx.fillRect(panelX, panelY + bandH - 24, panelW, 24);

        this._dibujarIconoCalendario(ctx, 64, panelY + 16, 38, this.C.white);

        const rango = this._rangoSemana();
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = this.C.white;
        ctx.font = "bold 34px Arial, sans-serif";
        ctx.fillText(`SEMANA ${this.opciones.semanaNumero}`, 125, panelY + 35);
        ctx.font = "bold 24px Arial, sans-serif";
        ctx.fillText(`•  Del ${rango.texto}`, 340, panelY + 35);

        const tableX = panelX + 18;
        const tableY = panelY + bandH + 13;
        const tableW = leftW - 28;
        const tableH = panelH - bandH - 27;

        this._dibujarFilas(ctx, tableX, tableY, tableW, tableH, filas);
        this._dibujarPanelDominical(
            ctx,
            panelX + leftW + gap,
            panelY + bandH + 15,
            rightW - 18,
            panelH - bandH - 30,
            dominical
        );
    }

    _dibujarFilas(ctx, x, y, w, h, filas) {
        const domingo = filas.find(f => f.dia === "Domingo");
        const normales = filas.filter(f => f.dia !== "Domingo");
        const sundayH = domingo ? 83 : 0;
        const usableH = h - sundayH;
        const rowH = Math.min(82, usableH / Math.max(normales.length, 1));

        normales.forEach(({ dia, d }, index) => {
            const ry = y + index * rowH;
            if (index > 0) {
                ctx.strokeStyle = this.C.line;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(x + 65, ry);
                ctx.lineTo(x + w, ry);
                ctx.stroke();
            }

            this._dibujarIconoDia(ctx, dia, x + 31, ry + rowH / 2);

            const fecha = this._fechaDia(dia);
            const fechaTexto = `${dia} ${fecha.getDate()} de ${this._mes(fecha.getMonth())}:`;

            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillStyle = this.C.text;
            ctx.font = "bold 18px Arial, sans-serif";
            ctx.fillText(fechaTexto, x + 80, ry + rowH / 2);

            const colActividadX = x + 310;
            const colResponsableX = x + 760;
            const colHoraX = x + 960;

            ctx.strokeStyle = "#e1e1e1";
            ctx.beginPath();
            ctx.moveTo(colActividadX - 18, ry + 8);
            ctx.lineTo(colActividadX - 18, ry + rowH - 8);
            ctx.moveTo(colResponsableX - 18, ry + 8);
            ctx.lineTo(colResponsableX - 18, ry + rowH - 8);
            ctx.moveTo(colHoraX - 18, ry + 8);
            ctx.lineTo(colHoraX - 18, ry + rowH - 8);
            ctx.stroke();

            const actividad = d.modalidad === "Libre"
                ? (d.tipoServicio || "Actividad libre")
                : (d.tipoServicio || "");
            const lugar = d.lugar ? `\n${d.lugar}` : "";
            this._drawMultiline(
                ctx,
                `${actividad}${lugar}`,
                colActividadX,
                ry + rowH / 2,
                420,
                20,
                {
                    font: "16px Arial, sans-serif",
                    color: this.C.text,
                    align: "left"
                }
            );

            const responsable = d.dirige || d.predica || "";
            if (responsable) {
                ctx.fillStyle = this.C.greenDark;
                ctx.font = "bold 15px Arial, sans-serif";
                ctx.fillText(d.predica && !d.dirige ? "Predica:" : "Dirige:", colResponsableX, ry + rowH / 2 - 12);
                ctx.fillStyle = this.C.gold;
                ctx.font = "bold 16px Arial, sans-serif";
                ctx.fillText(responsable, colResponsableX, ry + rowH / 2 + 12);
            }

            if (d.hora) {
                ctx.fillStyle = this.C.greenDark;
                ctx.font = "bold 15px Arial, sans-serif";
                ctx.fillText("Hora:", colHoraX, ry + rowH / 2 - 12);
                ctx.fillStyle = this.C.gold;
                ctx.font = "bold 16px Arial, sans-serif";
                ctx.fillText(this.hora12(d.hora), colHoraX, ry + rowH / 2 + 12);
            }
        });

        if (domingo) {
            const ry = y + normales.length * rowH + 3;
            this._roundRect(ctx, x, ry, w, sundayH - 5, 16);
            ctx.fillStyle = "#fffdf8";
            ctx.fill();
            ctx.strokeStyle = "#ead7b8";
            ctx.lineWidth = 2;
            ctx.stroke();

            this._dibujarIconoCalendario(ctx, x + 18, ry + 18, 34, this.C.gold);

            const fecha = this._fechaDia("Domingo");
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillStyle = this.C.gold;
            ctx.font = "bold 18px Arial, sans-serif";
            ctx.fillText(`Domingo ${fecha.getDate()} de ${this._mes(fecha.getMonth())}:`, x + 75, ry + 35);

            const programa = [
                domingo.d.actividad,
                domingo.d.tipoServicio,
                domingo.d.notas
            ].filter(Boolean).join(", ");

            ctx.fillStyle = this.C.gold;
            ctx.font = "bold 18px Arial, sans-serif";
            ctx.fillText(`Programa: ${programa || "Escuela Dominical, Alabanzas y Mensaje"}`, x + 340, ry + 35);

            if (domingo.d.hora) {
                ctx.fillText(this.hora12(domingo.d.hora), x + 340, ry + 61);
            }
        }
    }

    _dibujarPanelDominical(ctx, x, y, w, h, d) {
        this._roundRect(ctx, x, y, w, h, 28);
        ctx.fillStyle = this.C.cream;
        ctx.fill();
        ctx.strokeStyle = "#ead7b8";
        ctx.lineWidth = 2;
        ctx.stroke();

        const titleW = 315;
        this._roundRect(ctx, x + (w - titleW) / 2, y + 12, titleW, 46, 18);
        ctx.fillStyle = this.C.navy;
        ctx.fill();

        ctx.fillStyle = this.C.white;
        ctx.font = "bold 23px Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Programación Dominical", x + w / 2, y + 35);

        const rows = [
            { icon: "👥", label: "Dirige:", value: d?.dirige || "" },
            { icon: "▣", label: "Predica:", value: d?.predica || "" },
            { icon: "♫", label: "Actividad:", value: this._actividadDominical(d) },
            { icon: "★", label: "Especial:", value: d?.especiales || "" },
            { icon: "♜", label: "Símbolos:", value: [d?.pan, d?.vino, d?.oraSimbolo].filter(Boolean).join(", ") },
            { icon: "♪", label: "Música:", value: d?.sonido || d?.teclado || "" }
        ];

        const startY = y + 92;
        const rowH = 67;

        rows.forEach((item, i) => {
            const cy = startY + i * rowH;
            ctx.textAlign = "center";
            ctx.fillStyle = i === 4 ? this.C.gold : this.C.navy;
            ctx.font = i === 4 ? "32px Arial" : "30px Arial";
            ctx.fillText(item.icon, x + 48, cy);

            ctx.textAlign = "left";
            ctx.fillStyle = "#111";
            ctx.font = "bold 18px Arial, sans-serif";
            ctx.fillText(item.label, x + 90, cy);

            this._drawMultiline(ctx, item.value || "—", x + 235, cy, w - 250, 20, {
                font: "17px Arial, sans-serif",
                color: this.C.gold,
                align: "left"
            });
        });
    }

    _actividadDominical(d) {
        if (!d) return "";
        const partes = [];
        if (d.vocalistas || d.guitarras || d.bateria || d.teclado) {
            partes.push("Grupo de Alabanzas");
        }
        if (d.actividad) partes.push(d.actividad);
        return partes.join(", ") || d.tipoServicio || "";
    }

    _dibujarIconoDia(ctx, dia, cx, cy) {
        ctx.beginPath();
        ctx.arc(cx, cy, 23, 0, Math.PI * 2);
        ctx.fillStyle = this.C.greenDark;
        ctx.fill();

        const iconos = {
            Lunes: "⌂",
            Martes: "♣",
            Miércoles: "▤",
            Jueves: "⌂",
            Viernes: "✥",
            Sábado: "★",
            Domingo: "▣"
        };

        ctx.fillStyle = this.C.white;
        ctx.font = "bold 23px Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(iconos[dia] || "•", cx, cy + 1);
    }

    _dibujarIconoCalendario(ctx, x, y, size, color) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        this._roundRect(ctx, x, y + 5, size, size - 5, 5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 7, y);
        ctx.lineTo(x + 7, y + 12);
        ctx.moveTo(x + size - 7, y);
        ctx.lineTo(x + size - 7, y + 12);
        ctx.moveTo(x, y + 15);
        ctx.lineTo(x + size, y + 15);
        ctx.stroke();

        ctx.fillStyle = color;
        for (let r = 0; r < 2; r++) {
            for (let c = 0; c < 3; c++) {
                ctx.beginPath();
                ctx.arc(x + 9 + c * 10, y + 23 + r * 9, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    _dibujarLogoAlterno(ctx, x, y, w, h) {
        ctx.save();
        ctx.strokeStyle = this.C.navy;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2 - 10, 72, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = this.C.gold;
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(x + w / 2, y + 35);
        ctx.lineTo(x + w / 2, y + 145);
        ctx.moveTo(x + w / 2 - 34, y + 75);
        ctx.lineTo(x + w / 2 + 34, y + 75);
        ctx.stroke();

        ctx.fillStyle = this.C.navy;
        ctx.font = "bold 25px Arial";
        ctx.textAlign = "center";
        ctx.fillText("TEMPLO BÍBLICO", x + w / 2, y + h - 8);
        ctx.restore();
    }

    _dibujarBibliaAlterna(ctx, x, y) {
        ctx.save();
        ctx.fillStyle = "rgba(210,145,64,.18)";
        ctx.beginPath();
        ctx.arc(x + 170, y + 65, 110, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#c98b43";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(x + 180, y - 10);
        ctx.lineTo(x + 180, y + 105);
        ctx.moveTo(x + 145, y + 25);
        ctx.lineTo(x + 215, y + 25);
        ctx.stroke();

        ctx.fillStyle = "#f3e7d1";
        ctx.strokeStyle = "#9b5a24";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y + 130);
        ctx.quadraticCurveTo(x + 90, y + 85, x + 175, y + 130);
        ctx.quadraticCurveTo(x + 260, y + 85, x + 350, y + 130);
        ctx.lineTo(x + 325, y + 205);
        ctx.quadraticCurveTo(x + 255, y + 165, x + 175, y + 200);
        ctx.quadraticCurveTo(x + 95, y + 165, x + 20, y + 205);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    _drawMultiline(ctx, text, x, y, maxWidth, lineHeight, options = {}) {
        const font = options.font || "16px Arial";
        const color = options.color || this.C.text;
        const align = options.align || "left";

        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = align;
        ctx.textBaseline = "middle";

        const paragraphs = String(text || "").split("\n");
        const lines = [];

        paragraphs.forEach(paragraph => {
            const words = paragraph.split(/\s+/).filter(Boolean);
            let line = "";
            words.forEach(word => {
                const test = line ? `${line} ${word}` : word;
                if (ctx.measureText(test).width > maxWidth && line) {
                    lines.push(line);
                    line = word;
                } else {
                    line = test;
                }
            });
            if (line) lines.push(line);
        });

        const total = lines.length * lineHeight;
        let py = y - total / 2 + lineHeight / 2;
        lines.forEach(line => {
            ctx.fillText(line, x, py);
            py += lineHeight;
        });
    }

    _roundRect(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }

    _drawImageContain(ctx, img, x, y, w, h) {
        const ratio = Math.min(w / img.width, h / img.height);
        const dw = img.width * ratio;
        const dh = img.height * ratio;
        ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    }

    _cargarImagen(url) {
        return new Promise(resolve => {
            if (!url) return resolve(null);
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = url;
        });
    }

    _sombra(ctx, offsetX, offsetY, blur, color) {
        ctx.shadowOffsetX = offsetX;
        ctx.shadowOffsetY = offsetY;
        ctx.shadowBlur = blur;
        ctx.shadowColor = color;
    }

    _resetSombra(ctx) {
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.shadowBlur = 0;
        ctx.shadowColor = "transparent";
    }

    _nombreIglesia() {
        try {
            const aj = JSON.parse(localStorage.getItem("ajustes_iglesia") ?? "{}");
            return aj.nombreIglesia || "Templo Bíblico El Olivar";
        } catch {
            return "Templo Bíblico El Olivar";
        }
    }

    _lunes() {
        const now = new Date();
        const dow = now.getDay();
        const diff = dow === 0 ? -6 : 1 - dow;
        const lunes = new Date(now);
        lunes.setHours(0, 0, 0, 0);
        lunes.setDate(now.getDate() + diff);
        return lunes;
    }

    _fechaDia(dia) {
        const fecha = new Date(this._lunes());
        fecha.setDate(fecha.getDate() + this.DIAS.indexOf(dia));
        return fecha;
    }

    _rangoSemana() {
        const lunes = this._lunes();
        const domingo = new Date(lunes);
        domingo.setDate(lunes.getDate() + 6);

        const mesLunes = this._mes(lunes.getMonth());
        const mesDomingo = this._mes(domingo.getMonth());
        const texto = lunes.getMonth() === domingo.getMonth()
            ? `lunes ${lunes.getDate()} al domingo ${domingo.getDate()} de ${mesDomingo}`
            : `lunes ${lunes.getDate()} de ${mesLunes} al domingo ${domingo.getDate()} de ${mesDomingo}`;

        return {
            texto,
            mesTitulo: this._capitalizar(mesDomingo),
            anio: domingo.getFullYear()
        };
    }

    _mes(index) {
        return [
            "enero", "febrero", "marzo", "abril", "mayo", "junio",
            "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
        ][index];
    }

    _capitalizar(texto) {
        return texto.charAt(0).toUpperCase() + texto.slice(1);
    }
}
