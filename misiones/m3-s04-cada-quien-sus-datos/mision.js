// ============================================================
//  Misión M3 · Semana 4 — Cada quien sus datos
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
LABS.prueba = function (slide, api) {
    var cumplir = laboratorio("r-prueba1", api), log = $("pr-log");
    var TODAS = ["1 · Rayuela (Ana)", "2 · El principito (Beto)", "3 · Pedro Páramo (Ana)"], filas = TODAS.slice();
    function pintar() { $("pr-db").innerHTML = ""; filas.forEach(function (f) { $("pr-db").appendChild(crear("div", "", f)); }); }
    pintar();
    $("pr-on").addEventListener("change", function () {
        filas = TODAS.slice();
        pintar();
        limpiar(log);
        logEn(log, "Las filas volvieron a su lugar para probar de nuevo");
    });
    $("pr-borrar").addEventListener("click", function () {
        api.sonar("clic");
        limpiar(log);
        if ($("pr-on").checked) {
            logEn(log, "error: null. Filas borradas: 0");
            cumplir("con");
        } else {
            filas = filas.filter(function (f) { return f.charAt(0) !== "1"; });
            pintar();
            logEn(log, "Beto borró un libro de Ana", "aviso");
            cumplir("sin");
        }
    });
    $("pr-leer").addEventListener("click", function () {
        api.sonar("clic");
        limpiar(log);
        var on = $("pr-on").checked;
        var ve = on ? filas.filter(function (f) { return f.indexOf("Beto") > 0; }) : filas;
        logEn(log, "Beto recibe " + ve.length + (ve.length === 1 ? " fila: " : " filas: ") + ve.join(", "));
        if (on) cumplir("leer");
    });
};

// ---------- Pasos ----------
Motor.al("s-dueno", function (slide, api) {
    alResolver($("r-dueno1"), function () {
        $("n-dueno").classList.add("oculto");
        $("r-dueno2").classList.remove("oculto");
        api.hablar("Bien. Ahora llega una persona nueva a la biblioteca.", "tip");
    });
});

Motor.al("s-crear", function (slide, api) {
    pistasPorFicha($("r-crear1"), {"usuario.email": "La columna guarda el id. El correo puede cambiar.", "update": "`update` cambia filas que ya existen. Para una nueva va `insert`.", "id": "`id` es el número de la fila y lo pone la base de datos."});
    alResolver($("r-crear1"), function () {
        $("n-crear").classList.add("oculto");
        $("r-crear2").classList.remove("oculto");
        api.hablar("Bien. La fila tiene más columnas de las que mandaste.", "tip");
    });
});

Motor.al("s-cambiar", function (slide, api) {
    pistasPorFicha($("r-cambiar1"), {"insert": "`insert` crearía otra fila. Esta ya existe.", "titulo": "El título puede repetirse entre personas. La fila exacta se busca por `id`."});
    alResolver($("r-cambiar1"), function () {
        $("n-cambiar").classList.add("oculto");
        $("r-cambiar2").classList.remove("oculto");
        api.hablar("Bien. Cuidado con la columna que pones en `eq`.", "tip");
    });
});

Motor.al("s-objeto", function (slide, api) {
    pistasPorFicha($("r-objeto1"), {"id, leido": "Así serían dos parámetros, y `mutate` manda uno solo. Faltan las llaves.", "1, true": "`mutate` toma solo el primer valor. Los dos van dentro de un objeto."});
    alResolver($("r-objeto1"), function () {
        $("n-objeto").classList.add("oculto");
        $("r-objeto2").classList.remove("oculto");
        api.hablar("Bien. ¿Y si se mandan los dos valores sueltos?", "tip");
    });
});

Motor.al("s-using", function (slide, api) {
    pistasPorFicha($("r-using1"), {"anon": "`anon` es alguien sin sesión. Aquí hace falta saber quién es.", "usuario.id": "`usuario.id` existe en React. En SQL quien pregunta es `auth.uid()`."});
    alResolver($("r-using1"), function () {
        $("n-using").classList.add("oculto");
        $("r-using2").classList.remove("oculto");
        api.hablar("Bien. Beto pide la tabla completa. ¿Qué le llega?", "tip");
    });
});

Motor.al("s-check", function (slide, api) {
    alResolver($("r-check1"), function () {
        $("n-check").classList.add("oculto");
        $("r-check2").classList.remove("oculto");
        api.hablar("Bien. Beto intenta hacer trampa. Mira qué le responden.", "tip");
    });
});

Motor.al("s-prueba", function (slide, api) {
    pistasPorFicha($("r-prueba2"), {"\"Ana\"": "La clave tiene que servir para cualquier persona. Usa el id de quien entró.", "\"libros\"": "La clave empieza por `\"lista\"`. Tiene que ser el mismo nombre."});
    if (window.LABS && LABS["prueba"]) LABS["prueba"](slide, api);
    alResolver($("r-prueba1"), function () {
        $("n-prueba").classList.add("oculto");
        $("r-prueba2").classList.remove("oculto");
        api.hablar("Bien. La base de datos quedó cuidada. Falta la copia que guarda el navegador.", "tip");
    });
});

Motor.iniciar({ id: "m3-s04", temporizador: { sugerido: "20–25", alertaDesde: 20 } });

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
