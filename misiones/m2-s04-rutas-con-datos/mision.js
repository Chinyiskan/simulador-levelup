// ============================================================
//  Misión M2 · Semana 4 — Rutas con datos
//  Nova arma PaginaMision paso a paso en el tablero de misiones de la
//  Estación Umbral (app de práctica; el ejercicio usa el Mercado Orbital):
//  ruta con :id, useParams, el id es texto, Link por misión,
//  fetch con el id, [id] en el efecto, find con Number(id),
//  useNavigate, useSearchParams y una slide para depurar.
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

// ---------- Datos del tablero de misiones (app de práctica) ----------
// t: título · z: zona (en la lista) · d: días que faltan (en la lista)
// e: encargado (en el detalle del servidor)
var MISIONES = {
    1: { t: "Reparar la antena del muelle", z: "Muelle 2", d: 4, e: "Equipo Alfa" },
    2: { t: "Revisar el escudo del Hangar 3", z: "Hangar 3", d: 7, e: "Equipo Beta" },
    3: { t: "Escoltar el carguero", z: "Ruta norte", d: 1, e: "Equipo Alfa" },
    4: { t: "Mapear el cinturón de asteroides", z: "Sector 9", d: 12, e: "Equipo Gamma" },
    5: { t: "Recargar las baterías de la estación", z: "Sala de energía", d: 2, e: "Equipo Beta" },
    6: { t: "Entrenar a los cadetes nuevos", z: "Simulador", d: 5, e: "Equipo Gamma" }
};

// Dirección de la barra del navegador falso
function ponerUrl(nodo, ruta) { if (nodo) nodo.textContent = ruta; }

// Página 404 (ruta "*")
function perdidaEl() {
    var d = crear("div", "mt-pagina");
    d.appendChild(crear("small", "mt-nombre", "PaginaPerdida"));
    d.appendChild(crear("h3", "", "Esta zona no existe en la estación"));
    d.appendChild(crear("p", "", "Revisa la dirección o vuelve al tablero."));
    return d;
}

// Rutas de los pasos 1 y 2: solo mision/:id y la 404.
// React Router compara sin distinguir mayúsculas y acepta la barra final.
// Devuelve el valor del parámetro o null si la ruta no coincide.
function paramDeRuta(ruta) {
    var m = /^\/mision\/([^\/]+)\/?$/i.exec(ruta);
    return m ? decodeURIComponent(m[1]) : null;
}

function pintarRutaMision(cuerpo, ruta) {
    cuerpo.innerHTML = "";
    var id = paramDeRuta(ruta);
    if (id === null) { cuerpo.appendChild(perdidaEl()); return; }
    var d = crear("div", "mt-pagina");
    d.appendChild(crear("small", "mt-nombre", "PaginaMision"));
    d.appendChild(crear("h3", "", "Misión " + id));
    cuerpo.appendChild(d);
}

// Detalle ya cargado (lo que pinta PaginaMision con los datos del servidor)
function detalleEl(id, conZona) {
    var ms = MISIONES[id];
    var d = crear("div", "mt-pagina");
    d.appendChild(crear("small", "mt-nombre", "PaginaMision"));
    d.appendChild(crear("h3", "", ms.t));
    d.appendChild(crear("p", "", "Encargado: " + ms.e));
    if (conZona) d.appendChild(crear("p", "precio-ficha", ms.z));
    return d;
}

function cargandoEl(texto) {
    var d = crear("div", "estado-cat cargando");
    d.appendChild(crear("span", "anillo"));
    d.appendChild(crear("p", "estado-titulo", texto || "Cargando misión..."));
    return d;
}

function errorEl(codigo) {
    var d = crear("div", "estado-cat error-cat");
    d.appendChild(crear("p", "estado-titulo", "No se pudo cargar la misión"));
    d.appendChild(crear("p", "estado-detalle", "Servidor: " + codigo));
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
        "mision/3": "Con `mision/3` la ruta solo sirve a la misión 3. El valor que cambia se escribe como parámetro: dos puntos y un nombre.",
        "mision/id": "Sin los dos puntos, `id` es texto fijo y la ruta solo coincide con `/mision/id`. El parámetro se marca con `:`.",
        "mision/{id}": "En un path el parámetro va con dos puntos: `:id`; las llaves son de JSX."
    });

    function ir(r) { ponerUrl($("ru-url"), r); pintarRutaMision(cuerpo, r); }
    pintarRutaMision(cuerpo, "/mision/3");
    Array.prototype.forEach.call(slide.querySelectorAll("[data-ir-ruta]"), function (b) {
        b.addEventListener("click", function () { api.sonar("clic"); ir(b.dataset.irRuta); });
    });
    alResolver(w, function () {
        $("ru-nota").classList.add("oculto");
        quiz.classList.remove("oculto");
        api.hablar("Bien. Ahora prueba las direcciones: pulsa `/mision/3` y después `/mision`. Elige por qué la segunda pinta la página 404.", "tip");
    });
});

