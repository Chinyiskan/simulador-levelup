// ============================================================
//  Misión M4 · Semana 1 — Tu superpoder
//  Verek guía la lección con una app de apuntes como ejemplo.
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
LABS.estado = function (slide, api) {
    var cumplir = laboratorio("r-estado1", api), v = { envio: false, pagos: false };
    function pintar() {
        $("es-v1").textContent = v.envio + (v.envio ? " · Llegan en 3 días." : "");
        $("es-v2").textContent = v.pagos + (v.pagos ? " · Con tarjeta." : "");
    }
    ["envio", "pagos"].forEach(function (k) {
        $("es-" + k).addEventListener("click", function () {
            api.sonar("clic");
            v[k] = !v[k];
            pintar();
            var otro = k === "envio" ? "pagos" : "envio";
            $("es-msg").textContent = "Cambió " + k + ". El valor de " + otro + " sigue en " + v[otro] + ".";
            cumplir(k);
        });
    });
};
LABS.efecto = function (slide, api) {
    var cumplir = laboratorio("r-efecto2", api), caja = $("ap-texto"), guardado = "";
    function modo() { return slide.querySelector('[name="ap"]:checked').value; }
    slide.querySelectorAll('[name="ap"]').forEach(function (r) {
        r.addEventListener("change", function () {
            caja.value = modo() === "hook" ? guardado : "";
            $("ap-msg").textContent = "Escribe algo y recarga.";
        });
    });
    caja.addEventListener("input", function () { if (modo() === "hook") guardado = caja.value; });
    $("ap-f5").addEventListener("click", function () {
        api.sonar("clic");
        if (!caja.value.trim()) { $("ap-msg").textContent = "Primero escribe algo en la caja."; return; }
        var hook = modo() === "hook";
        caja.value = hook ? guardado : "";
        $("ap-msg").textContent = hook ? "Página recargada. El apunte sigue ahí." : "Página recargada. El apunte se perdió.";
        cumplir(hook ? "con" : "sin");
    });
};

// ---------- Pasos ----------
Motor.al("s-repetida", function (slide, api) {
    alResolver($("r-repetida1"), function () {
        $("n-repetida").classList.add("oculto");
        $("r-repetida2").classList.remove("oculto");
        api.hablar("Bien. Ahora mira otro componente de la misma app.", "tip");
    });
});

Motor.al("s-crear", function (slide, api) {
    pistasPorFicha($("r-crear1"), {"interruptor": "Le falta el comienzo: el nombre de un hook empieza por `use`.", "setActivo": "El componente necesita la función que pone el valor al revés: `alternar`."});
    alResolver($("r-crear1"), function () {
        $("n-crear").classList.add("oculto");
        $("r-crear2").classList.remove("oculto");
        api.hablar("Bien. Mira qué pasa cuando falta el `return`.", "tip");
    });
});

Motor.al("s-usar", function (slide, api) {
    pistasPorFicha($("r-usar1"), {"useInterruptor": "Sin paréntesis no se ejecuta. Hay que llamarlo para que devuelva algo.", "abierto": "Ese nombre no viene en el objeto. El hook devuelve `activo` y `alternar`.", "alternar()": "Con paréntesis se ejecuta al pintar, sin esperar el clic."});
    alResolver($("r-usar1"), function () {
        $("n-usar").classList.add("oculto");
        $("r-usar2").classList.remove("oculto");
        api.hablar("Bien. Un hook también puede devolver un arreglo. Mira esta variante.", "tip");
    });
});

Motor.al("s-reglas", function (slide, api) {
    alResolver($("r-reglas1"), function () {
        $("n-reglas").classList.add("oculto");
        $("r-reglas2").classList.remove("oculto");
        api.hablar("Bien. Ahora arregla un componente que rompe la segunda regla.", "tip");
    });
});

Motor.al("s-estado", function (slide, api) {
    LABS["estado"](slide, api);
    alResolver($("r-estado1"), function () {
        $("n-estado").classList.add("oculto");
        $("r-estado2").classList.remove("oculto");
        api.hablar("Bien. Los dos valores cambiaron por separado. Usa eso para responder.", "tip");
    });
});

Motor.al("s-efecto", function (slide, api) {
    pistasPorFicha($("r-efecto1"), {"removeItem": "`removeItem` borra lo guardado. Aquí se lee y se guarda.", "\"apunte\"": "Esa es la clave, un texto que nunca cambia. El efecto tiene que correr cuando cambia el apunte."});
    LABS["efecto"](slide, api);
    alResolver($("r-efecto1"), function () {
        $("n-efecto").classList.add("oculto");
        $("r-efecto2").classList.remove("oculto");
        api.hablar("Bien. Ahora prueba tu hook: escribe algo y recarga la página.", "tip");
    });
});

Motor.al("s-envolver", function (slide, api) {
    pistasPorFicha($("r-envolver1"), {"pedirLibros()": "Con paréntesis la ejecutas tú. `queryFn` necesita la función.", "idioma": "El nombre de un hook empieza por `use`."});
    alResolver($("r-envolver1"), function () {
        $("n-envolver").classList.add("oculto");
        $("r-envolver2").classList.remove("oculto");
        api.hablar("Bien. Piensa en lo que pasa cuando algo cambia.", "tip");
    });
});

Motor.iniciar({ id: "m4-s01", temporizador: { sugerido: "20–25", alertaDesde: 20 } });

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
