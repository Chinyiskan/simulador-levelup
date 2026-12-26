// ============================================================
//  Misión M3 · Semana 1 — El front habla con la base de datos
//  Verek guía la lectura de una tabla de Supabase con supabase-js en una
//  biblioteca de barrio (tabla `libros`; el ejercicio usa `cartas` en el Álbum BIT WARS):
//  sin Express, createClient, llaves y VITE_, from/select/order, RLS,
//  lectura en useEffect con los cuatro estados, depurar y un mini reto.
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

// ---------- Paso 1: sin Express ----------
Motor.al("s-camino", function (slide, api) {
    var clas = $("clas-ca");
    var quiz = $("quiz-ca");
    pintarCodigo(api, $("ca-codigo"), [
        "// Fase 2",
        "Navegador  →  servidor Express  →  base de datos",
        "",
        "// Ahora",
        "Navegador  →  Supabase (API de la tabla + base de datos)"
    ]);
    alResolver(clas, function () {
        clas.classList.add("oculto");
        quiz.classList.remove("oculto");
        api.hablar("Bien. Una pregunta: en Express se decidía qué datos devolver. ¿Dónde se decide ahora quién puede leer la tabla?", "tip");
    });
});

// ---------- Paso 2: createClient ----------
Motor.al("s-cliente", function (slide, api) {
    var w = $("huecos-cl");
    pintarCodigo(api, $("cl-env"), [
        "VITE_SUPABASE_URL=https://tu-proyecto.supabase.co",
        "VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxx"
    ]);
    pistasPorFicha(w, {
        "SUPABASE_URL": "Vite solo deja pasar al navegador las variables que empiezan por `VITE_`. Sin el prefijo la variable llega `undefined`.",
        "useState": "`useState` guarda estado en un componente. El cliente de Supabase se crea con `createClient`."
    });
    alResolver(w, function () {
        $("cl-nota").classList.add("oculto");
        $("quiz-cl").classList.remove("oculto");
        api.hablar("Bien. Una pregunta sobre el archivo `.env`: cambias un valor con `pnpm dev` corriendo.", "advertencia");
    });
});

// ---------- Paso 3: llaves ----------
Motor.al("s-llaves", function (slide, api) {
    var clas = $("clas-ll");
    alResolver(clas, function () {
        clas.classList.add("oculto");
        $("ll-nota").classList.add("oculto");
        $("quiz-ll").classList.remove("oculto");
        api.hablar("Bien. Ahora un caso real: un compañero escribe la llave secret con prefijo `VITE_`.", "oops");
    });
});

// ---------- Paso 4: from, select, order ----------
Motor.al("s-leer", function (slide, api) {
    var w = $("huecos-le");
    pistasPorFicha(w, {
        "rows": "La respuesta de Supabase se llama `data`, igual que en la documentación. `rows` no existe.",
        "filter": "`filter` es un método de arreglos, no de la consulta. Para ordenar la consulta se usa `order`."
    });
    alResolver(w, function () {
        $("le-nota").classList.add("oculto");
        $("quiz-le").classList.remove("oculto");
        api.hablar("Bien. La tabla `libros` tiene 6 filas. Responde qué trae `data` cuando todo sale bien.", "tip");
    });
});

// ---------- Paso 5: RLS ----------
Motor.al("s-rls", function (slide, api) {
    var q = $("quiz-rl1");
    var h = $("huecos-rl");
    var consola = $("rls-consola");
    var visto = {};
    $("rls-pedir").addEventListener("click", function () {
        api.sonar("clic");
        var rls = $("rls-on").checked;
        var pol = $("rls-pol").checked;
        consola.innerHTML = "";
        consola.classList.remove("error");
        if (!rls) {
            logEn(consola, "{ data: [6 filas], error: null }");
            logEn(consola, "Sin RLS la tabla queda abierta: cualquiera con la llave publishable puede leerla y escribirla.", "aviso");
        } else if (!pol) {
            logEn(consola, "{ data: [], error: null }");
        } else {
            logEn(consola, "{ data: [6 filas], error: null }");
        }
        visto[(rls ? "1" : "0") + (pol ? "1" : "0")] = true;
    });
    pistasPorFicha(h, {
        "insert": "`insert` cubre las filas nuevas. Para permitir leer, la política es `for select`.",
        "false": "`using (false)` no deja pasar ninguna fila. Para que se vean todas, la condición es `true`.",
        "admin": "`admin` no es un rol de Supabase. La llave publishable sin sesión usa el rol `anon`."
    });
    alResolver(q, function () {
        q.classList.add("oculto");
        $("rl-nota").classList.add("oculto");
        h.classList.remove("oculto");
        api.hablar("Bien. Esa respuesta vacía se arregla con una política. Complétala.", "idea");
    });
});

// ---------- Paso 6: useEffect ----------
Motor.al("s-efecto", function (slide, api) {
    var w = $("huecos-ef");
    pintarCodigo(api, $("ef-uso"), [
        "useEffect(() => {",
        "    cargarLibros();",
        "}, []);"
    ]);
    pistasPorFicha(w, {
        "data": "`data` son las filas. Lo que se revisa en el `if` es `error`.",
        "setCargando": "`setCargando` ya se usa al principio y al final. Para guardar las filas se usa `setLibros`."
    });
    alResolver(w, function () {
        $("ef-nota").classList.add("oculto");
        $("quiz-ef").classList.remove("oculto");
        api.hablar("Bien. Una pregunta: ¿qué pasa si se olvida el `if (error)` y la tabla no existe?", "advertencia");
    });
});

// ---------- Paso 7: depurar ----------
Motor.al("s-depurar", function (slide, api) {
    var q1 = $("quiz-de1");
    var q2 = $("quiz-de2");
    var consola = $("de-consola");
    consola.classList.remove("error");
    logEn(consola, "{ data: [], error: null }");
    alResolver(q1, function () {
        $("de-caso").textContent = "Caso 2 de 2";
        consola.innerHTML = "";
        consola.classList.add("error");
        logEn(consola, "Error: supabaseUrl is required.");
        q1.classList.add("oculto");
        q2.classList.remove("oculto");
        api.hablar("Bien. Segundo caso: la consola ahora muestra otro mensaje y la app no abre. Lee y elige.", "oops");
    });
});

Motor.iniciar({ id: "m3-s01", temporizador: { sugerido: "20–25", alertaDesde: 20 } });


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
