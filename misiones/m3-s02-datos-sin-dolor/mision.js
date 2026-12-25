// ============================================================
//  Misión M3 · Semana 2 — Datos sin dolor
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
LABS.clave = function (slide, api) {
    var cumplir = laboratorio("r-clave1", api), log = $("cl-log");
    $("cl-abrir").addEventListener("click", function () {
        var igual = slide.querySelector('[name="cl"]:checked').value === "libros";
        api.sonar("clic");
        limpiar(log);
        logEn(log, 'Catálogo ["libros"]: pide los libros a Supabase');
        logEn(log, igual ? 'Menú ["libros"]: ya se están pidiendo, usa la misma copia' : 'Menú ["libro"]: pide los libros a Supabase');
        logEn(log, igual ? "Total: 1 petición" : "Total: 2 peticiones", igual ? "ok" : "aviso");
        cumplir(igual ? "igual" : "distinta");
    });
};
LABS.invalidar = function (slide, api) {
    var cumplir = laboratorio("r-invalidar1", api), db = 3;
    $("in-btn").addEventListener("click", function () {
        var on = $("in-on").checked;
        api.sonar("clic");
        db++;
        $("in-db").textContent = db + " sugerencias";
        if (on) $("in-ui").textContent = db + " sugerencias";
        $("in-msg").textContent = on ? "La lista se pidió de nuevo. Los dos números coinciden." : "Se guardó en Supabase. La pantalla sigue mostrando la copia vieja.";
        cumplir(on ? "con" : "sin");
    });
};

// ---------- Pasos ----------
Motor.al("s-cache", function (slide, api) {
    alResolver($("r-cache1"), function () {
        $("n-cache").classList.add("oculto");
        $("r-cache2").classList.remove("oculto");
        api.hablar("Bien. Ahora una pregunta con dos componentes que necesitan los mismos datos.", "tip");
    });
});

Motor.al("s-provider", function (slide, api) {
    pistasPorFicha($("r-provider1"), {"useQuery": "`useQuery` se usa dentro de los componentes para leer. Aquí se crea y se comparte la caché.", "createContext": "La librería ya trae su propio Provider. No hay que crear un Context."});
    alResolver($("r-provider1"), function () {
        $("n-provider").classList.add("oculto");
        $("r-provider2").classList.remove("oculto");
        api.hablar("Bien. Mira ahora el error que sale cuando el Provider falta.", "tip");
    });
});

Motor.al("s-funcion", function (slide, api) {
    pistasPorFicha($("r-funcion1"), {"setLibros": "Aquí no hay estados: la función solo entrega los datos.", "catch": "`catch` atrapa errores. En esta línea hay que lanzarlo."});
    alResolver($("r-funcion1"), function () {
        $("n-funcion").classList.add("oculto");
        $("r-funcion2").classList.remove("oculto");
        api.hablar("Bien. ¿Y si se olvida el `throw`?", "tip");
    });
});

Motor.al("s-usequery", function (slide, api) {
    pistasPorFicha($("r-usequery1"), {"pedirLibros()": "Con paréntesis la llamas tú en ese momento. `queryFn` necesita la función, sin paréntesis.", "useEffect": "`useEffect` ya no hace falta: `useQuery` pide los datos solo."});
    alResolver($("r-usequery1"), function () {
        $("n-usequery").classList.add("oculto");
        $("r-usequery2").classList.remove("oculto");
        api.hablar("Bien. Lee el código que acabas de armar y piensa qué se ve al principio.", "tip");
    });
});

Motor.al("s-clave", function (slide, api) {
    if (window.LABS && LABS["clave"]) LABS["clave"](slide, api);
    alResolver($("r-clave1"), function () {
        $("n-clave").classList.add("oculto");
        $("r-clave2").classList.remove("oculto");
        api.hablar("Bien. Viste una petición y luego dos. Usa eso para responder.", "tip");
    });
});

Motor.al("s-mutacion", function (slide, api) {
    pistasPorFicha($("r-mutacion1"), {"useQuery": "`useQuery` lee en cuanto aparece el componente. Aquí se guarda al hacer clic.", "queryFn": "`queryFn` es de `useQuery`. En una mutación se llama `mutationFn`."});
    alResolver($("r-mutacion1"), function () {
        $("n-mutacion").classList.add("oculto");
        $("r-mutacion2").classList.remove("oculto");
        api.hablar("Bien. Ahora mira qué pasa si se olvida la flecha.", "tip");
    });
});

Motor.al("s-invalidar", function (slide, api) {
    pistasPorFicha($("r-invalidar2"), {"\"libros\"": "Cambiaron las sugerencias. Los libros siguen iguales.", "onClick": "`onClick` es de los botones. La mutación avisa con `onSuccess`."});
    if (window.LABS && LABS["invalidar"]) LABS["invalidar"](slide, api);
    alResolver($("r-invalidar1"), function () {
        $("n-invalidar").classList.add("oculto");
        $("r-invalidar2").classList.remove("oculto");
        api.hablar("Bien. Ahora escribe el código que marca la copia como vieja.", "tip");
    });
});

Motor.iniciar({ id: "m3-s02", temporizador: { sugerido: "20–25", alertaDesde: 20 } });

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
