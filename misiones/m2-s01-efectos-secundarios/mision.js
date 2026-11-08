// ============================================================
//  Misión M2 · Semana 1 — Efectos secundarios
//  El Mercado Orbital de Nova: título de la pestaña, aviso que se
//  borra solo y tecla Escape, todo con useEffect.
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

// Escribe una línea en una consola falsa
function logEn(consola, texto, clase) {
    var d = crear("div", "log nuevo" + (clase ? " " + clase : ""), texto);
    consola.appendChild(d);
    consola.scrollTop = consola.scrollHeight;
    setTimeout(function () { d.classList.remove("nuevo"); }, 500);
}

// Pinta código línea por línea. marcas = { índice: "clase" }
function pintarCodigo(api, pre, lineas, marcas) {
    marcas = marcas || {};
    pre.innerHTML = lineas.map(function (l, i) {
        return '<span class="' + (marcas[i] || "") + '">' + api.resaltar(l) + "</span>";
    }).join("\n");
}

function titulo(n) { return "(" + n + ") Mercado Orbital"; }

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

// ---------- Paso 1: render y efecto ----------
Motor.al("s-efecto", function (slide, api) {
    var clasif = slide.querySelector(".w-clasificar");
    alResolver(clasif, function () {
        $("ef-nota").classList.add("oculto");
        $("quiz-ef").classList.remove("oculto");
        api.hablar("Bien. Ahora responde la pregunta de la derecha.", "tip");
    });
});

// ---------- Paso 2: useEffect y el título ----------
Motor.al("s-titulo", function (slide, api) {
    var huecos = slide.querySelector(".w-huecos");
    var reto = $("reto-ti");
    var btn = $("ti-btn");
    var n = 0;
    var tab = $("ti-titulo");

    alResolver(huecos, function () {
        reto.classList.remove("oculto");
        $("ti-nota").classList.add("oculto");
        api.hablar("Ya está. Pulsa «Agregar al carrito» tres veces y mira cómo cambia la pestaña.", "tip");
    });

    btn.addEventListener("click", function () {
        n++;
        // El efecto corre después de pintar y cambia el título de la pestaña
        tab.textContent = titulo(n);
        api.sonar("clic");
        if (n >= 3 && !reto.classList.contains("hecha")) {
            api.sonar("ok");
            api.hecha(reto);
        }
    });
});

// ---------- Paso 3: dependencias ----------
Motor.al("s-deps", function (slide, api) {
    var reto = $("reto-de");
    var cons = $("de-consola");
    var tab = $("de-titulo");
    var pre = $("de-codigo");
    var btnAbrir = $("de-abrir");
    var modo = null, total = 0, abierto = false, corridas = 0, toques = 0, hecho = false;

    function codigo() {
        var cierre = modo === "ninguno" ? "});" : modo === "vacio" ? "}, []);" : modo === "total" ? "}, [totalUnidades]);" : "}, ???);";
        pintarCodigo(api, pre, [
            "useEffect(() => {",
            "    document.title = `(${totalUnidades}) Mercado Orbital`;",
            cierre
        ]);
    }
    function correr() {
        corridas++;
        tab.textContent = titulo(total);
        logEn(cons, "Efecto corrió · título = " + titulo(total));
    }
    function elegir(m) {
        modo = m; total = 0; abierto = false; corridas = 0; toques = 0;
        btnAbrir.textContent = "Abrir carrito";
        cons.innerHTML = "";
        tab.textContent = "Mercado Orbital";
        Array.prototype.forEach.call(document.querySelectorAll("#de-modos .btn"), function (b) {
            b.setAttribute("aria-pressed", b.dataset.modo === m ? "true" : "false");
            b.classList.toggle("btn-sec", b.dataset.modo !== m);
        });
        codigo();
        correr(); // al montar siempre corre
        api.sonar("clic");
    }
    function sinModo() {
        api.retro(reto, "Primero elige una de las tres opciones: Sin arreglo, [ ] o [totalUnidades].", "tip");
    }

    Array.prototype.forEach.call(document.querySelectorAll("#de-modos .btn"), function (b) {
        b.addEventListener("click", function () { elegir(b.dataset.modo); });
    });
    $("de-agregar").addEventListener("click", function () {
        if (!modo) return sinModo();
        total++;
        // El componente se repinta; el arreglo decide si el efecto corre
        if (modo === "ninguno" || modo === "total") correr();
        api.sonar("clic");
    });
    btnAbrir.addEventListener("click", function () {
        if (!modo) return sinModo();
        abierto = !abierto;
        toques++;
        btnAbrir.textContent = abierto ? "Cerrar carrito" : "Abrir carrito";
        if (modo === "ninguno") correr();
        api.sonar("clic");
        if (hecho || toques < 3) return;
        if (modo === "total" && corridas === 1) {
            hecho = true;
            api.sonar("ok");
            api.hecha(reto);
            $("quiz-de").classList.remove("oculto");
        } else if (modo === "total") {
            api.retro(reto, "Agregaste productos y el efecto corrió. Pulsa [totalUnidades] otra vez para reiniciar y abre el carrito tres veces sin agregar.", "tip");
        } else {
            api.retro(reto, "Con esta opción el efecto no queda quieto al abrir el carrito. Elige [totalUnidades] y repite.", "tip");
        }
    });
    codigo();
});

