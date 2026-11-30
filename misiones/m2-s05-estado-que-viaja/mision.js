// ============================================================
//  Misión M2 · Semana 5 — Estado que viaja
//  Nova arma PilotoContext paso a paso en el tablero de misiones de la
//  Estación Umbral (app de práctica; el ejercicio usa NaveContext en el Taller):
//  prop drilling, createContext, Provider y value, useContext, qué pasa
//  sin Provider, contexto o props, depurar y un mini reto.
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

// ---------- Mensajes de error (consola falsa) ----------
// Texto literal de V8 verificado con React 19 en /home/user/m42/VERIFICACION.md (allí con la variable nave; aquí piloto)
var ERR_SIN_PROVIDER = "TypeError: Cannot destructure property 'piloto' of 'useContext(...)' as it is null.";
var AVISO_REACT = "An error occurred in the <Cabecera> component. Consider adding an error boundary to your tree to customize error handling behavior.";
var ERR_UNDEFINED = "TypeError: Cannot read properties of undefined (reading 'nombre')";

// Tablero de práctica con contadores: cada componente anota cuántas veces se pintó.
// Con PilotoProvider en main.jsx, App llega como children: solo se repintan los que leen el contexto.
var RANGOS = ["Cadete", "Piloto", "Comandante"];

function crearTablero(cuerpo, alAscender) {
    var rango = 0;
    var pCab = 1, pTar = 1;
    var cab = crear("div", "mt-enc");
    var lista = crear("div", "tb-tarjetas");
    cuerpo.innerHTML = "";
    cuerpo.appendChild(cab);
    cuerpo.appendChild(lista);
    function pintarCabecera() {
        cab.innerHTML = "";
        cab.appendChild(crear("small", "mt-nombre", "Cabecera · pintada " + pCab));
        var t = crear("span", "tb-piloto");
        t.appendChild(document.createTextNode("Lía · "));
        t.appendChild(crear("b", "tb-rango", RANGOS[rango]));
        cab.appendChild(t);
        var b = crear("button", "boton-tarjeta", "Ascender");
        b.setAttribute("data-guia", "1 · pulsa Ascender");
        b.addEventListener("click", function () {
            rango = (rango + 1) % RANGOS.length;
            pCab++; pTar++;
            pintarCabecera(); pintarTarjeta();
            Array.prototype.forEach.call(cuerpo.querySelectorAll(".tb-rango"), function (x) { x.classList.add("cambio"); });
            if (alAscender) alAscender();
        });
        cab.appendChild(b);
    }
    var cLista = crear("div", "tarjeta-mini");
    cLista.appendChild(crear("small", "mt-nombre", "ListaMisiones · pintada 1"));
    cLista.appendChild(crear("span", "", "sin datos del piloto"));
    var cTar = crear("div", "tarjeta-mini");
    function pintarTarjeta() {
        cTar.innerHTML = "";
        cTar.appendChild(crear("small", "mt-nombre", "TarjetaMision · pintada " + pTar));
        var s = crear("span", "", "Lía · ");
        s.appendChild(crear("b", "tb-rango", RANGOS[rango]));
        cTar.appendChild(s);
    }
    lista.appendChild(cLista);
    lista.appendChild(cTar);
    pintarCabecera(); pintarTarjeta();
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

// ---------- Paso 1: prop drilling ----------
Motor.al("s-drilling", function (slide, api) {
    var clas = $("clas-dr");
    var quiz = $("quiz-dr");
    pintarCodigo(api, $("dr-codigo"), [
        "function App() {",
        "    const [piloto] = useState({ nombre: \"Lía\", rango: \"Cadete\" });",
        "    return <Tablero piloto={piloto} />;",
        "}",
        "function Tablero({ piloto }) {",
        "    return (",
        "        <>",
        "            <Cabecera piloto={piloto} />",
        "            <ListaMisiones piloto={piloto} />",
        "        </>",
        "    );",
        "}",
        "function Cabecera({ piloto }) {",
        "    return <h2>Piloto: {piloto.nombre}</h2>;",
        "}",
        "function ListaMisiones({ piloto }) {",
        "    return <TarjetaMision piloto={piloto} />;",
        "}",
        "function TarjetaMision({ piloto }) {",
        "    return <p>Asignada a {piloto.nombre}</p>;",
        "}"
    ]);
    alResolver(clas, function () {
        clas.classList.add("oculto");
        quiz.classList.remove("oculto");
        api.hablar("Bien. Una pregunta: ¿qué pasa si `ListaMisiones` olvida escribir `piloto={piloto}` al llamar a `TarjetaMision`?", "tip");
    });
});

// ---------- Paso 2: createContext ----------
Motor.al("s-crear", function (slide, api) {
    pistasPorFicha($("huecos-cr"), {
        "useContext": "`useContext` sirve para leer un contexto. Para crearlo se usa `createContext`.",
        "useState": "`useState` guarda estado dentro de un componente. El contexto se crea con `createContext`.",
        "{}": "En esta lección el valor por defecto es `null`: así, si falta el Provider, el fallo se nota de inmediato."
    });
});

// ---------- Paso 3: PilotoProvider ----------
Motor.al("s-provider", function (slide, api) {
    var w = $("huecos-pr");
    pistasPorFicha(w, {
        "Provider": "`Provider` no existe suelto: es una propiedad del contexto, `PilotoContext.Provider`.",
        "{ piloto }": "Falta `ascender`: los hijos que quieran ascender al piloto no tendrían la función. El `value` lleva el estado y la función."
    });
    alResolver(w, function () {
        $("pr-nota").classList.add("oculto");
        $("quiz-pr").classList.remove("oculto");
        api.hablar("Bien. Se va a usar como `<PilotoProvider><App /></PilotoProvider>`. Responde qué es `children` ahí.", "recuerda");
    });
});

// ---------- Paso 4: useContext ----------
Motor.al("s-consumir", function (slide, api) {
    var w = $("huecos-us");
    pistasPorFicha(w, {
        "useState": "`useState` crea estado propio. Para leer el valor que reparte un Provider se usa `useContext`.",
        "ascender()": "Con paréntesis, `ascender()` se ejecuta al pintar el botón y no al hacer clic. A `onClick` se le pasa la función sin llamarla."
    });
    alResolver(w, function () {
        $("us-nota").classList.add("oculto");
        $("quiz-us").classList.remove("oculto");
        crearTablero($("us-cuerpo"));
        api.hablar("Bien. Pulsa `Ascender` en la pantalla y mira los contadores de cada componente. Después elige por qué cambiaron.", "tip");
    });
});

// ---------- Paso 5: sin Provider ----------
Motor.al("s-sin", function (slide, api) {
    var q1 = $("quiz-si1");
    var q2 = $("quiz-si2");
    var consola = $("si-consola");
    pintarCodigo(api, $("si-codigo"), [
        "// main.jsx: sin PilotoProvider",
        "<BrowserRouter>",
        "    <App />",
        "</BrowserRouter>",
        "",
        "// Cabecera.jsx",
        "function Cabecera() {",
        "    const { piloto } = useContext(PilotoContext);",
        "    return <h2>Piloto: {piloto.nombre}</h2>;",
        "}"
    ]);
    $("si-abrir").addEventListener("click", function () {
        api.sonar("clic");
        $("si-estado").textContent = "en blanco";
        consola.innerHTML = "";
        consola.classList.add("error");
        logEn(consola, ERR_SIN_PROVIDER);
        logEn(consola, AVISO_REACT, "aviso");
    });
    alResolver(q1, function () {
        q1.classList.add("oculto");
        q2.classList.remove("oculto");
        api.hablar("Bien. El valor por defecto solo cambia dónde aparece el error. Ahora elige el arreglo.", "oops");
    });
});

// ---------- Paso 6: contexto o props ----------
Motor.al("s-cuando", function (slide, api) {
    var clas = $("clas-cu");
    var quiz = $("quiz-cu");
    alResolver(clas, function () {
        clas.classList.add("oculto");
        quiz.classList.remove("oculto");
        api.hablar("Bien. Una más: un `Boton` que se usa en cinco lugares con textos distintos.", "tip");
    });
});

// ---------- Paso 7: el Provider en main.jsx ----------
Motor.al("s-main", function (slide, api) {
    pintarCodigo(api, $("mn-codigo"), [
        "// Caso A: main.jsx",
        "<BrowserRouter>",
        "    <PilotoProvider>",
        "        <App />",
        "    </PilotoProvider>",
        "</BrowserRouter>",
        "",
        "// Caso B: PaginaMision.jsx",
        "function PaginaMision() {",
        "    return (",
        "        <PilotoProvider>",
        "            <Cabecera />",
        "        </PilotoProvider>",
        "    );",
        "}"
    ]);
});

// ---------- Paso 8: depurar ----------
Motor.al("s-depurar", function (slide, api) {
    var q1 = $("quiz-de1");
    var q2 = $("quiz-de2");
    var pre = $("de-codigo");
    var consola = $("de-consola");

    pintarCodigo(api, pre, [
        "// PilotoContext.jsx",
        "export function PilotoProvider({ children }) {",
        "    const [piloto, setPiloto] = useState({ nombre: \"Lía\", rango: \"Cadete\" });",
        "    return (",
        "        <PilotoContext.Provider value={piloto}>",
        "            {children}",
        "        </PilotoContext.Provider>",
        "    );",
        "}",
        "// Cabecera.jsx",
        "function Cabecera() {",
        "    const { piloto } = useContext(PilotoContext);",
        "    return <h2>Piloto: {piloto.nombre}</h2>;",
        "}"
    ]);
    consola.classList.add("error");
    logEn(consola, ERR_UNDEFINED);

    alResolver(q1, function () {
        pintarCodigo(api, pre, [
            "// App.jsx",
            "function App() {",
            "    return (",
            "        <>",
            "            <Cabecera />",
            "            <PilotoProvider>",
            "                <Tablero />",
            "            </PilotoProvider>",
            "        </>",
            "    );",
            "}",
            "// Cabecera.jsx",
            "function Cabecera() {",
            "    const { piloto } = useContext(PilotoContext);",
            "    return <h2>Piloto: {piloto.nombre}</h2>;",
            "}"
        ]);
        consola.innerHTML = "";
        logEn(consola, ERR_SIN_PROVIDER);
        logEn(consola, AVISO_REACT, "aviso");
        q1.classList.add("oculto");
        q2.classList.remove("oculto");
        api.hablar("Bien visto: el value tenía otra forma. Segundo caso: el value ya es correcto y la pantalla sigue en blanco. Lee el código y la consola.", "oops");
    });
});

Motor.iniciar({ id: "m2-s05", temporizador: { sugerido: "20–25", alertaDesde: 20 } });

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
