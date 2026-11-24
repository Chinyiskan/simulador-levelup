// ============================================================
//  Misión M2 · Semana 3 — Múltiples vistas
//  El tablero de la Estación Umbral pasa de una pantalla a una app con páginas
//  (app de ejemplo: el ejercicio se hace sobre el Mercado Orbital):
//  BrowserRouter, Routes y Route, Link y NavLink, layout con Outlet,
//  rutas hijas, la 404 con "*", pages/ y components/, layout por
//  sección y la prop end de NavLink.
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

// ---------- El tablero en la pantalla de la nave ----------
// Reglas de React Router 7 que simulan las demos (verificadas en 7.18.5):
//  - sin BrowserRouter, Routes lanza el error de useRoutes y la pantalla queda en blanco;
//  - se pinta la Route cuyo path coincide con la dirección;
//  - path="*" solo gana si nada más coincide;
//  - sin ruta que coincida no se pinta nada (ni el layout) y la consola avisa;
//  - un layout sin Outlet se ve, pero la página hija no.
var PAGINAS = {
    "/": { nombre: "PaginaInicio", titulo: "Tablero de la Estación Umbral", texto: "Lo que pasa hoy en el Hangar 3, en una sola vista.", destacados: ["Revisar la antena", "Cargar combustible"] },
    "/misiones": { nombre: "PaginaMisiones", titulo: "Misiones", chips: ["Revisar la antena", "Cargar combustible", "Limpiar filtros", "Calibrar el radar"] },
    "/tripulacion": { nombre: "PaginaTripulacion", titulo: "Tripulación", texto: "Nova y Kuma están de turno en el Hangar 3." },
    "*": { nombre: "PaginaPerdida", titulo: "Esa dirección no existe en el tablero", texto: "Revisa la dirección o vuelve al inicio." }
};
var MENU = [["/", "Inicio"], ["/misiones", "Misiones"], ["/tripulacion", "Tripulación"]];

function paginaEl(ruta, existe) {
    var p = PAGINAS[existe === false ? "*" : ruta] || PAGINAS["*"];
    var d = crear("div", "mt-pagina");
    d.appendChild(crear("small", "mt-nombre", p.nombre));
    d.appendChild(crear("h3", "", p.titulo));
    if (p.chips) {
        var l = crear("div", "lista-cat");
        p.chips.forEach(function (c) { l.appendChild(crear("span", "chip-cat", c)); });
        d.appendChild(l);
    } else {
        d.appendChild(crear("p", "", p.texto));
        if (p.destacados) {
            d.appendChild(crear("small", "mt-nombre", "Misiones de hoy"));
            var ld = crear("div", "lista-cat");
            p.destacados.forEach(function (c) { ld.appendChild(crear("span", "chip-cat", c)); });
            d.appendChild(ld);
        }
    }
    return d;
}

// Encabezado del tablero: marca y menú de NavLink (activo = dirección exacta)
function encabezadoEl(ruta, alIr) {
    var enc = crear("div", "mt-enc");
    enc.appendChild(crear("span", "mt-marca", "Estación Umbral"));
    var nav = crear("span", "mt-nav");
    MENU.forEach(function (m) {
        var a = crear("a", "mt-enlace" + (m[0] === ruta ? " active" : ""), m[1]);
        a.setAttribute("href", m[0]);
        a.addEventListener("click", function (e) { e.preventDefault(); alIr(m[0]); });
        nav.appendChild(a);
    });
    enc.appendChild(nav);
    return enc;
}

