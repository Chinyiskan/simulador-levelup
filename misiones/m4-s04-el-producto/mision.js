// ============================================================
//  Misión M4 · Semana 4 — El producto
//  Verek guía la lección con la app de una peluquería como ejemplo.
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
LABS.limpia = function (slide, api) {
    var cumplir = laboratorio("r-limpia1", api), app = $("li-app");
    ["uno", "color", "aire"].forEach(function (k) {
        $("li-" + k).addEventListener("change", function () {
            app.classList.toggle(k, this.checked);
            if (this.checked) cumplir(k);
        });
    });
};

// ---------- Pasos ----------
Motor.al("s-flujo", function (slide, api) {
    alResolver($("r-flujo1"), function () {
        $("n-flujo").classList.add("oculto");
        $("r-flujo2").classList.remove("oculto");
        api.hablar("Bien. Ahora mira la primera versión de esa app.", "tip");
    });
});

Motor.al("s-limpia", function (slide, api) {
    LABS["limpia"](slide, api);
    alResolver($("r-limpia1"), function () {
        $("n-limpia").classList.add("oculto");
        $("r-limpia2").classList.remove("oculto");
        api.hablar("Bien. Falta lo que la app dice cuando algo sale mal.", "tip");
    });
});

Motor.al("s-mirar", function (slide, api) {
    alResolver($("r-mirar1"), function () {
        $("n-mirar").classList.add("oculto");
        $("r-mirar2").classList.remove("oculto");
        api.hablar("Bien. Ahora, la parte difícil de mirar.", "tip");
    });
});

Motor.al("s-readme", function (slide, api) {
    alResolver($("r-readme1"), function () {
        $("n-readme").classList.add("oculto");
        $("r-readme2").classList.remove("oculto");
        api.hablar("Bien. Falta una parte cuando el proyecto empezó con un kit.", "tip");
    });
});

Motor.al("s-contar", function (slide, api) {
    alResolver($("r-contar1"), function () {
        $("n-contar").classList.add("oculto");
        $("r-contar2").classList.remove("oculto");
        api.hablar("Bien. Después de contar el proyecto llegan las preguntas.", "tip");
    });
});

Motor.al("s-sigue", function (slide, api) {
    alResolver($("r-sigue1"), function () {
        $("n-sigue").classList.add("oculto");
        $("r-sigue2").classList.remove("oculto");
        api.hablar("Bien. Mira un ejemplo de TypeScript.", "tip");
    });
});

Motor.iniciar({ id: "m4-s04", temporizador: { sugerido: "20–25", alertaDesde: 20 } });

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
