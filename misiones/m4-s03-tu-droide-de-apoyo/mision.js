// ============================================================
//  Misión M4 · Semana 3 — Tu droide de apoyo
//  Verek guía la lección con una lista de compras como ejemplo.
//  El ejercicio de la semana usa Órbita.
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
LABS.pedir = function (slide, api) {
    var cumplir = laboratorio("r-pedir1", api), log = $("pe-log"), partes = ["donde", "no", "como"];
    $("pe-enviar").addEventListener("click", function () {
        var n = partes.filter(function (k) { return $("pe-" + k).checked; }).length;
        api.sonar("clic");
        limpiar(log);
        if (n === 0) {
            logEn(log, "Cambi\u00e9 5 archivos.");
            logEn(log, "Puse el bot\u00f3n arriba, al lado del t\u00edtulo.", "aviso");
            logEn(log, "Cambi\u00e9 el color de los otros botones para que combinen.", "aviso");
            cumplir("corto");
        } else if (n < 3) {
            if (!$("pe-donde").checked) logEn(log, "Escrib\u00ed otra funci\u00f3n que ya exist\u00eda en src/lista.js.", "aviso");
            if (!$("pe-no").checked) logEn(log, "Cambi\u00e9 el color de los otros botones.", "aviso");
            if (!$("pe-como").checked) logEn(log, "Listo. No lo prob\u00e9.", "aviso");
        } else {
            logEn(log, "Cambi\u00e9 3 archivos: lista.js, Lista.jsx y lista.test.js.", "ok");
            logEn(log, "Los otros botones quedaron igual.", "ok");
            logEn(log, "El test nuevo pasa.", "ok");
            cumplir("completo");
        }
    });
};
LABS.tests = function (slide, api) {
    var cumplir = laboratorio("r-tests1", api), log = $("te-log"), visto = false, corregido = false;
    logEn(log, "Agente: Listo, el bot\u00f3n ya funciona perfecto.");
    $("te-run").addEventListener("click", function () {
        api.sonar("clic");
        logEn(log, "$ pnpm test --run");
        if (corregido) {
            logEn(log, "\u2713 Tests  7 passed (7)", "ok");
            cumplir("verde");
        } else {
            logEn(log, "\u00d7 el bot\u00f3n vac\u00eda la lista", "mal");
            logEn(log, "Tests  1 failed | 6 passed (7)", "mal");
            visto = true;
            cumplir("corre");
        }
    });
    $("te-pedir").addEventListener("click", function () {
        api.sonar("clic");
        if (!visto) { logEn(log, "Primero corre los tests para tener el error.", "aviso"); return; }
        if (corregido) return;
        corregido = true;
        logEn(log, "T\u00fa: falla \"el bot\u00f3n vac\u00eda la lista\". Arregla el c\u00f3digo.");
        logEn(log, "Agente: Faltaba llamar a vaciarLista. Corregido.");
        cumplir("pide");
    });
};

// ---------- Pasos ----------
Motor.al("s-agente", function (slide, api) {
    alResolver($("r-agente1"), function () {
        $("n-agente").classList.add("oculto");
        $("r-agente2").classList.remove("oculto");
        api.hablar("Bien. Ahora, el programa y el modelo son dos cosas.", "tip");
    });
});

Motor.al("s-reglas", function (slide, api) {
    alResolver($("r-reglas1"), function () {
        $("n-reglas").classList.add("oculto");
        $("r-reglas2").classList.remove("oculto");
        api.hablar("Bien. Ahora, lo que un agente nunca debe leer.", "tip");
    });
});

Motor.al("s-pedir", function (slide, api) {
    LABS["pedir"](slide, api);
    alResolver($("r-pedir1"), function () {
        $("n-pedir").classList.add("oculto");
        $("r-pedir2").classList.remove("oculto");
        api.hablar("Bien. Viste dos resultados para el mismo botón. Ahora mejora otro pedido.", "tip");
    });
});

Motor.al("s-plan", function (slide, api) {
    alResolver($("r-plan1"), function () {
        $("n-plan").classList.add("oculto");
        $("r-plan2").classList.remove("oculto");
        api.hablar("Bien. Ahora, cómo se pasa de un modo al otro.", "tip");
    });
});

Motor.al("s-diff", function (slide, api) {
    alResolver($("r-diff1"), function () {
        $("n-diff").classList.add("oculto");
        $("r-diff2").classList.remove("oculto");
        api.hablar("Bien. Borrar por nombre quitaría todos los productos con ese nombre. Ahora hay que devolverlo.", "tip");
    });
});

Motor.al("s-tests", function (slide, api) {
    LABS["tests"](slide, api);
    alResolver($("r-tests1"), function () {
        $("n-tests").classList.add("oculto");
        $("r-tests2").classList.remove("oculto");
        api.hablar("Bien. Ahora mira un atajo que a veces propone el agente.", "tip");
    });
});

Motor.al("s-skill", function (slide, api) {
    pistasPorFicha($("r-skill1"), {"title": "El nombre de la skill va en `name`.", "pnpm dev": "`pnpm dev` abre la app y no termina. Para comprobar se corren los tests."});
    alResolver($("r-skill1"), function () {
        $("n-skill").classList.add("oculto");
        $("r-skill2").classList.remove("oculto");
        api.hablar("Bien. Ya tienes dos archivos para el agente. Falta saber cuál usar.", "tip");
    });
});

Motor.iniciar({ id: "m4-s03", temporizador: { sugerido: "20–25", alertaDesde: 20 } });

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