// cfg: { router, rutas: [direcciones con Route], layout, outlet, estrella, alIr }
function pintarVista(cuerpo, consola, ruta, cfg) {
    cuerpo.innerHTML = "";
    if (consola) { consola.innerHTML = ""; consola.classList.toggle("error", cfg.router === false); }
    if (cfg.router === false) {
        cuerpo.appendChild(crear("p", "mt-blanco", "Pantalla en blanco"));
        if (consola) logEn(consola, "Uncaught Error: useRoutes() may be used only in the context of a <Router> component.");
        return;
    }
    var r = normRuta(ruta);
    var existe = cfg.rutas.indexOf(r) >= 0;
    if (!existe && !cfg.estrella) {
        cuerpo.appendChild(crear("p", "mt-blanco", "Pantalla en blanco"));
        if (consola) logEn(consola, 'No routes matched location "' + ruta + '"', "aviso");
        return;
    }
    if (cfg.layout) cuerpo.appendChild(encabezadoEl(r, cfg.alIr));
    if (!cfg.layout || cfg.outlet !== false) cuerpo.appendChild(paginaEl(r, existe));
}

// React Router compara sin distinguir mayúsculas y sin la barra final ("/Misiones" y "/misiones/" pintan la misma página)
function normRuta(d) { return d.toLowerCase().replace(/(.)\/$/, "$1"); }

// Dirección de la barra del navegador falso
function ponerUrl(nodo, ruta) { if (nodo) nodo.textContent = ruta; }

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

// ---------- Paso 1: BrowserRouter ----------
Motor.al("s-router", function (slide, api) {
    var quiz = $("quiz-rt");
    var cuerpo = $("rt-cuerpo");
    var consola = $("rt-consola");
    var cfg = { router: false, rutas: ["/"], layout: false };

    var ANTES = [
        "// main.jsx",
        "createRoot(document.getElementById(\"root\")).render(",
        "    <StrictMode>",
        "        <App />",
        "    </StrictMode>",
        ");"
    ];
    var DESPUES = [
        "// main.jsx",
        "import { BrowserRouter } from \"react-router\";",
        "createRoot(document.getElementById(\"root\")).render(",
        "    <StrictMode>",
        "        <BrowserRouter>",
        "            <App />",
        "        </BrowserRouter>",
        "    </StrictMode>",
        ");"
    ];
    function pintarMain(arreglado) {
        if (arreglado) pintarCodigo(api, $("rt-codigo"), DESPUES, { 1: "ejecutada", 4: "ejecutada", 6: "ejecutada" });
        else pintarCodigo(api, $("rt-codigo"), ANTES);
    }
    pintarMain(false);
    pintarVista(cuerpo, consola, "/", cfg);

    alResolver(quiz, function () {
        cfg.router = true;
        pintarMain(true);
        pintarVista(cuerpo, consola, "/", cfg);
    });
});

// ---------- Paso 2: Routes y Route ----------
Motor.al("s-rutas", function (slide, api) {
    var w = $("huecos-ru");
    var cuerpo = $("ru-cuerpo");
    var cfg = { router: true, rutas: ["/", "/misiones"], layout: false };
    var ruta = "/";

    pistasPorFicha(w, {
        "to": "`to` es la prop de `Link` y `NavLink`. La `Route` usa `path` para la dirección.",
        "component": "`component` es de versiones viejas de React Router. En la 7, la `Route` recibe `element` con el JSX ya escrito.",
        "/mision": "La página debe abrirse en `/misiones`, como dice el paso 1."
    });

    function ir(r) { ruta = r; ponerUrl($("ru-url"), r); pintarVista(cuerpo, null, r, cfg); }
    Array.prototype.forEach.call(slide.querySelectorAll("[data-ir-ruta]"), function (b) {
        b.addEventListener("click", function () { api.sonar("clic"); ir(b.dataset.irRuta); });
    });
    alResolver(w, function () {
        $("ru-nota").classList.add("oculto");
        $("ru-sim").classList.remove("oculto");
        ir("/");
    });
});

