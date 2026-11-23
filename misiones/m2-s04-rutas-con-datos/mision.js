// ============================================================
//  Misión M2 · Semana 4 — Rutas con datos
//  Nova arma PaginaProducto paso a paso en el Mercado Orbital:
//  ruta con :id, useParams, el id es texto, Link por pieza,
//  fetch con el id, [id] en el efecto, find con Number(id),
//  useNavigate y useSearchParams.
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

// ---------- Datos del Mercado Orbital (catálogo y fichas reales) ----------
var PIEZAS = {
    1: { n: "Motor de iones", c: "Propulsión", p: 1200, f: "Forja Orbital Vega", s: 4 },
    2: { n: "Escudo deflector", c: "Defensa", p: 950, f: "Astilleros Umbral", s: 7 },
    3: { n: "Batería de plasma", c: "Energía", p: 480, f: "Laboratorios Nébula", s: 12 },
    4: { n: "Casco de piloto", c: "Equipo", p: 300, f: "Taller de Kuma", s: 9 },
    5: { n: "Kit de reparación", c: "Equipo", p: 220, f: "Taller de Kuma", s: 15 },
    6: { n: "Radar de largo alcance", c: "Navegación", p: 760, f: "Laboratorios Nébula", s: 3 },
    7: { n: "Propulsor turbo", c: "Propulsión", p: 640, f: "Forja Orbital Vega", s: 6 },
    8: { n: "Cristal Bit", c: "Energía", p: 1500, f: "Astilleros Umbral", s: 0 }
};

// Dirección de la barra del navegador falso
function ponerUrl(nodo, ruta) { if (nodo) nodo.textContent = ruta; }

// Página 404 (ruta "*")
function noEncontradaEl() {
    var d = crear("div", "mt-pagina");
    d.appendChild(crear("small", "mt-nombre", "PaginaNoEncontrada"));
    d.appendChild(crear("h3", "", "Esta sección no existe en la estación"));
    d.appendChild(crear("p", "", "Revisa la dirección o vuelve al mostrador de Nova."));
    return d;
}

// Rutas de la tienda en los pasos 1 y 2: solo producto/:id y la 404.
// React Router compara sin distinguir mayúsculas y sin la barra final.
// Devuelve el valor del parámetro o null si la ruta no coincide.
function paramDeRuta(ruta) {
    var m = /^\/producto\/([^\/]+)\/?$/i.exec(ruta);
    return m ? decodeURIComponent(m[1]) : null;
}

function pintarRutaProducto(cuerpo, ruta) {
    cuerpo.innerHTML = "";
    var id = paramDeRuta(ruta);
    if (id === null) { cuerpo.appendChild(noEncontradaEl()); return; }
    var d = crear("div", "mt-pagina");
    d.appendChild(crear("small", "mt-nombre", "PaginaProducto"));
    d.appendChild(crear("h3", "", "Ficha de la pieza " + id));
    cuerpo.appendChild(d);
}

// Ficha ya cargada (lo que pinta PaginaProducto con los datos del servidor)
function fichaEl(id, conPrecio) {
    var pz = PIEZAS[id];
    var d = crear("div", "mt-pagina");
    d.appendChild(crear("small", "mt-nombre", "PaginaProducto"));
    d.appendChild(crear("h3", "", pz.n));
    d.appendChild(crear("p", "", "Fabricante: " + pz.f + " · Stock: " + pz.s));
    if (conPrecio) d.appendChild(crear("p", "precio-ficha", pz.p + " cr"));
    return d;
}

function cargandoEl(texto) {
    var d = crear("div", "estado-cat cargando");
    d.appendChild(crear("span", "anillo"));
    d.appendChild(crear("p", "estado-titulo", texto || "Cargando ficha..."));
    return d;
}

function errorFichaEl(codigo) {
    var d = crear("div", "estado-cat error-cat");
    d.appendChild(crear("p", "estado-titulo", "Esa pieza no está en el almacén"));
    d.appendChild(crear("p", "estado-detalle", "El servidor respondió " + codigo));
    return d;
}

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

