// ============================================================
//  Misión M3 · Semana 5 — ¿Dónde vive la sesión?
//  Verek guía la lección con la biblioteca del barrio como ejemplo.
//  El ejercicio de la semana usa el Álbum BIT WARS.
//  Cada Motor.al("id-de-la-slide", ...) se ejecuta la primera vez
//  que el estudiante llega a esa slide.
// ============================================================
function $(id) { return document.getElementById(id); }

// Cuando un reto (widget) se resuelve, ejecuta fn (también si ya estaba resuelto)
function alResolver(widget, fn) {
    if (widget.classList.contains("hecha")) { fn(); return; }
    var o = new MutationObserver(function () {
        if (widget.classList.contains("hecha")) { o.disconnect(); fn(); }
    });
    o.observe(widget, { attributes: true, attributeFilter: ["class"] });
}

// Crea un elemento con clase y texto
function crear(tag, clase, texto) {
    var n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto !== undefined) n.textContent = texto;
    return n;
}

// Escribe una línea en la consola falsa
function logEn(consola, texto, clase) {
    var d = crear("div", "log nuevo" + (clase ? " " + clase : ""), texto);
    consola.appendChild(d);
    consola.scrollTop = consola.scrollHeight;
    setTimeout(function () { d.classList.remove("nuevo"); }, 500);
    return d;
}

// Pinta código línea por línea. marcas = { índice: "clase" }
function pintarCodigo(api, pre, lineas, marcas) {
    marcas = marcas || {};
    pre.innerHTML = lineas.map(function (l, i) {
        return '<span class="' + (marcas[i] || "") + '">' + api.resaltar(l) + "</span>";
    }).join("\n");
}

// Pista concreta por error: si un hueco tiene puesta una ficha que no es la suya
// y esa ficha tiene pista propia, Comprobar muestra esa pista en vez de la general.
function pistasPorFicha(w, mapa) {
    var base = w.dataset.pista || "";
    w.addEventListener("click", function (e) {
        if (!e.target.closest(".w-comprobar")) return;
        var texto = base;
        var huecos = w.querySelectorAll(".hueco");
        for (var i = 0; i < huecos.length; i++) {
            var f = huecos[i].firstElementChild;
            if (!f) continue;
            var puesta = f.textContent.trim();
            if (puesta !== huecos[i].dataset.respuesta && mapa[puesta]) { texto = mapa[puesta]; break; }
        }
        w.dataset.pista = texto;
    }, true);
}

// "Ver solución" también en los quizzes: aparece tras dos errores y da el XP reducido
function ayudaQuiz(q) {
    q.addEventListener("click", function (e) {
        if (!e.target.closest(".w-opcion")) return;
        if (q.classList.contains("hecha") || q.querySelector(".w-solucion")) return;
        if (parseInt(q.dataset.errores || "0", 10) < 2) return;
        var acciones = q.querySelector(".w-acciones");
        var b = crear("button", "btn btn-sec w-solucion", "Ver solución");
        b.addEventListener("click", function () {
            Motor.api.sonar("comprobar");
            var ok = q.querySelector(".w-opcion[data-ok]");
            if (ok) ok.classList.add("correcta");
            var exp = q.querySelector(".w-explica");
            if (exp) exp.classList.add("visible");
            b.remove();
            Motor.api.hecha(q, true);
        });
        acciones.appendChild(b);
    });
}
Array.prototype.forEach.call(document.querySelectorAll(".w-quiz"), function (q) {
    // Contenedor de "Ver solución" arriba (antes de la pregunta): así no queda fuera de la vista
    var a = crear("div", "w-acciones");
    q.insertBefore(a, q.querySelector(".w-pregunta"));
    ayudaQuiz(q);
});

// ---------- Tutorial ----------
Motor.al("s-tutorial", function (slide, api) {
    var btn = $("tut-btn");
    var reto = $("reto-tut-1");
    btn.addEventListener("click", function () {
        api.sonar("ok");
        api.hecha(reto);
        btn.disabled = true;
    });
});

// Pinta los bloques de código que vienen en data-codigo
Array.prototype.forEach.call(document.querySelectorAll("[data-codigo]"), function (pre) {
    pre.dataset.listo = "1";
    pre.innerHTML = pre.dataset.codigo.split("\n").map(function (l) { return "<span>" + Motor.api.resaltar(l) + "</span>"; }).join("\n");
});

// Laboratorio: una lista de objetivos. Cuando se cumplen todos, el reto queda hecho
function laboratorio(id, api) {
    var caja = $(id);
    return function cumplir(clave) {
        var li = caja.querySelector('[data-obj="' + clave + '"]');
        if (!li || li.classList.contains("cumplido")) return;
        li.classList.add("cumplido");
        api.sonar("ok");
        if (!caja.querySelector("[data-obj]:not(.cumplido)")) api.hecha(caja);
    };
}
function limpiar(n) { n.innerHTML = ""; n.classList.remove("error"); }

// "Ver solución" en los retos de huecos: suelta primero los aciertos ya marcados, para que ninguno quede vacío
document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".w-huecos .w-solucion");
    if (b) b.closest(".w-huecos").querySelectorAll(".hueco.bien").forEach(function (h) { h.classList.remove("bien"); });
}, true);