// ---------- Paso 3: Link o a href ----------
Motor.al("s-link", function (slide, api) {
    var reto = $("reto-li");
    var quiz = $("quiz-li");
    var cuerpo = $("li-cuerpo");
    var pantalla = $("li-pantalla");
    var carrito = $("li-carrito");
    var n = 0, vioA = false, vioLink = false, ocupado = false;

    pintarCodigo(api, $("li-codigo"), [
        "import { Link } from \"react-router\";",
        "<nav>",
        "    <a href=\"/misiones\">Misiones</a>",
        "    <Link to=\"/tripulacion\">Tripulación</Link>",
        "</nav>"
    ]);

    function pagina(ruta) {
        cuerpo.innerHTML = "";
        cuerpo.appendChild(paginaEl(ruta, true));
        ponerUrl($("li-url"), ruta);
    }
    pagina("/");

    function revisar() {
        if (vioA && vioLink && !reto.classList.contains("hecha")) {
            api.sonar("ok");
            api.hecha(reto);
            quiz.classList.remove("oculto");
            api.hablar("Con a href el contador volvió a 0 y con Link siguió igual. Ahora responde por qué.", "tip");
        }
    }
    function sinGuardadas() {
        if (n > 0) return false;
        api.retro(reto, "Guarda al menos una misión antes de pulsar el enlace: así ves qué pasa con el contador.", "tip");
        return true;
    }

    var agregar = $("li-agregar");
    agregar.addEventListener("click", function () {
        if (ocupado) return;
        n++;
        carrito.textContent = n;
        carrito.classList.remove("cambio"); void carrito.offsetWidth; carrito.classList.add("cambio");
        api.sonar("clic");
    });
    $("li-a").addEventListener("click", function (e) {
        e.preventDefault();
        if (ocupado || sinGuardadas()) return;
        ocupado = true;
        api.sonar("clic");
        pantalla.classList.add("recargando");
        // Un a href pide la página otra vez: el JavaScript arranca de cero y el estado de App se pierde
        setTimeout(function () {
            pantalla.classList.remove("recargando");
            n = 0;
            carrito.textContent = "0";
            pagina("/misiones");
            ocupado = false;
            vioA = true;
            // La guía vuelve al botón: hay que agregar de nuevo antes de probar Link
            agregar.removeAttribute("data-usado");
            agregar.setAttribute("data-guia", "guarda otra misión");
            revisar();
        }, 700);
    });
    $("li-link").addEventListener("click", function (e) {
        e.preventDefault();
        if (ocupado || sinGuardadas()) return;
        api.sonar("clic");
        pagina("/tripulacion");   // Link cambia la URL sin recargar: el estado sigue en memoria
        vioLink = true;
        revisar();
    });
});

// ---------- Paso 4: NavLink ----------
Motor.al("s-navlink", function (slide, api) {
    var quiz = $("quiz-nl");
    var reto = $("reto-nl");
    var nav = $("nl-nav");
    var dom = $("nl-dom");
    var ruta = "/";
    var vistas = {};

    function pintar() {
        var marcas = {};
        var lineas = MENU.map(function (m, i) {
            var activo = m[0] === ruta;
            if (activo) marcas[i] = "ejecutada";
            return activo
                ? "<a href=\"" + m[0] + "\" class=\"active\" aria-current=\"page\">" + m[1] + "</a>"
                : "<a href=\"" + m[0] + "\" class=\"\">" + m[1] + "</a>";
        });
        pintarCodigo(api, dom, lineas, marcas);
        Array.prototype.forEach.call(nav.querySelectorAll("a"), function (a) {
            a.classList.toggle("active", a.dataset.to === ruta);
        });
        ponerUrl($("nl-url"), ruta);
    }
    pintar();

    Array.prototype.forEach.call(nav.querySelectorAll("a"), function (a) {
        a.addEventListener("click", function (e) {
            e.preventDefault();
            api.sonar("clic");
            ruta = a.dataset.to;
            vistas[ruta] = true;
            pintar();
            if (vistas["/misiones"] && vistas["/tripulacion"] && !reto.classList.contains("hecha")) {
                api.sonar("ok");
                api.hecha(reto);
            }
        });
    });

    alResolver(quiz, function () {
        reto.classList.remove("oculto");
        api.hablar("Ya está. Ahora compruébalo: pulsa Misiones y Tripulación en el menú y mira qué línea recibe `active`.", "tip");
    });
});