// ---------- Paso 1: ruta con :id ----------
Motor.al("s-ruta", function (slide, api) {
    var w = $("huecos-ru");
    var quiz = $("quiz-ru");
    var cuerpo = $("ru-cuerpo");

    pistasPorFicha(w, {
        "producto/3": "Con `producto/3` la ruta solo sirve a la pieza 3. El valor que cambia se escribe como parámetro: dos puntos y un nombre.",
        "producto/id": "Sin los dos puntos, `id` es texto fijo y la ruta solo coincide con `/producto/id`. El parámetro se marca con `:`.",
        "producto/{id}": "En un path el parámetro va con dos puntos: `:id`; las llaves son de JSX."
    });

    function ir(r) { ponerUrl($("ru-url"), r); pintarRutaProducto(cuerpo, r); }
    pintarRutaProducto(cuerpo, "/producto/3");
    Array.prototype.forEach.call(slide.querySelectorAll("[data-ir-ruta]"), function (b) {
        b.addEventListener("click", function () { api.sonar("clic"); ir(b.dataset.irRuta); });
    });
    alResolver(w, function () {
        $("ru-nota").classList.add("oculto");
        quiz.classList.remove("oculto");
        api.hablar("Bien. Ahora prueba las direcciones: pulsa `/producto/3` y después `/producto`. Elige por qué la segunda pinta la página 404.", "tip");
    });
});

// ---------- Paso 2: useParams ----------
Motor.al("s-params", function (slide, api) {
    var w = $("huecos-pa");
    var cuerpo = $("pa-cuerpo");
    pistasPorFicha(w, {
        "useParam": "El hook se llama `useParams`, en plural, y se importa de react-router.",
        "useRoute": "`useRoute` no existe en React Router. El hook que lee los parámetros de la URL es `useParams`.",
        "piezaId": "El nombre entre llaves tiene que ser el mismo que va después de los dos puntos en la ruta: `:id`. Con otro nombre el valor sería `undefined`."
    });

    function ir(r) {
        ponerUrl($("pa-url"), r);
        pintarRutaProducto(cuerpo, r);
        var id = paramDeRuta(r);
        pintarCodigo(api, $("pa-obj"), [
            "useParams()   // { id: \"" + id + "\" }",
            "const { id } = useParams();   // id vale \"" + id + "\""
        ], { 0: "ejecutada" });
    }
    Array.prototype.forEach.call(slide.querySelectorAll("[data-ir-ruta]"), function (b) {
        b.addEventListener("click", function () { api.sonar("clic"); ir(b.dataset.irRuta); });
    });
    alResolver(w, function () {
        $("pa-nota").classList.add("oculto");
        $("pa-sim").classList.remove("oculto");
        ir("/producto/3");
    });
});

// ---------- Paso 3: el id es texto ----------
Motor.al("s-texto", function (slide, api) {
    var quiz = $("quiz-tx");
    var consola = $("tx-consola");
    pintarCodigo(api, $("tx-codigo"), [
        "// dirección: /producto/3",
        "const { id } = useParams();",
        "const producto = productos.find((p) => p.id === id);"
    ]);
    alResolver(quiz, function () {
        consola.classList.remove("oculto");
        logEn(consola, "typeof id          // \"string\"");
        logEn(consola, "id === 3           // false");
        logEn(consola, "Number(id) === 3   // true");
        logEn(consola, "producto           // undefined");
    });
});