// ---------- Paso 4: limpieza con setTimeout ----------
Motor.al("s-aviso", function (slide, api) {
    var huecos = slide.querySelector(".w-huecos");
    var reto = $("reto-av");
    var cons = $("av-consola");
    var caja = $("av-aviso");
    var aviso = "", timer = null, adds = 0, hecho = false;

    // Simula lo que hace React: antes de repetir el efecto corre la limpieza anterior
    function efecto() {
        if (timer !== null) {
            clearTimeout(timer);
            timer = null;
            logEn(cons, "Limpieza · clearTimeout del timer anterior", "limpia");
        }
        if (aviso === "") return;
        logEn(cons, "Efecto · nuevo timer de 2,5 s");
        timer = setTimeout(function () {
            timer = null;
            aviso = "";
            caja.classList.remove("visible");
            logEn(cons, "Timer cumplido · setAviso(\"\")");
            if (!hecho && adds >= 2) {
                hecho = true;
                api.sonar("ok");
                api.hecha(reto);
            }
        }, 2500);
    }

    alResolver(huecos, function () {
        reto.classList.remove("oculto");
        $("av-nota").classList.add("oculto");
        api.hablar("Ya está. Pulsa «Agregar Motor de iones» dos veces seguidas y espera 2,5 segundos.", "tip");
    });

    $("av-btn").addEventListener("click", function () {
        adds++;
        aviso = "Agregaste Motor de iones al carrito";
        caja.textContent = aviso;
        caja.classList.add("visible");
        api.sonar("clic");
        efecto();
    });
});

// ---------- Paso 5: teclado ----------
Motor.al("s-teclado", function (slide, api) {
    var huecos = slide.querySelector(".w-huecos");
    var reto = $("reto-te");
    var panel = $("te-panel");
    var btn = $("te-abrir");

    alResolver(huecos, function () {
        reto.classList.remove("oculto");
        api.hablar("Ya está. Abre el carrito y ciérralo con la tecla Escape.", "tip");
    });

    btn.addEventListener("click", function () {
        panel.classList.remove("oculto");
        api.sonar("clic");
    });
    // Este oyente hace lo mismo que el efecto de la slide: cerrar con Escape
    document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape" || panel.classList.contains("oculto")) return;
        if (!slide.classList.contains("activa")) return;
        panel.classList.add("oculto");
        api.sonar("soltar");
        if (!reto.classList.contains("hecha")) {
            api.sonar("ok");
            api.hecha(reto);
            $("quiz-te").classList.remove("oculto");
        }
    });
});