// ---------- Paso 5: Layout y Outlet ----------
Motor.al("s-layout", function (slide, api) {
    var w = $("huecos-la");
    pistasPorFicha(w, {
        "Children": "`children` es la prop de un componente; el hueco de las rutas se llama Outlet. No es una etiqueta de React Router.",
        "Slot": "`Slot` no existe en React Router. El hueco que deja el layout para la página hija se llama Outlet."
    });
    alResolver(w, function () {
        $("la-diagrama").classList.add("oculto");
        $("quiz-la").classList.remove("oculto");
        api.hablar("Bien. Una pregunta más: ¿qué pasa al cambiar de página con este layout?", "tip");
    });
});

// ---------- Paso 6: Rutas hijas ----------
Motor.al("s-hijas", function (slide, api) {
    var w = $("huecos-hi");
    var cuerpo = $("hi-cuerpo");
    var cfg = { router: true, rutas: ["/", "/misiones", "/tripulacion"], layout: true, estrella: false };
    var ruta = "/";

    pistasPorFicha(w, {
        "component": "`component` es de versiones viejas de React Router. La `Route` recibe `element`.",
        "default": "React Router no tiene una prop `default`. La hija de la dirección del padre se marca con `index`.",
        "inicio": "Esa hija no lleva path: se marca con `index` y se pinta en `/`. El path `inicio` sería la dirección `/inicio`."
    });

    function ir(r) { ruta = r; ponerUrl($("hi-url"), r); pintarVista(cuerpo, null, r, cfg); }
    cfg.alIr = function (r) { api.sonar("clic"); ir(r); };
    alResolver(w, function () {
        $("hi-tabla").classList.add("oculto");
        $("hi-sim").classList.remove("oculto");
        ir("/");
    });
});

// ---------- Paso 7: La 404 ----------
Motor.al("s-404", function (slide, api) {
    var reto = $("reto-404");
    var w = $("huecos-nf");
    var cuerpo = $("nf-cuerpo");
    var consola = $("nf-consola");
    var input = $("nf-input");
    var cfg = { router: true, rutas: ["/", "/misiones", "/tripulacion"], layout: true, estrella: false };
    var ruta = "/";

    pistasPorFicha(w, {
        "/404": "Nadie escribe `/404` en la barra. La ruta tiene que coincidir con cualquier dirección que no exista, y eso lo hace el asterisco.",
        "error": "`error` solo coincide con la dirección `/error`. Para atrapar cualquier dirección hace falta el asterisco.",
        "PaginaInicio": "`PaginaInicio` ya tiene su ruta (la `index`). Aquí va la página que avisa que la dirección no existe."
    });

    function pintar() { ponerUrl($("nf-url"), ruta); pintarVista(cuerpo, consola, ruta, cfg); }
    cfg.alIr = function (r) { api.sonar("clic"); ruta = r; input.value = r; pintar(); };
    pintar();

    function ir() {
        var d = input.value.trim();
        if (d === "") d = "/";
        if (d.charAt(0) !== "/") d = "/" + d;
        ruta = d;
        input.value = d;
        api.sonar("clic");
        pintar();
        if (!cfg.estrella && cfg.rutas.indexOf(normRuta(d)) < 0 && !reto.classList.contains("hecha")) {
            api.sonar("ok");
            api.hecha(reto);
            w.classList.remove("oculto");
            api.hablar("Pantalla en blanco, ni el encabezado, y la consola avisa. Ahora completa la ruta que atrapa cualquier dirección.", "oops");
        }
    }
    $("nf-ir").addEventListener("click", ir);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") ir(); });

    alResolver(w, function () {
        cfg.estrella = true;
        pintar();
    });
});

