// ============================================================
//  Misión M2 · Semana 2 — Datos de afuera
//  El Mercado Orbital pide el catálogo al servidor de la estación:
//  fetch dentro de useEffect y los cuatro estados de la UI
//  (cargando, error, vacío, éxito).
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

// Escribe una línea en una consola falsa (o en la pestaña Network falsa)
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

// Lo que responde el servidor de la estación en /api/productos.json
var CATALOGO = ["Motor de iones", "Escudo deflector", "Batería de plasma", "Casco de piloto", "Kit de reparación", "Radar de largo alcance", "Propulsor turbo", "Cristal Bit"];
var RETRASO = 900;   // ms: el retraso del servidor de la estación en el kit

// ---------- Lo que pintan los componentes del kit (Cargando, ErrorCatalogo, CatalogoVacio, lista) ----------
function pintarCargando(cont) {
    cont.innerHTML = "";
    var caja = crear("div", "estado-cat cargando");
    caja.setAttribute("role", "status");
    caja.appendChild(crear("span", "anillo"));
    caja.appendChild(crear("p", "estado-titulo", "Pedido en camino"));
    caja.appendChild(crear("p", "estado-detalle", "Pidiendo el catálogo al almacén central de la estación..."));
    cont.appendChild(caja);
}
function pintarError(cont, mensaje, alReintentar) {
    cont.innerHTML = "";
    var caja = crear("div", "estado-cat error-cat");
    caja.setAttribute("role", "alert");
    caja.appendChild(crear("p", "estado-titulo", "El almacén no respondió"));
    caja.appendChild(crear("p", "estado-detalle", mensaje));
    var b = crear("button", "boton-tarjeta", "Reintentar");
    b.id = "re-reintentar";
    b.setAttribute("data-guia", "pulsa Reintentar");
    b.addEventListener("click", alReintentar);
    caja.appendChild(b);
    cont.appendChild(caja);
}
function pintarVacio(cont) {
    cont.innerHTML = "";
    var caja = crear("div", "estado-cat vacio-cat");
    caja.appendChild(crear("p", "estado-titulo", "Sin stock"));
    caja.appendChild(crear("p", "estado-detalle", "El almacén central no mandó repuestos hoy. Nova ya pidió más."));
    cont.appendChild(caja);
}
function pintarLista(cont, nombres) {
    cont.innerHTML = "";
    var lista = crear("div", "lista-cat");
    nombres.forEach(function (n) { lista.appendChild(crear("span", "chip-cat", n)); });
    cont.appendChild(lista);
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

// ---------- Paso 3: el efecto ----------
Motor.al("s-efecto", function (slide, api) {
    var quiz = $("quiz-ef");
    var reto = $("reto-ef");
    var pantalla = $("ef-pantalla");
    var red = $("ef-network");
    var btn = $("ef-btn");
    var hecho = false;

    // El código muestra la respuesta del quiz: aparece cuando el quiz ya está resuelto
    var codigoEf = $("ef-codigo");
    codigoEf.hidden = true;
    pintarCodigo(api, codigoEf, [
        "function App() {",
        "    const [productos, setProductos] = useState([]);",
        "    async function cargarCatalogo() {",
        "        const response = await fetch(URL_CATALOGO);",
        "        const datos = await response.json();",
        "        setProductos(datos);",
        "    }",
        "    useEffect(() => {",
        "        cargarCatalogo();",
        "    }, []);",
        "    return <p>{productos.length} repuestos en el catálogo</p>;",
        "}"
    ]);

    alResolver(quiz, function () {
        codigoEf.hidden = false;
        reto.classList.remove("oculto");
        api.hablar("Ya está. Ahora pulsa «Cargar página» y mira qué pinta React antes y después de la respuesta.", "tip");
    });

    btn.addEventListener("click", function () {
        if (hecho) return;
        hecho = true;
        btn.disabled = true;
        api.sonar("clic");
        red.innerHTML = "";
        // 1. Primer render: productos es []
        pantalla.innerHTML = "";
        pantalla.appendChild(crear("p", "texto-app", "0 repuestos en el catálogo"));
        // 2. El efecto corre después de pintar y manda el pedido. En desarrollo StrictMode monta dos veces: dos pedidos.
        var l1 = logEn(red, "GET /api/productos.json · pendiente...");
        var l2 = logEn(red, "GET /api/productos.json · pendiente...  (StrictMode: segundo montaje en desarrollo)");
        // 3. Casi un segundo después llega la respuesta y setProductos repinta
        setTimeout(function () {
            l1.textContent = "GET /api/productos.json · 200 OK · " + RETRASO + " ms";
            l2.textContent = "GET /api/productos.json · 200 OK · " + RETRASO + " ms  (StrictMode: segundo montaje en desarrollo)";
            l1.classList.add("ok"); l2.classList.add("ok");
            pantalla.innerHTML = "";
            var p = crear("p", "texto-app cambio", CATALOGO.length + " repuestos en el catálogo");
            pantalla.appendChild(p);
            api.sonar("ok");
            api.hecha(reto);
        }, RETRASO);
    });
});

// ---------- Paso 4: pedidos sin fin ----------
Motor.al("s-loop", function (slide, api) {
    var reto = $("reto-lo");
    var red = $("lo-network");
    var cont = $("lo-contador").querySelectorAll("b");
    var btnCargar = $("lo-cargar");
    var btnDetener = $("lo-detener");
    var renders = 0, pedidos = 0, timer = null, corriendo = false;

    pintarCodigo(api, $("lo-codigo"), [
        "function App() {",
        "    const [productos, setProductos] = useState([]);",
        "    async function cargarCatalogo() {",
        "        const response = await fetch(URL_CATALOGO);",
        "        const datos = await response.json();",
        "        setProductos(datos);   // arreglo nuevo: React repinta",
        "    }",
        "    cargarCatalogo();   // suelto en el cuerpo, sin useEffect",
        "    return <p>{productos.length} repuestos en el catálogo</p>;",
        "}"
    ], { 7: "linea-error" });

    function pintarContador() {
        cont[0].textContent = renders;
        cont[1].textContent = pedidos;
    }
    // Simula lo que hace React: render -> cuerpo de App -> cargarCatalogo() -> pedido -> respuesta -> setProductos -> render...
    function render() {
        renders++;
        pedidos++;
        pintarContador();
        logEn(red, "render " + renders + " · cuerpo de App · GET /api/productos.json (pedido " + pedidos + ")");
        timer = setTimeout(function () {
            if (!corriendo) return;
            logEn(red, "respuesta " + pedidos + " · setProductos(datos) · arreglo nuevo → otro render", "ok");
            timer = setTimeout(function () { if (corriendo) render(); }, 180);
        }, 420);
    }

    btnCargar.addEventListener("click", function () {
        if (corriendo) return;
        corriendo = true;
        renders = 0; pedidos = 0;
        red.innerHTML = "";
        btnCargar.disabled = true;
        btnDetener.disabled = false;
        btnDetener.setAttribute("data-guia", "cuando lleve 5 pedidos, detén");
        api.sonar("clic");
        render();
    });
    btnDetener.addEventListener("click", function () {
        if (!corriendo) return;
        api.sonar("clic");
        if (pedidos < 5) {
            api.retro(reto, "Deja que pasen al menos 5 pedidos antes de detener: mira cómo cada respuesta dispara otro render.", "tip");
            return;
        }
        corriendo = false;
        clearTimeout(timer);
        btnDetener.disabled = true;
        logEn(red, "Detenido a mano. Sin el useEffect esto no para solo.", "limpia");
        if (!reto.classList.contains("hecha")) {
            api.sonar("ok");
            api.hecha(reto);
            $("quiz-lo").classList.remove("oculto");
        }
    });
});

// ---------- Paso 5: cargando ----------
Motor.al("s-cargando", function (slide, api) {
    var quiz = $("quiz-ca");
    var reto = $("reto-ca");
    var pantalla = $("ca-pantalla");
    var estado = $("ca-estado").querySelectorAll("b");
    var btn = $("ca-btn");
    var ocupado = false;

    // El código trae useState(true), la respuesta del quiz: aparece al resolverlo
    var codigoCa = $("ca-codigo");
    codigoCa.hidden = true;
    pintarCodigo(api, codigoCa, [
        "const [cargando, setCargando] = useState(true);",
        "async function cargarCatalogo() {",
        "    setCargando(true);",
        "    const response = await fetch(URL_CATALOGO);",
        "    const datos = await response.json();",
        "    setProductos(datos);",
        "    setCargando(false);",
        "}",
        "function Catalogo({ productos, cargando, onAgregar }) {",
        "    if (cargando) return <Cargando />;",
        "    return <main className=\"catalogo\">{productos.map(...)}</main>;",
        "}"
    ]);

    alResolver(quiz, function () {
        codigoCa.hidden = false;
        reto.classList.remove("oculto");
        api.hablar("Ya está. Pulsa «Recargar» y mira la pantalla: primero «Pedido en camino», luego la lista.", "tip");
    });

    btn.addEventListener("click", function () {
        if (ocupado) return;
        ocupado = true;
        api.sonar("clic");
        // Primer render: cargando ya es true
        estado[0].textContent = "true"; estado[0].className = "true";
        estado[1].textContent = "0";
        pintarCargando(pantalla);
        setTimeout(function () {
            // Llegó la respuesta: setProductos(datos) y setCargando(false)
            pintarLista(pantalla, CATALOGO);
            estado[0].textContent = "false"; estado[0].className = "";
            estado[1].textContent = CATALOGO.length;
            ocupado = false;
            if (!reto.classList.contains("hecha")) {
                api.sonar("ok");
                api.hecha(reto);
            }
        }, RETRASO);
    });
});

// ---------- Paso 6: response.ok ----------
Motor.al("s-ok", function (slide, api) {
    var quiz = $("quiz-ok");
    alResolver(quiz, function () {
        $("ok-nota").classList.add("oculto");
        $("huecos-ok").classList.remove("oculto");
        api.hablar("Bien. Ahora completa el `if` que revisa la respuesta a mano.", "tip");
    });
});

// ---------- Paso 7: try / catch / finally ----------
Motor.al("s-try", function (slide, api) {
    var clasif = slide.querySelector(".w-clasificar");
    var pre = $("try-codigo");
    var esqueleto = [
        "async function cargarCatalogo() {",
        "    setCargando(true);",
        "    setError(\"\");",
        "    try {",
        "        // ...",
        "    } catch (e) {",
        "        // ...",
        "    } finally {",
        "        // ...",
        "    }",
        "}"
    ];
    pintarCodigo(api, pre, esqueleto);
    alResolver(clasif, function () {
        pintarCodigo(api, pre, [
            "async function cargarCatalogo() {",
            "    setCargando(true);",
            "    setError(\"\");",
            "    try {",
            "        const response = await fetch(URL_CATALOGO);",
            "        if (!response.ok) throw new Error(`El servidor respondió ${response.status}`);",
            "        const datos = await response.json();",
            "        setProductos(datos);",
            "    } catch (e) {",
            "        setError(e.message);",
            "    } finally {",
            "        setCargando(false);",
            "    }",
            "}"
        ], { 4: "ejecutada", 5: "ejecutada", 6: "ejecutada", 7: "ejecutada", 9: "ejecutada", 11: "ejecutada" });
    });
});

// ---------- Paso 8: vacío ----------
Motor.al("s-vacio", function (slide, api) {
    pintarVacio($("va-pantalla"));
});

// ---------- Paso 10: reintentar ----------
Motor.al("s-reintentar", function (slide, api) {
    var reto = $("reto-re");
    var pantalla = $("re-pantalla");
    var estado = $("re-estado").querySelectorAll("b");
    var chip = $("re-servidor");
    var btnCargar = $("re-cargar");
    var btnReparar = $("re-reparar");
    var caido = true, ocupado = false, huboError = false;

    pintarCodigo(api, $("re-codigo"), [
        "// App.jsx",
        "async function cargarCatalogo() {",
        "    setCargando(true);",
        "    setError(\"\");",
        "    try {",
        "        const response = await fetch(URL_CATALOGO);",
        "        if (!response.ok) throw new Error(`El servidor respondió ${response.status}`);",
        "        const datos = await response.json();",
        "        setProductos(datos);",
        "    } catch (e) {",
        "        setError(e.message);",
        "    } finally {",
        "        setCargando(false);",
        "    }",
        "}",
        "<Catalogo productos={productos} cargando={cargando} error={error}",
        "    onReintentar={cargarCatalogo}",
        "    onAgregar={agregarAlCarrito} />",
        "// ErrorCatalogo.jsx (viene en el kit)",
        "<button onClick={onReintentar}>Reintentar</button>"
    ], { 16: "ejecutada", 19: "ejecutada" });

    function pintarEstado(cargando, error) {
        estado[0].textContent = cargando ? "true" : "false";
        estado[0].className = cargando ? "true" : "";
        estado[1].textContent = error ? "\"" + error + "\"" : "\"\"";
    }

    // Igual que cargarCatalogo: cargando a true, error a "", pedido, y según la respuesta error o datos
    function cargarCatalogo() {
        if (ocupado) return;
        ocupado = true;
        pintarEstado(true, "");
        pintarCargando(pantalla);
        api.sonar("clic");
        setTimeout(function () {
            ocupado = false;
            if (caido) {
                pintarError(pantalla, "El servidor respondió 404", cargarCatalogo);
                pintarEstado(false, "El servidor respondió 404");
                if (huboError) api.retro(reto, "El almacén sigue caído: el reintento volvió a dar 404. Pulsa «Reparar almacén» y reintenta otra vez.", "tip");
                huboError = true;
            } else {
                pintarLista(pantalla, CATALOGO);
                pintarEstado(false, "");
                if (reto.classList.contains("hecha")) return;
                if (huboError) {
                    api.sonar("ok");
                    api.hecha(reto);
                } else {
                    api.retro(reto, "Cargó a la primera, pero el reto es ver el error y reintentar. Pulsa «Tumbar almacén», luego «Cargar página», y sigue los pasos.", "tip");
                }
            }
        }, RETRASO);
    }

    btnCargar.addEventListener("click", cargarCatalogo);
    btnReparar.addEventListener("click", function () {
        caido = !caido;
        chip.textContent = caido ? "Almacén central: caído" : "Almacén central: en línea";
        chip.classList.toggle("caido", caido);
        btnReparar.textContent = caido ? "Reparar almacén" : "Tumbar almacén";
        api.sonar(caido ? "error" : "soltar");
    });
});

Motor.iniciar({ id: "m2-s02", temporizador: { sugerido: "20–25", alertaDesde: 20 } });