// ---------- Paso 2: useParams ----------
Motor.al("s-params", function (slide, api) {
    var w = $("huecos-pa");
    var cuerpo = $("pa-cuerpo");
    pistasPorFicha(w, {
        "useParam": "El hook se llama `useParams`, en plural, y se importa de react-router.",
        "useRoute": "`useRoute` no existe en React Router. El hook que lee los parámetros de la URL es `useParams`.",
        "misionId": "El nombre entre llaves tiene que ser el mismo que va después de los dos puntos en la ruta: `:id`. Con otro nombre el valor sería `undefined`."
    });

    function ir(r) {
        ponerUrl($("pa-url"), r);
        pintarRutaMision(cuerpo, r);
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
        ir("/mision/3");
    });
});

// ---------- Paso 3: el id es texto ----------
Motor.al("s-texto", function (slide, api) {
    var quiz = $("quiz-tx");
    var consola = $("tx-consola");
    pintarCodigo(api, $("tx-codigo"), [
        "// dirección: /mision/3",
        "const { id } = useParams();",
        "const mision = misiones.find((m) => m.id === id);"
    ]);
    alResolver(quiz, function () {
        consola.classList.remove("oculto");
        logEn(consola, "typeof id          // \"string\"");
        logEn(consola, "id === 3           // false");
        logEn(consola, "Number(id) === 3   // true");
        logEn(consola, "mision             // undefined");
    });
});