// ---------- Paso 6: StrictMode ----------
Motor.al("s-strict", function (slide, api) {
    var reto = $("reto-st");
    var dev = $("st-dev-consola");
    var prod = $("st-prod-consola");
    var hechoDev = false, hechoProd = false;

    pintarCodigo(api, $("st-codigo"), [
        "useEffect(() => {",
        "    console.log(\"Cronómetro encendido\");",
        "    const id = setInterval(tic, 1000);",
        "    return () => {",
        "        console.log(\"Cronómetro apagado\");",
        "        clearInterval(id);",
        "    };",
        "}, []);"
    ]);

    function revisar() {
        if (hechoDev && hechoProd && !reto.classList.contains("hecha")) {
            api.sonar("ok");
            api.hecha(reto);
            $("quiz-st").classList.remove("oculto");
        }
    }
    $("st-dev").addEventListener("click", function () {
        if (hechoDev) return;
        hechoDev = true;
        dev.innerHTML = "";
        logEn(dev, "[desarrollo] Cronómetro encendido");
        setTimeout(function () { logEn(dev, "[desarrollo] Cronómetro apagado", "limpia"); }, 450);
        setTimeout(function () { logEn(dev, "[desarrollo] Cronómetro encendido"); revisar(); }, 900);
        api.sonar("clic");
    });
    $("st-prod").addEventListener("click", function () {
        if (hechoProd) return;
        hechoProd = true;
        prod.innerHTML = "";
        logEn(prod, "[producción] Cronómetro encendido");
        api.sonar("clic");
        revisar();
    });
});

// ---------- Completo ----------
Motor.al("s-completo", function (slide, api) {
    pintarCodigo(api, $("completo-codigo"), [
        "function App() {",
        "    const [carrito, setCarrito] = useState([]);",
        "    const [aviso, setAviso] = useState(\"\");",
        "    const [carritoAbierto, setCarritoAbierto] = useState(false);",
        "    const totalUnidades = carrito.length;",
        "    useEffect(() => {",
        "        document.title = `(${totalUnidades}) Mercado Orbital`;",
        "    }, [totalUnidades]);",
        "    useEffect(() => {",
        "        if (aviso === \"\") return;",
        "        const id = setTimeout(() => setAviso(\"\"), 2500);",
        "        return () => clearTimeout(id);",
        "    }, [aviso]);",
        "    useEffect(() => {",
        "        function manejarTecla(e) {",
        "            if (e.key === \"Escape\") setCarritoAbierto(false);",
        "        }",
        "        window.addEventListener(\"keydown\", manejarTecla);",
        "        return () => window.removeEventListener(\"keydown\", manejarTecla);",
        "    }, []);",
        "}"
    ]);

    var carrito = [], timer = null;
    var tab = $("co-titulo"), caja = $("co-aviso"), panel = $("co-panel"), lista = $("co-lista");

    function agregar(nombre) {
        carrito.push(nombre);
        tab.textContent = titulo(carrito.length);
        lista.textContent = carrito.join(", ");
        caja.textContent = "Agregaste " + nombre + " al carrito";
        caja.classList.add("visible");
        clearTimeout(timer);
        timer = setTimeout(function () { caja.classList.remove("visible"); }, 2500);
        api.sonar("clic");
    }
    $("co-a1").addEventListener("click", function () { agregar("Motor de iones"); });
    $("co-a2").addEventListener("click", function () { agregar("Escudo deflector"); });
    $("co-abrir").addEventListener("click", function () {
        lista.textContent = carrito.length ? carrito.join(", ") : "Vacío";
        panel.classList.remove("oculto");
        api.sonar("clic");
    });
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !panel.classList.contains("oculto")) {
            panel.classList.add("oculto");
            api.sonar("soltar");
        }
    });
});

Motor.iniciar({ id: "m2-s01", temporizador: { sugerido: "20–25", alertaDesde: 20 } });