var LABS = {};
LABS.lugares = function (slide, api) {
    var cumplir = laboratorio("r-lugares1", api);
    function pon(a, b, c) { $("lu-1").textContent = a; $("lu-2").textContent = b; $("lu-3").textContent = c; }
    $("lu-g").addEventListener("click", function () {
        api.sonar("clic");
        pon("sala = infantil", "sala = infantil", "sala = infantil");
        $("lu-c").disabled = false;
        $("lu-d").disabled = true;
        cumplir("g");
    });
    $("lu-c").addEventListener("click", function () {
        api.sonar("clic");
        pon("vacío", "sala = infantil", "sala = infantil");
        $("lu-d").disabled = false;
        cumplir("c");
    });
    $("lu-d").addEventListener("click", function () {
        api.sonar("clic");
        pon("vacío", "sala = infantil", "vacío: venció");
        cumplir("d");
    });
};
LABS.xss = function (slide, api) {
    var cumplir = laboratorio("r-xss1", api), log = $("xs-log");
    $("xs-btn").addEventListener("click", function () {
        var modo = slide.querySelector('[name="xs"]:checked').value;
        api.sonar("clic");
        limpiar(log);
        if (modo === "ll") {
            $("xs-ui").textContent = "<img src=x onerror=robar()>";
            logEn(log, "No corrió ningún código");
        } else {
            $("xs-ui").textContent = "(una imagen rota)";
            log.classList.add("error");
            logEn(log, "Corrió robar(): leyó el token de localStorage");
        }
        cumplir(modo);
    });
};
LABS.permiso = function (slide, api) {
    var cumplir = laboratorio("r-permiso1", api), permiso = null, sala = null;
    function pintar() {
        $("pe-aviso").classList.toggle("oculto", permiso !== null);
        $("pe-ls").textContent = (permiso ? "permiso = " + permiso : "sin respuesta") + (sala ? " · sala = " + sala : " · sala sin guardar");
    }
    function responder(r) { api.sonar("clic"); permiso = r; pintar(); if (r === "si") cumplir("si"); }
    $("pe-no").addEventListener("click", function () { responder("no"); });
    $("pe-si").addEventListener("click", function () { responder("si"); });
    $("pe-otra").addEventListener("click", function () { api.sonar("clic"); permiso = null; sala = null; pintar(); });
    $("pe-sala").addEventListener("click", function () {
        api.sonar("clic");
        if (permiso === "si") sala = "infantil";
        pintar();
        if (permiso === null) cumplir("antes");
        if (permiso === "si") cumplir("despues");
    });
    pintar();
};

// ---------- Pasos ----------
Motor.al("s-lugares", function (slide, api) {
    if (window.LABS && LABS["lugares"]) LABS["lugares"](slide, api);
    alResolver($("r-lugares1"), function () {
        $("n-lugares").classList.add("oculto");
        $("r-lugares2").classList.remove("oculto");
        api.hablar("Bien. Viste cuál desaparece primero.", "tip");
    });
});

Motor.al("s-local", function (slide, api) {
    pistasPorFicha($("r-local1"), {"deleteItem": "Esa función no existe. Para borrar es `removeItem`.", "saveItem": "Esa función no existe. Para guardar es `setItem`."});
    alResolver($("r-local1"), function () {
        $("n-local").classList.add("oculto");
        $("r-local2").classList.remove("oculto");
        api.hablar("Bien. Una pregunta que vas a necesitar para el aviso.", "tip");
    });
});

Motor.al("s-cookie", function (slide, api) {
    pistasPorFicha($("r-cookie1"), {"Days": "Esa instrucción no existe. La duración va en segundos, con `Max-Age`.", "HttpOnly": "`HttpOnly` solo la puede poner un servidor. Desde JavaScript no funciona."});
    alResolver($("r-cookie1"), function () {
        $("n-cookie").classList.add("oculto");
        $("r-cookie2").classList.remove("oculto");
        api.hablar("Bien. Guardar ya sabes. ¿Y borrar?", "tip");
    });
});

Motor.al("s-servidor", function (slide, api) {
    alResolver($("r-servidor1"), function () {
        $("n-servidor").classList.add("oculto");
        $("r-servidor2").classList.remove("oculto");
        api.hablar("Bien. Hay una instrucción que solo puede poner un servidor.", "tip");
    });
});

Motor.al("s-token", function (slide, api) {
    alResolver($("r-token1"), function () {
        $("n-token").classList.add("oculto");
        $("r-token2").classList.remove("oculto");
        api.hablar("Bien. Ahora un experimento que puedes hacer en tu propio navegador.", "tip");
    });
});

Motor.al("s-xss", function (slide, api) {
    if (window.LABS && LABS["xss"]) LABS["xss"](slide, api);
    alResolver($("r-xss1"), function () {
        $("n-xss").classList.add("oculto");
        $("r-xss2").classList.remove("oculto");
        api.hablar("Bien. Viste las dos formas. Elige la que usarías.", "tip");
    });
});

Motor.al("s-permiso", function (slide, api) {
    pistasPorFicha($("r-permiso2"), {"null": "`null` significa que nadie ha respondido. Para guardar hace falta un `\"si\"`."});
    if (window.LABS && LABS["permiso"]) LABS["permiso"](slide, api);
    alResolver($("r-permiso1"), function () {
        $("n-permiso").classList.add("oculto");
        $("r-permiso2").classList.remove("oculto");
        api.hablar("Bien. Ahora el código de ese mismo aviso.", "tip");
    });
});

Motor.iniciar({ id: "m3-s05", temporizador: { sugerido: "20–25", alertaDesde: 20 } });

// Cuando un reto muestra su pista, queda marcado: en pantallas bajas se encogen los pasos y las opciones ya descartadas
new MutationObserver(function (muts) {
    muts.forEach(function (mu) {
        mu.addedNodes.forEach(function (n) {
            if (n.nodeType === 1 && n.classList.contains("w-feedback")) {
                var t = n.closest(".tarea");
                if (t) t.classList.add("con-pista");
            }
        });
    });
}).observe(document.body, { childList: true, subtree: true });