// ---------- Paso 8: depurar ----------
Motor.al("s-depura", function (slide, api) {
    var quiz = $("quiz-dp");
    var quiz2 = $("quiz-dp2");
    var cuerpo = $("dp-cuerpo");
    var cfg = { router: true, rutas: ["/", "/misiones", "/tripulacion"], layout: true, outlet: false, estrella: false };
    function ir(r) { ponerUrl($("dp-url"), r); pintarVista(cuerpo, $("dp-consola"), r, cfg); }
    cfg.alIr = function (r) { api.sonar("clic"); ir(r); };
    ir("/");
    alResolver(quiz, function () {
        cfg.outlet = true;
        ir("/misiones");
        api.hablar("Con `Outlet` la página entra en el hueco. Ahora el otro fallo: dos encabezados.", "tip");
        // La primera pregunta se retira para que la segunda quepa sin scroll
        setTimeout(function () { quiz.classList.add("oculto"); quiz2.classList.remove("oculto"); }, 1500);
    });
});

// ---------- Paso 9: pages y components ----------
Motor.al("s-carpetas", function (slide, api) {
    var w = slide.querySelector(".w-clasificar");
    alResolver(w, function () {
        $("ca-nota").classList.add("oculto");
        var arbol = $("ca-arbol");
        pintarCodigo(api, arbol, [
            "src/",
            "├── components/",
            "│   Encabezado, TarjetaMision,",
            "│   ListaMisiones, LayoutEstacion",
            "├── pages/",
            "│   PaginaInicio, PaginaMisiones,",
            "│   PaginaTripulacion, PaginaPerdida",
            "├── App.jsx      estado y rutas",
            "└── main.jsx     BrowserRouter"
        ]);
        arbol.classList.remove("oculto");
    });
});

// ---------- Paso 11: end ----------
Motor.al("s-end", function (slide, api) {
    var w = $("huecos-en");
    var cuerpo = $("en-cuerpo");
    var ruta = "/soporte/envios";
    var conEnd = false;

    pistasPorFicha(w, {
        "exact": "`exact` era de React Router 5. En la versión 7 la prop se llama `end`.",
        "index": "`index` es una prop de `Route`. `NavLink` no la usa.",
        "caseSensitive": "`caseSensitive` solo cambia si importan las mayúsculas de la dirección. No limita el prefijo.",
        "replace": "`replace` cambia el historial al navegar. No cambia cuándo queda activo el enlace."
    });

    function pintar() {
        cuerpo.innerHTML = "";
        var lado = crear("div", "mt-lateral");
        lado.appendChild(crear("small", "mt-nombre", "LayoutSoporte"));
        var enlaces = [
            ["/soporte", "Inicio de soporte", conEnd ? ruta === "/soporte" : (ruta === "/soporte" || ruta.indexOf("/soporte/") === 0)],
            ["/soporte/envios", "Envíos", ruta === "/soporte/envios"]
        ];
        enlaces.forEach(function (m) {
            var a = crear("a", "mt-enlace" + (m[2] ? " active" : ""), m[1]);
            a.setAttribute("href", m[0]);
            a.addEventListener("click", function (e) { e.preventDefault(); api.sonar("clic"); ruta = m[0]; ponerUrl($("en-url"), ruta); pintar(); });
            lado.appendChild(a);
        });
        cuerpo.appendChild(lado);
        var pag = crear("div", "mt-pagina");
        pag.appendChild(crear("small", "mt-nombre", ruta === "/soporte" ? "PaginaSoporte" : "PaginaEnvios"));
        pag.appendChild(crear("h3", "", ruta === "/soporte" ? "Soporte de la estación" : "Envíos a otras estaciones"));
        cuerpo.appendChild(pag);
    }
    pintar();
    alResolver(w, function () { conEnd = true; pintar(); });
});

Motor.iniciar({ id: "m2-s03", temporizador: { sugerido: "20–25", alertaDesde: 20 } });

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