// ---------- Paso 4: Link por pieza ----------
Motor.al("s-link", function (slide, api) {
    var w = $("huecos-li");
    var cuerpo = $("li-cuerpo");
    pistasPorFicha(w, {
        "href": "`Link` recibe la dirección en `to`. `href` es de `<a>`, que recarga la página.",
        "id": "Dentro de `TarjetaProducto` no hay una variable `id` suelta: el id viene dentro del objeto `producto`."
    });

    function catalogo() {
        ponerUrl($("li-url"), "/catalogo");
        cuerpo.innerHTML = "";
        var grid = crear("div", "mini-grid");
        [1, 2, 3, 4].forEach(function (id) {
            var t = crear("div", "tarjeta-mini");
            t.appendChild(crear("b", "", PIEZAS[id].n));
            t.appendChild(crear("span", "", PIEZAS[id].p + " cr"));
            var b = crear("button", "boton-tarjeta", "Ver ficha");
            b.addEventListener("click", function () { api.sonar("clic"); ficha(id); });
            t.appendChild(b);
            grid.appendChild(t);
        });
        cuerpo.appendChild(grid);
    }
    function ficha(id) {
        ponerUrl($("li-url"), "/producto/" + id);
        cuerpo.innerHTML = "";
        var d = crear("div", "mt-pagina");
        d.appendChild(crear("small", "mt-nombre", "PaginaProducto"));
        d.appendChild(crear("h3", "", "Ficha de la pieza " + id));
        var volver = crear("button", "boton-tarjeta sec suelto", "Volver al catálogo");
        volver.style.marginTop = "6px";
        volver.addEventListener("click", function () { api.sonar("clic"); catalogo(); });
        d.appendChild(volver);
        cuerpo.appendChild(d);
    }
    alResolver(w, function () {
        $("li-nota").classList.add("oculto");
        $("li-sim").classList.remove("oculto");
        catalogo();
    });
});

// ---------- Paso 5: fetch con el id ----------
Motor.al("s-fetch", function (slide, api) {
    var w = $("huecos-fe");
    var reto = $("reto-fe");
    var cuerpo = $("fe-cuerpo");
    var consola = $("fe-consola");
    var input = $("fe-input");
    var ticket = 0;

    pistasPorFicha(w, {
        "ficha.id": "En el primer render `ficha` vale `null`, y `null.id` rompe la página. El id de la dirección ya lo tienes de `useParams`.",
        "\"id\"": "Dentro de `${ }`, las comillas hacen que `id` sea texto fijo: el pedido iría a `/api/fichas/id.json`, que no existe.",
        "productos": "`productos` es el arreglo completo del catálogo. Dentro del texto saldría `[object Object]` repetido."
    });

    // Pinta lo que haría PaginaProducto con esta dirección. Devuelve true si el servidor respondió 404.
    function ir(d) {
        ticket++;
        var mio = ticket;
        consola.innerHTML = "";
        consola.classList.remove("error");
        cuerpo.innerHTML = "";
        var id = paramDeRuta(d);
        if (id === null) { cuerpo.appendChild(noEncontradaEl()); return false; }
        cuerpo.appendChild(cargandoEl());
        var existe = /^[1-8]$/.test(id);
        setTimeout(function () {
            if (mio !== ticket) return;
            cuerpo.innerHTML = "";
            if (existe) { cuerpo.appendChild(fichaEl(Number(id))); return; }
            cuerpo.appendChild(errorFichaEl(404));
            consola.classList.add("error");
            logEn(consola, "Failed to load resource: the server responded with a status of 404 (Not Found)");
            logEn(consola, "localhost:5173/api/fichas/" + id + ".json");
            if (!reto.classList.contains("hecha")) {
                api.sonar("ok");
                api.hecha(reto);
            }
        }, 450);
        return !existe;
    }
    function enviar() {
        var d = input.value.trim();
        if (d === "") d = "/";
        if (d.charAt(0) !== "/") d = "/" + d;
        input.value = d;
        api.sonar("clic");
        ir(d);
    }
    $("fe-ir").addEventListener("click", enviar);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") enviar(); });

    alResolver(w, function () {
        $("fe-nota").classList.add("oculto");
        reto.classList.remove("oculto");
        ir("/producto/3");
        api.hablar("Bien. Ahora escribe `/producto/99` en la barra de direcciones y pulsa Ir. Mira la pantalla y la consola.", "tip");
    });
});