// ---------- Paso 4: Link por misión ----------
Motor.al("s-link", function (slide, api) {
    var w = $("huecos-li");
    var cuerpo = $("li-cuerpo");
    pistasPorFicha(w, {
        "href": "`Link` recibe la dirección en `to`. `href` es de `<a>`, que recarga la página.",
        "id": "Dentro de `TarjetaMision` no hay una variable `id` suelta: el id viene dentro del objeto `mision`."
    });

    function lista() {
        ponerUrl($("li-url"), "/misiones");
        cuerpo.innerHTML = "";
        var grid = crear("div", "mini-grid");
        [1, 2, 3, 4].forEach(function (id) {
            var t = crear("div", "tarjeta-mini");
            t.appendChild(crear("b", "", MISIONES[id].t));
            t.appendChild(crear("span", "", MISIONES[id].z));
            var b = crear("button", "boton-tarjeta", "Ver detalle");
            b.addEventListener("click", function () { api.sonar("clic"); detalle(id); });
            t.appendChild(b);
            grid.appendChild(t);
        });
        cuerpo.appendChild(grid);
    }
    function detalle(id) {
        ponerUrl($("li-url"), "/mision/" + id);
        cuerpo.innerHTML = "";
        var d = crear("div", "mt-pagina");
        d.appendChild(crear("small", "mt-nombre", "PaginaMision"));
        d.appendChild(crear("h3", "", "Misión " + id));
        var volver = crear("button", "boton-tarjeta sec suelto", "Volver a la lista");
        volver.style.marginTop = "6px";
        volver.addEventListener("click", function () { api.sonar("clic"); lista(); });
        d.appendChild(volver);
        cuerpo.appendChild(d);
    }
    alResolver(w, function () {
        $("li-nota").classList.add("oculto");
        $("li-sim").classList.remove("oculto");
        lista();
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
        "detalle.id": "Cuando sale el pedido, `detalle` todavía vale `null`: `null.id` lanza un error y la página muestra ese error en vez del detalle. El id de la dirección ya lo tienes de `useParams`.",
        "\"id\"": "Dentro de `${ }`, las comillas hacen que `id` sea texto fijo: el pedido iría a `/api/misiones/id.json`, que no existe.",
        "misiones": "`misiones` es el arreglo completo de la lista. Dentro del texto saldría `[object Object]` repetido."
    });

    // Pinta lo que haría PaginaMision con esta dirección
    function ir(d) {
        ticket++;
        var mio = ticket;
        consola.innerHTML = "";
        consola.classList.remove("error");
        cuerpo.innerHTML = "";
        var id = paramDeRuta(d);
        if (id === null) { cuerpo.appendChild(perdidaEl()); return; }
        cuerpo.appendChild(cargandoEl());
        var existe = /^[1-6]$/.test(id);
        setTimeout(function () {
            if (mio !== ticket) return;
            cuerpo.innerHTML = "";
            if (existe) { cuerpo.appendChild(detalleEl(Number(id))); return; }
            cuerpo.appendChild(errorEl(404));
            consola.classList.add("error");
            logEn(consola, "Failed to load resource: the server responded with a status of 404 (Not Found)");
            logEn(consola, "localhost:5173/api/misiones/" + id + ".json");
            if (!reto.classList.contains("hecha")) {
                api.sonar("ok");
                api.hecha(reto);
            }
        }, 450);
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
        ir("/mision/3");
        api.hablar("Bien. Ahora escribe `/mision/99` en la barra de direcciones y pulsa Ir. Mira la pantalla y la consola.", "tip");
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
        "[]": "Con `[]` el efecto corre una sola vez, justo lo que acabas de ver: el detalle no cambia al cambiar el id.",
        "[detalle]": "`detalle` cambia cuando llega la respuesta, así que el efecto pediría otra vez y otra vez, sin parar. Lo que debe disparar el pedido es el id de la URL.",
        "[cargando]": "`cargarDetalle` cambia `cargando` en cada pedido: el efecto se volvería a disparar sin parar. El pedido depende del id de la URL.",
        "[misiones]": "`misiones` no cambia al pasar de una misión a otra. El pedido depende del id de la URL."
    });

    pintarCodigo(api, pre, [
        "useEffect(() => {",
        "    cargarDetalle();",
        "}, []);"
    ], { 2: "linea-error" });

    var modo = "vacio";   // "vacio" = [] ; "id" = [id]
    var montada = false;
    var token = 0;
    var vio3 = false;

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
            cuerpo.appendChild(detalleEl(id));
            logEn(red, "GET /api/misiones/" + id + ".json   200", "ok");
            if (veces === 2) logEn(red, "GET /api/misiones/" + id + ".json   200   (StrictMode repite el efecto al montar)", "ok");
        }, 450);
    }
    function ir(id) {
        ponerUrl($("dp-url"), "/mision/" + id);
        if (!montada) { montada = true; cargar(id, 2); }
        else if (modo === "id") cargar(id, 1);
        // con [] el componente sigue montado y el efecto no vuelve a correr
        if (id === 3) vio3 = true;
        if (vio3 && id === 4 && modo === "vacio" && !reto.classList.contains("hecha")) {
            setTimeout(function () {
                api.sonar("ok");
                api.hecha(reto);
                pre.classList.add("oculto");
                w.classList.remove("oculto");
                api.hablar("El detalle se quedó en la misión anterior: el efecto con `[]` corrió una sola vez. Completa las dependencias para que se repita cuando cambie el id.", "oops");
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
        montada = false; token++;
        vio3 = false;
        red.innerHTML = "";
        ponerUrl($("dp-url"), "/misiones");
        pintarInicio();
        pintarCodigo(api, pre, [
            "useEffect(() => {",
            "    cargarDetalle();",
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
        "filter": "`filter` devuelve un arreglo con las misiones que coinciden: `mision.zona` sería `undefined`. Para una sola misión se usa `find`.",
        "map": "`map` transforma cada elemento y devuelve otro arreglo. Para una sola misión se usa `find`.",
        "id": "`id` viene de la URL y es texto: `3 === \"3\"` da false y `find` no encuentra nada. Hay que convertirlo.",
        "String(id)": "`id` ya es texto: `String(id)` lo deja igual. El id de la lista es un número, así que hay que convertir a número."
    });

    function abrir() {
        ticket++;
        var mio = ticket;
        api.sonar("clic");
        cuerpo.innerHTML = "";
        cuerpo.appendChild(cargandoEl());
        chip.textContent = "mision: undefined";
        chip.classList.add("caido");
        setTimeout(function () {
            if (mio !== ticket) return;
            cuerpo.innerHTML = "";
            cuerpo.appendChild(detalleEl(3, false));
        }, 500);
        setTimeout(function () {
            if (mio !== ticket) return;
            cuerpo.innerHTML = "";
            cuerpo.appendChild(detalleEl(3, true));
            chip.textContent = "mision: { id: 3, ... }";
            chip.classList.remove("caido");
        }, 1500);
    }
    $("fi-abrir").addEventListener("click", abrir);

    alResolver(w, function () {
        $("fi-nota").classList.add("oculto");
        $("fi-sim").classList.remove("oculto");
        cuerpo.appendChild(detalleEl(3, true));
        chip.textContent = "mision: { id: 3, ... }";
        chip.classList.remove("caido");
    });
});

// ---------- Paso 8: useNavigate ----------
Motor.al("s-navegar", function (slide, api) {
    var w = $("huecos-na");
    pistasPorFicha(w, {
        "useNavigation": "`useNavigation` (con -ion) informa el estado de una navegación en curso. Para cambiar de página se usa `useNavigate`.",
        "-1": "`navigate(-1)` retrocede una página; este botón debe llevar a la lista, con su dirección.",
        "\"misiones\"": "Sin la barra inicial la dirección es relativa a la ruta actual: desde `/mision/3` iría a `/mision/3/misiones`. Debe empezar con `/`."
    });
    alResolver(w, function () {
        $("na-nota").classList.add("oculto");
        $("quiz-na").classList.remove("oculto");
        api.hablar("Bien. Una pregunta más: ¿cuál botón retrocede una página cuando el usuario hace clic?", "tip");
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
        "{ urgentes: \"orden\" }": "Está al revés: el nombre del parámetro va primero. La URL debe quedar `?orden=urgentes`."
    });

    function pintar(orden) {
        ponerUrl($("bu-url"), orden ? "/misiones?orden=" + orden : "/misiones");
        var lista = Object.keys(MISIONES).map(function (k) { return MISIONES[k]; });
        if (orden === "urgentes") lista.sort(function (a, b) { return a.d - b.d; });
        cuerpo.innerHTML = "";
        var cont = crear("div", "lista-cat chips-orden");
        lista.forEach(function (ms) { cont.appendChild(crear("span", "chip-cat", ms.t + " · " + ms.d + " d")); });
        cuerpo.appendChild(cont);
    }
    pintar(null);
    $("bu-urgentes").addEventListener("click", function () { api.sonar("clic"); pintar("urgentes"); });
    $("bu-sin").addEventListener("click", function () { api.sonar("clic"); pintar(null); });

    alResolver(w, function () {
        $("bu-nota").classList.add("oculto");
        quiz.classList.remove("oculto");
        api.hablar("Bien. Prueba los dos botones y mira la barra de direcciones. Después responde qué pasa con `/misiones` sin parámetros.", "tip");
    });
});

// ---------- Paso 10: depurar ----------
Motor.al("s-depurar", function (slide, api) {
    var q1 = $("quiz-de1");
    var q2 = $("quiz-de2");
    var pre = $("de-codigo");
    var consola = $("de-consola");

    pintarCodigo(api, pre, [
        "// App.jsx: <Route path=\"mision/:id\" ... />",
        "function PaginaMision({ misiones }) {",
        "    const { misionId } = useParams();",
        "    // estados detalle, cargando y error",
        "    async function cargarDetalle() {",
        "        // ...",
        "        const response = await fetch(`/api/misiones/${misionId}.json`);",
        "        // ...",
        "    }",
        "    useEffect(() => { cargarDetalle(); }, [misionId]);",
        "}"
    ]);
    consola.classList.add("error");
    logEn(consola, "Failed to load resource: the server responded with a status of 404 (Not Found)");
    logEn(consola, "localhost:5173/api/misiones/undefined.json");

    alResolver(q1, function () {
        pintarCodigo(api, pre, [
            "function PaginaMision({ misiones, onAceptar }) {",
            "    const navigate = useNavigate();",
            "    // estados y mision, como antes",
            "    if (cargando) return <p>Cargando misión...</p>;",
            "    return (",
            "        <article className=\"detalle\">",
            "            <h2>{detalle.titulo}</h2>",
            "            <button onClick={navigate(\"/misiones\")}>Volver</button>",
            "        </article>",
            "    );",
            "}"
        ]);
        consola.innerHTML = "";
        logEn(consola, "Cannot update a component (`BrowserRouter`) while rendering a different component (`PaginaMision`).");
        q1.classList.add("oculto");
        q2.classList.remove("oculto");
        api.hablar("Bien visto: con `misionId` el valor era `undefined`. Segundo caso: esta página salta sola a la lista. Lee el código nuevo y la consola.", "oops");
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
