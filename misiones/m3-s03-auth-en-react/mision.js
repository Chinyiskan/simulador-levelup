// ============================================================
//  Misión M3 · Semana 3 — Auth en React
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
LABS.entrar = function (slide, api) {
    var cumplir = laboratorio("r-entrar1", api), log = $("en-log"), adentro = false;
    $("en-entrar").addEventListener("click", function () {
        api.sonar("clic");
        var ok = $("en-mail").value.trim().toLowerCase() === "lucia@correo.com" && $("en-pass").value === "lectora2027";
        limpiar(log);
        if (!ok) {
            log.classList.add("error");
            logEn(log, "error.message: Invalid login credentials");
            cumplir("mal");
            return;
        }
        adentro = true;
        logEn(log, "error: null");
        logEn(log, "Sesión guardada en el navegador");
        $("en-menu").textContent = "Menú: Hola, Lucía";
        $("en-salir").disabled = false;
        cumplir("bien");
    });
    $("en-salir").addEventListener("click", function () {
        if (!adentro) return;
        api.sonar("clic");
        adentro = false;
        limpiar(log);
        logEn(log, "Sesión borrada del navegador. La cuenta sigue en Supabase");
        $("en-menu").textContent = "Menú: Hacer carnet";
        this.disabled = true;
        cumplir("salir");
    });
};
LABS.buscando = function (slide, api) {
    var cumplir = laboratorio("r-buscando1", api), log = $("bu-log");
    $("bu-btn").addEventListener("click", function () {
        var on = $("bu-on").checked;
        api.sonar("clic");
        limpiar(log);
        logEn(log, "1. La página abre: buscando true, lector null");
        logEn(log, on ? '2. Se ve "Buscando tu carnet..."' : "2. lector es null: la manda a /carnet");
        logEn(log, "3. Llega el aviso: lector Lucía");
        logEn(log, on ? "4. Se ven sus préstamos" : "4. Lucía tiene sesión y quedó en /carnet", on ? "ok" : "aviso");
        cumplir(on ? "con" : "sin");
    });
};

// ---------- Pasos ----------
Motor.al("s-sesion", function (slide, api) {
    alResolver($("r-sesion1"), function () {
        $("n-sesion").classList.add("oculto");
        $("r-sesion2").classList.remove("oculto");
        api.hablar("Bien. Ahora piensa en la contraseña: alguien tiene que guardarla.", "tip");
    });
});

Motor.al("s-registro", function (slide, api) {
    pistasPorFicha($("r-registro1"), {"insert": "`insert` agrega filas a tus tablas. Las cuentas se crean con `signUp`.", "contraseña": "Las propiedades de Supabase van en inglés: `password`."});
    alResolver($("r-registro1"), function () {
        $("n-registro").classList.add("oculto");
        $("r-registro2").classList.remove("oculto");
        api.hablar("Bien. La cuenta ya tiene nombre. ¿Cómo lo lees después?", "tip");
    });
});

Motor.al("s-entrar", function (slide, api) {
    if (window.LABS && LABS["entrar"]) LABS["entrar"](slide, api);
    alResolver($("r-entrar1"), function () {
        $("n-entrar").classList.add("oculto");
        $("r-entrar2").classList.remove("oculto");
        api.hablar("Bien. Viste el mensaje de error. Es corto por una razón.", "tip");
    });
});

Motor.al("s-aviso", function (slide, api) {
    pistasPorFicha($("r-aviso1"), {"signOut": "`signOut` cierra la sesión de la persona. Aquí solo hay que dejar de escuchar.", "true": "Ya llegó la respuesta: `buscando` pasa a `false`."});
    alResolver($("r-aviso1"), function () {
        $("n-aviso").classList.add("oculto");
        $("r-aviso2").classList.remove("oculto");
        api.hablar("Bien. Falta una línea por entender: la del `return`.", "tip");
    });
});

Motor.al("s-buscando", function (slide, api) {
    if (window.LABS && LABS["buscando"]) LABS["buscando"](slide, api);
    alResolver($("r-buscando1"), function () {
        $("n-buscando").classList.add("oculto");
        $("r-buscando2").classList.remove("oculto");
        api.hablar("Bien. Sin `buscando`, a Lucía la sacaron aunque tenía sesión.", "tip");
    });
});

Motor.al("s-ruta", function (slide, api) {
    pistasPorFicha($("r-ruta1"), {"Link": "`Link` espera un clic. `Navigate` cambia de página al pintarse.", "lector": "Sin el signo `!` sacarías a quien sí entró."});
    alResolver($("r-ruta1"), function () {
        $("n-ruta").classList.add("oculto");
        $("r-ruta2").classList.remove("oculto");
        api.hablar("Bien. Sigue el código con alguien que no tiene sesión.", "tip");
    });
});

Motor.al("s-dos", function (slide, api) {
    alResolver($("r-dos1"), function () {
        $("n-dos").classList.add("oculto");
        $("r-dos2").classList.remove("oculto");
        api.hablar("Bien. Un caso para aplicar eso.", "tip");
    });
});

Motor.iniciar({ id: "m3-s03", temporizador: { sugerido: "20–25", alertaDesde: 20 } });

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