// ---------- Paso 6: dependencias [id] ----------
Motor.al("s-dep", function (slide, api) {
    var reto = $("reto-dep");
    var w = $("huecos-dp");
    var cuerpo = $("dp-cuerpo");
    var red = $("dp-red");
    var pre = $("dp-codigo");
    var l3 = $("dp-l3"), l4 = $("dp-l4");

    // La respuesta del hueco es un arreglo completo: "[id]". Dentro del [[ ]] del HTML no cabe, así que se asigna aquí.
    Array.prototype.forEach.call(w.querySelectorAll(".hueco"), function (h) {
        if (h.dataset.respuesta === "@arr") h.dataset.respuesta = "[id]";
    });
    pistasPorFicha(w, {
        "[]": "Con `[]` el efecto corre una sola vez, justo lo que acabas de ver: la ficha no cambia al cambiar el id.",
        "[ficha]": "`ficha` cambia cuando llega la respuesta, así que el efecto pediría otra vez y otra vez, sin parar. Lo que debe disparar el pedido es el id de la URL.",
        "[cargando]": "`cargarFicha` cambia `cargando` en cada pedido: el efecto se volvería a disparar sin parar. El pedido depende del id de la URL.",
        "[productos]": "`productos` no cambia al cambiar de pieza. El pedido depende del id de la URL."
    });

    pintarCodigo(api, pre, [
        "useEffect(() => {",
        "    cargarFicha();",
        "}, []);"
    ], { 2: "linea-error" });

    var modo = "vacio";   // "vacio" = [] ; "id" = [id]
    var montada = false;
    var mostrada = null;
    var token = 0;
    var vio3 = false, vio4 = false;

    function pintarInicio() {
        cuerpo.innerHTML = "";
        cuerpo.appendChild(crear("p", "mt-blanco", "Pulsa un enlace del menú"));
    }
    function cargar(id, veces) {
        token++;
        var mio = token;
        cuerpo.innerHTML = "";
        cuerpo.appendChild(cargandoEl());
        setTimeout(function () {
            if (mio !== token) return;
            cuerpo.innerHTML = "";
            cuerpo.appendChild(fichaEl(id));
            mostrada = id;
            logEn(red, "GET /api/fichas/" + id + ".json   200", "ok");
            if (veces === 2) logEn(red, "GET /api/fichas/" + id + ".json   200   (StrictMode repite el efecto al montar)", "ok");
        }, 450);
    }
    function ir(id) {
        ponerUrl($("dp-url"), "/producto/" + id);
        if (!montada) { montada = true; cargar(id, 2); }
        else if (modo === "id") cargar(id, 1);
        // con [] el componente sigue montado y el efecto no vuelve a correr
        if (id === 3) vio3 = true;
        if (id === 4) vio4 = true;
        if (vio3 && id === 4 && modo === "vacio" && !reto.classList.contains("hecha")) {
            setTimeout(function () {
                api.sonar("ok");
                api.hecha(reto);
                pre.classList.add("oculto");
                w.classList.remove("oculto");
                api.hablar("La ficha se quedó en la pieza anterior: el efecto con `[]` corrió una sola vez. Completa las dependencias para que se repita cuando cambie el id.", "oops");
            }, 700);
        }
    }
    pintarInicio();
    [[l3, 3], [l4, 4]].forEach(function (par) {
        par[0].addEventListener("click", function (e) {
            e.preventDefault();
            api.sonar("clic");
            ir(par[1]);
        });
    });

    alResolver(w, function () {
        modo = "id";
        montada = false; mostrada = null; token++;
        vio3 = false; vio4 = false;
        red.innerHTML = "";
        ponerUrl($("dp-url"), "/catalogo");
        pintarInicio();
        pintarCodigo(api, pre, [
            "useEffect(() => {",
            "    cargarFicha();",
            "}, [id]);"
        ], { 2: "ejecutada" });
        pre.classList.remove("oculto");
        w.classList.add("oculto");
    });
});

