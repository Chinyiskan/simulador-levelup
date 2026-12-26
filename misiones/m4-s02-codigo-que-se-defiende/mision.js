// ============================================================
//  Misión M4 · Semana 2 — Código que se defiende solo
//  Verek guía la lección con un cine de barrio como ejemplo.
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
LABS.rojo = function (slide, api) {
    var cumplir = laboratorio("r-rojo1", api), log = $("rj-log");
    $("rj-run").addEventListener("click", function () {
        var bien = slide.querySelector('[name="rj"]:checked').value === "bien";
        api.sonar("clic");
        limpiar(log);
        logEn(log, "\u2713 3 entradas cuestan 30", "ok");
        if (bien) {
            logEn(log, "\u2713 con 5 entradas, una es gratis", "ok");
            logEn(log, "Tests  2 passed (2)", "ok");
        } else {
            logEn(log, "\u00d7 con 5 entradas, una es gratis", "mal");
            logEn(log, "AssertionError: expected 50 to be 40", "mal");
            logEn(log, "Tests  1 failed | 1 passed (2)", "mal");
        }
        cumplir(bien ? "verde" : "rojo");
    });
};

// ---------- Pasos ----------
Motor.al("s-herramientas", function (slide, api) {
    alResolver($("r-herramientas1"), function () {
        $("n-herramientas").classList.add("oculto");
        $("r-herramientas2").classList.remove("oculto");
        api.hablar("Bien. Mira ahora la `-D` del comando de instalación.", "tip");
    });
});

Motor.al("s-primero", function (slide, api) {
    pistasPorFicha($("r-primero1"), {"calcularTotal": "Así solo la nombras. Para tener un total hay que llamarla con la cantidad.", "equals": "En Vitest la comparación se llama `toBe`."});
    alResolver($("r-primero1"), function () {
        $("n-primero").classList.add("oculto");
        $("r-primero2").classList.remove("oculto");
        api.hablar("Bien. Ahora piensa en el texto que acompaña al test.", "tip");
    });
});

Motor.al("s-rojo", function (slide, api) {
    LABS["rojo"](slide, api);
    alResolver($("r-rojo1"), function () {
        $("n-rojo").classList.add("oculto");
        $("r-rojo2").classList.remove("oculto");
        api.hablar("Bien. Ahora lee el mensaje del error con calma.", "tip");
    });
});

Motor.al("s-componente", function (slide, api) {
    pistasPorFicha($("r-componente1"), {"createRoot": "`createRoot` es de `main.jsx`, para la página real. En un test se usa `render`.", "toBe": "`toBe` compara valores. Aquí se comprueba que un elemento está en la página."});
    alResolver($("r-componente1"), function () {
        $("n-componente").classList.add("oculto");
        $("r-componente2").classList.remove("oculto");
        api.hablar("Bien. ¿Y si el texto no está?", "tip");
    });
});

Motor.al("s-clic", function (slide, api) {
    pistasPorFicha($("r-clic1"), {"\"btn-agregar\"": "Eso parece una clase de CSS. `name` es el texto que lee la persona.", "return": "Aquí hay que esperar a que el clic termine: `await`."});
    alResolver($("r-clic1"), function () {
        $("n-clic").classList.add("oculto");
        $("r-clic2").classList.remove("oculto");
        api.hablar("Bien. Mira qué pasa con el olvido más común.", "tip");
    });
});

Motor.al("s-ausente", function (slide, api) {
    pistasPorFicha($("r-ausente1"), {"getByText": "`getByText` falla si no encuentra el texto, y aquí queremos que no esté.", "null": "`null` es lo que devuelve la búsqueda. Para negar se usa `not`.", "\"1 entrada\"": "Ese texto sí debe estar. Se busca el cartel."});
    alResolver($("r-ausente1"), function () {
        $("n-ausente").classList.add("oculto");
        $("r-ausente2").classList.remove("oculto");
        api.hablar("Bien. ¿Por qué no sirve `getByText` aquí?", "tip");
    });
});

Motor.al("s-que", function (slide, api) {
    alResolver($("r-que1"), function () {
        $("n-que").classList.add("oculto");
        $("r-que2").classList.remove("oculto");
        api.hablar("Bien. Llega un reporte de un cliente del cine.", "tip");
    });
});

Motor.iniciar({ id: "m4-s02", temporizador: { sugerido: "20–25", alertaDesde: 20 } });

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