// ---------- Paso 7: find y Number ----------
Motor.al("s-find", function (slide, api) {
    var w = $("huecos-fi");
    var cuerpo = $("fi-cuerpo");
    var chip = $("fi-chip");
    var ticket = 0;

    pistasPorFicha(w, {
        "filter": "`filter` devuelve un arreglo con las piezas que coinciden: `producto.precio` sería `undefined`. Para una sola pieza se usa `find`.",
        "map": "`map` transforma cada elemento y devuelve otro arreglo. Para una sola pieza se usa `find`.",
        "id": "`id` viene de la URL y es texto: `3 === \"3\"` da false y `find` no encuentra nada. Hay que convertirlo.",
        "String(id)": "`id` ya es texto: `String(id)` lo deja igual. El id del catálogo es un número, así que hay que convertir a número."
    });

    function abrir() {
        ticket++;
        var mio = ticket;
        api.sonar("clic");
        cuerpo.innerHTML = "";
        cuerpo.appendChild(cargandoEl());
        chip.textContent = "producto: undefined";
        chip.classList.add("caido");
        setTimeout(function () {
            if (mio !== ticket) return;
            cuerpo.innerHTML = "";
            cuerpo.appendChild(fichaEl(3, false));
        }, 500);
        setTimeout(function () {
            if (mio !== ticket) return;
            cuerpo.innerHTML = "";
            cuerpo.appendChild(fichaEl(3, true));
            chip.textContent = "producto: { id: 3, ... }";
            chip.classList.remove("caido");
        }, 1500);
    }
    $("fi-abrir").addEventListener("click", abrir);

    alResolver(w, function () {
        $("fi-nota").classList.add("oculto");
        $("fi-sim").classList.remove("oculto");
        cuerpo.appendChild(fichaEl(3, true));
        chip.textContent = "producto: { id: 3, ... }";
        chip.classList.remove("caido");
    });
});

// ---------- Paso 8: useNavigate ----------
Motor.al("s-navegar", function (slide, api) {
    var w = $("huecos-na");
    pistasPorFicha(w, {
        "useNavigation": "`useNavigation` (con -ion) informa el estado de una navegación en curso. Para cambiar de página se usa `useNavigate`.",
        "-1": "`navigate(-1)` retrocede una página; este botón debe llevar al catálogo, con su dirección.",
        "\"catalogo\"": "Sin la barra inicial la dirección es relativa a la ruta actual y no llega al catálogo. Debe empezar con `/`."
    });
    alResolver(w, function () {
        $("na-nota").classList.add("oculto");
        $("quiz-na").classList.remove("oculto");
        api.hablar("Bien. Una pregunta más: ¿cuál botón retrocede una página cuando el cliente hace clic?", "tip");
    });
});

// ---------- Paso 9: useSearchParams ----------
Motor.al("s-busqueda", function (slide, api) {
    var w = $("huecos-bu");
    var quiz = $("quiz-bu");
    var cuerpo = $("bu-cuerpo");

    pistasPorFicha(w, {
        "useParams": "`useParams` lee los parámetros de la ruta (`:id`). Lo que va después del `?` se lee con `useSearchParams`.",
        "read": "`searchParams` es un `URLSearchParams`: se lee con `get`. `read` no existe.",
        "{ precio: \"orden\" }": "Está al revés: el nombre del parámetro va primero. La URL debe quedar `?orden=precio`."
    });

    function pintar(orden) {
        ponerUrl($("bu-url"), orden ? "/catalogo?orden=" + orden : "/catalogo");
        var lista = Object.keys(PIEZAS).map(function (k) { return PIEZAS[k]; });
        if (orden === "precio") lista.sort(function (a, b) { return a.p - b.p; });
        cuerpo.innerHTML = "";
        var cont = crear("div", "lista-cat chips-orden");
        lista.forEach(function (pz) { cont.appendChild(crear("span", "chip-cat", pz.n + " · " + pz.p)); });
        cuerpo.appendChild(cont);
    }
    pintar(null);
    $("bu-precio").addEventListener("click", function () { api.sonar("clic"); pintar("precio"); });
    $("bu-sin").addEventListener("click", function () { api.sonar("clic"); pintar(null); });

    alResolver(w, function () {
        $("bu-nota").classList.add("oculto");
        quiz.classList.remove("oculto");
        api.hablar("Bien. Prueba los dos botones y mira la barra de direcciones. Después responde qué pasa con `/catalogo` sin parámetros.", "tip");
    });
});

Motor.iniciar({ id: "m2-s04", temporizador: { sugerido: "20–25", alertaDesde: 20 } });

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
