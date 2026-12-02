
(() => {

    const modulo = document.getElementById(
        "modulo-piramides"
    );

    const visor = document.getElementById(
        "visor-piramides"
    );

    const nombres = {

        3: "Triangular",
        4: "Cuadrangular",
        5: "Pentagonal",
        6: "Hexagonal",
        7: "Heptagonal",
        8: "Octogonal",
        9: "Eneagonal",
        10: "Decagonal"

    };

    // ESTADO DEL EXPLORADOR

    let lados = 4;
    let arista = 6;
    let altura = 8;

    let rotX = .4;
    let rotY = .6;
    let zoom = 1;

    let mostrarCaras = true;
    let mostrarVertices = true;
    let mostrarOcultas = true;
    let mostrarMedidas = true;

    let canvas;
    let ctx;
    let observador;
    let animacionPiramide = 0;

    // OPERACIONES MATEMÁTICAS

    const sumar = (a, b) =>
        a.map((v, i) => v + b[i]);

    const restar = (a, b) =>
        a.map((v, i) => v - b[i]);

    const producto = (a, b) =>
        a.reduce((s, v, i) => s + v * b[i], 0);

    function cruz(a, b) {

        return [

            a[1] * b[2] - a[2] * b[1],

            a[2] * b[0] - a[0] * b[2],

            a[0] * b[1] - a[1] * b[0]

        ];

    }

    function centro(puntos) {

        return [0, 1, 2].map(i =>

            puntos.reduce(
                (s, p) => s + p[i], 0
            ) / puntos.length

        );

    }

    function fraccion(a, b) {

        return `
            <span class="fraccion-piramide">
                <span>${a}</span>
                <span>${b}</span>
            </span>
        `;

    }

    function radical(n) {

        if (n === 0) return "0";

        let exterior = 1;
        let interior = n;

        for (
            let i = Math.floor(Math.sqrt(n));
            i >= 2;
            i--
        ) {

            if (n % (i * i) === 0) {

                exterior = i;
                interior = n / (i * i);
                break;

            }

        }

        if (interior === 1)
            return `${exterior}`;

        return `
            ${exterior === 1 ? "" : exterior}
            <span class="radical-piramide">
                <span>√</span>
                <span>${interior}</span>
            </span>
        `;

    }

    function mcd(a, b) {

        return b === 0
            ? Math.abs(a)
            : mcd(b, a % b);

    }

    function simplificarFraccion(a, b) {

        const d = mcd(a, b);

        a /= d;
        b /= d;

        return b === 1
            ? `${a}`
            : fraccion(a, b);

    }

    // CONSTRUCCIÓN DE LA PIRÁMIDE

    function generarPiramide() {

        const radio = arista /
            (2 * Math.sin(Math.PI / lados));

        const base = Array.from(
            { length: lados }, (_, i) => {

                const angulo =
                    i * 2 * Math.PI / lados +
                    Math.PI / lados;

                return [

                    radio * Math.cos(angulo),

                    -altura / 2,

                    radio * Math.sin(angulo)

                ];

            }
        );

        const cuspide = [0, altura / 2, 0];

        const puntos = [...base, cuspide];

        const caras = [

            {
                indices: Array.from(
                    { length: lados }, (_, i) => i
                ),

                tipo: "base"

            },

            ...Array.from(
                { length: lados }, (_, i) => ({

                    indices: [
                        i,
                        (i + 1) % lados,
                        lados
                    ],

                    tipo: "lateral"

                })
            )

        ];

        return { puntos, caras };

    }

    function rotar(p) {

        let [x, y, z] = p;

        [x, z] = [

            x * Math.cos(rotY) +
            z * Math.sin(rotY),

            -x * Math.sin(rotY) +
            z * Math.cos(rotY)

        ];

        [y, z] = [

            y * Math.cos(rotX) -
            z * Math.sin(rotX),

            y * Math.sin(rotX) +
            z * Math.cos(rotX)

        ];

        return [x, y, z];

    }

    // INTERFAZ DEL EXPLORADOR

    function abrirExploradorPiramides() {

        visor.innerHTML = `

            <div class="piramides-layout">

                <div class="panel-piramide-3d">

                    <canvas id="canvas-piramide"
                            class="canvas-piramide">
                    </canvas>

                    <div class="ayuda-piramide">

                        Arrastra para girar ·
                        Rueda o dos dedos para acercar ·
                        Doble clic para restablecer

                    </div>

                    <div class="leyenda-medidas-piramide">

                        <span style="color:#dc2626">
                            ● Altura
                        </span>

                        <span style="color:#2563eb">
                            ● Apotema basal
                        </span>

                        <span style="color:#15803d">
                            ● Apotema lateral
                        </span>

                        <span style="color:#7c3aed">
                            ● Arista basal
                        </span>

                        <span style="color:#ea580c">
                            ● Arista lateral
                        </span>

                    </div>

                </div>

                <div class="panel-piramide-info">

                    <h2>Explorador de pirámides</h2>

                    <div class="control-piramide">

                        <label>Polígono de la base</label>

                        <select id="lados-piramide">

                            ${Object.entries(nombres)
                                .map(([n, nombre]) => `

                                    <option value="${n}">
                                        Pirámide ${nombre.toLowerCase()}
                                    </option>

                                `).join("")}

                        </select>

                    </div>

                    <div class="control-piramide">

                        <label>

                            Arista de la base

                            <strong id="valor-arista-pir">
                            </strong>

                        </label>

                        <input type="range"
                               id="arista-piramide"
                               min="1" max="12"
                               step="1">

                    </div>

                    <div class="control-piramide">

                        <label>

                            Altura

                            <strong id="valor-altura-pir">
                            </strong>

                        </label>

                        <input type="range"
                               id="altura-piramide"
                               min="1" max="15"
                               step="1">

                    </div>

                    <div class="opciones-piramide">

                        <label>
                            <input type="checkbox"
                                   id="caras-piramide">
                            Caras
                        </label>

                        <label>
                            <input type="checkbox"
                                   id="vertices-piramide">
                            Vértices
                        </label>

                        <label>
                            <input type="checkbox"
                                   id="ocultas-piramide">
                            Aristas ocultas
                        </label>

                        <label>
                            <input type="checkbox"
                                   id="medidas-piramide">
                            Medidas
                        </label>

                    </div>

                    <div id="datos-piramide"></div>

                    <div id="resultados-piramide"></div>

                </div>

            </div>

        `;

        canvas = document.getElementById(
            "canvas-piramide"
        );

        ctx = canvas.getContext("2d");

        document.getElementById(
            "lados-piramide"
        ).value = lados;

        document.getElementById(
            "arista-piramide"
        ).value = arista;

        document.getElementById(
            "altura-piramide"
        ).value = altura;

        document.getElementById(
            "caras-piramide"
        ).checked = mostrarCaras;

        document.getElementById(
            "vertices-piramide"
        ).checked = mostrarVertices;

        document.getElementById(
            "ocultas-piramide"
        ).checked = mostrarOcultas;

        document.getElementById(
            "medidas-piramide"
        ).checked = mostrarMedidas;

        activarControlesPiramide();

        actualizarPiramide();

        observador = new ResizeObserver(
            dibujarPiramide
        );

        observador.observe(canvas);

    }

    // MOTOR TRIDIMENSIONAL

    function dibujarPiramide() {

        if (!canvas || !canvas.clientWidth)
            return;

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;

        const dpr = Math.min(
            window.devicePixelRatio || 1, 2
        );

        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        ctx.clearRect(0, 0, w, h);

        const modelo = generarPiramide();

        const puntos = modelo.puntos.map(rotar);

        const centroModelo = centro(puntos);

        const radio = arista /
            (2 * Math.sin(Math.PI / lados));

        const escala =

            Math.min(w, h) * .34 /

            Math.hypot(radio, altura / 2) *

            zoom;

        function proyectar(p) {

            return [

                w / 2 + p[0] * escala,

                h / 2 - p[1] * escala

            ];

        }

        // VISIBILIDAD DE LAS CARAS

        const caras = modelo.caras.map(
            (cara, i) => {

                const ps = cara.indices.map(
                    indice => puntos[indice]
                );

                const c = centro(ps);

                let normal = cruz(

                    restar(ps[1], ps[0]),

                    restar(ps[2], ps[0])

                );

                if (
                    producto(
                        normal,
                        restar(c, centroModelo)
                    ) < 0
                ) {

                    normal = normal.map(v => -v);

                }

                return {

                    ...cara,

                    puntos: ps,

                    z: c[2],

                    visible: normal[2] >= 0,

                    numero: i

                };

            }
        );

        // DIBUJAR LAS SUPERFICIES

        if (mostrarCaras) {

            [...caras]
                .sort((a, b) => a.z - b.z)
                .forEach(cara => {

                    ctx.beginPath();

                    cara.puntos.forEach((p, i) => {

                        const [x, y] = proyectar(p);

                        if (i === 0)
                            ctx.moveTo(x, y);

                        else
                            ctx.lineTo(x, y);

                    });

                    ctx.closePath();

                    ctx.fillStyle =
                        cara.tipo === "base"

                            ? "#67e8f9"

                            : cara.numero % 2

                                ? "#fbbf24"

                                : "#eab308";

                    ctx.fill();

                });

        }

        // CONSTRUIR LAS ARISTAS

        const aristas = new Map();

        caras.forEach(cara => {

            const indices = cara.indices;

            indices.forEach((a, i) => {

                const b = indices[
                    (i + 1) % indices.length
                ];

                const clave = [a, b]
                    .sort((x, y) => x - y)
                    .join("-");

                if (!aristas.has(clave)) {

                    aristas.set(clave, {

                        a,
                        b,
                        visible: false

                    });

                }

                if (cara.visible) {

                    aristas.get(clave).visible = true;

                }

            });

        });

        function linea(
            p, q, color,
            ancho = 2,
            punteada = false
        ) {

            ctx.save();

            ctx.setLineDash(
                punteada ? [7, 6] : []
            );

            ctx.strokeStyle = color;
            ctx.lineWidth = ancho;

            ctx.beginPath();

            ctx.moveTo(...proyectar(p));
            ctx.lineTo(...proyectar(q));

            ctx.stroke();

            ctx.restore();

        }

        // ARISTAS OCULTAS Y VISIBLES

        [false, true].forEach(visible => {

            if (!visible && !mostrarOcultas)
                return;

            aristas.forEach(arista => {

                if (arista.visible !== visible)
                    return;

                linea(

                    puntos[arista.a],

                    puntos[arista.b],

                    visible
                        ? "#78350f"
                        : "#a1620799",

                    visible ? 2.2 : 1.6,

                    !visible

                );

            });

        });

        // VÉRTICES

        if (mostrarVertices) {

            puntos.forEach((p, i) => {

                const visible = caras.some(
                    cara =>
                        cara.visible &&
                        cara.indices.includes(i)
                );

                if (!visible && !mostrarOcultas)
                    return;

                const [x, y] = proyectar(p);

                ctx.beginPath();

                ctx.arc(x, y, 4, 0, Math.PI * 2);

                ctx.fillStyle = visible
                    ? "#78350f"
                    : "#a1620766";

                ctx.fill();

                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 1.2;
                ctx.stroke();

            });

        }

        // ELEMENTOS GEOMÉTRICOS

        if (mostrarMedidas) {

            const cuspide = puntos[lados];

            const centroBase = rotar([

                0,

                -altura / 2,

                0

            ]);

            // Seleccionar una cara frontal.

            let indice = 0;
            let mayorZ = -Infinity;

            for (let i = 0; i < lados; i++) {

                const j = (i + 1) % lados;

                const z =
                    (puntos[i][2] +
                    puntos[j][2]) / 2;

                if (z > mayorZ) {

                    mayorZ = z;
                    indice = i;

                }

            }

            const p = puntos[indice];

            const q = puntos[
                (indice + 1) % lados
            ];

            const medio = p.map(
                (v, i) => (v + q[i]) / 2
            );

            function medida(
                a, b, texto, color,
                punteada, dx = 0, dy = 0
            ) {

                linea(
                    a, b,
                    color,
                    3,
                    punteada
                );

                const p1 = proyectar(a);
                const p2 = proyectar(b);

                const x =
                    (p1[0] + p2[0]) / 2 + dx;

                const y =
                    (p1[1] + p2[1]) / 2 + dy;

                ctx.font = "bold 21px Cambria";

                ctx.textAlign = "center";

                ctx.strokeStyle = "white";
                ctx.lineWidth = 5;

                ctx.strokeText(texto, x, y);

                ctx.fillStyle = color;

                ctx.fillText(texto, x, y);

            }

            // ALTURA

            medida(

                cuspide,
                centroBase,
                `h = ${altura}`,
                "#dc2626",
                true,
                -35,
                0

            );

            // APOTEMA BASAL

            medida(

                centroBase,
                medio,
                "apᵦ",
                "#2563eb",
                true,
                -20,
                15

            );

            // APOTEMA LATERAL

            medida(

                cuspide,
                medio,
                "apₗ",
                "#15803d",
                false,
                25,
                0

            );

            // ARISTA BASAL

            medida(

                p,
                q,
                `a = ${arista}`,
                "#7c3aed",
                false,
                0,
                25

            );

            // ARISTA LATERAL

            medida(

                cuspide,
                p,
                "b",
                "#ea580c",
                false,
                -20,
                -5

            );

            // CENTRO DE LA BASE

            const [x, y] =
                proyectar(centroBase);

            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);

            ctx.fillStyle = "#dc2626";
            ctx.fill();

        }

    }

    // CÁLCULOS GEOMÉTRICOS

    function calcularPiramide() {

        const P = lados * arista;

        const apB = arista /
            (2 * Math.tan(Math.PI / lados));

        const R = arista /
            (2 * Math.sin(Math.PI / lados));

        const apL = Math.hypot(apB, altura);

        const b = Math.hypot(R, altura);

        const AB = P * apB / 2;
        const AL = P * apL / 2;

        return {

            P,
            apB,
            apL,
            b,
            AB,
            AL,

            AT: AB + AL,

            V: AB * altura / 3

        };

    }

    // RESULTADOS EXACTOS

    function actualizarPiramide() {

        const d = calcularPiramide();

        const a = arista;
        const h = altura;

        document.getElementById(
            "valor-arista-pir"
        ).textContent = `${a} cm`;

        document.getElementById(
            "valor-altura-pir"
        ).textContent = `${h} cm`;

        document.getElementById(
            "datos-piramide"
        ).innerHTML = `

            <div class="datos-estructura-pir">

                <div>
                    <strong>${lados + 1}</strong>
                    <span>Caras</span>
                </div>

                <div>
                    <strong>${2 * lados}</strong>
                    <span>Aristas</span>
                </div>

                <div>
                    <strong>${lados + 1}</strong>
                    <span>Vértices</span>
                </div>

            </div>

        `;

        let apBExacto =
            `≈ ${d.apB.toFixed(2)}`;

        let apLExacto =
            `≈ ${d.apL.toFixed(2)}`;

        let bExacto =
            `≈ ${d.b.toFixed(2)}`;

        let ABExacto =
            `≈ ${d.AB.toFixed(2)}`;

        let ALExacto =
            `≈ ${d.AL.toFixed(2)}`;

        let ATExacto =
            `≈ ${d.AT.toFixed(2)}`;

        let VExacto =
            `≈ ${d.V.toFixed(2)}`;

        // BASE CUADRANGULAR

        if (lados === 4) {

            apBExacto =
                simplificarFraccion(a, 2);

            const radicando =
                4 * h * h + a * a;

            const radicandoArista =
                4 * h * h + 2 * a * a;

            const raiz =
                radical(radicando);

            apLExacto = Number.isInteger(
                Math.sqrt(radicando)
            ) && Math.sqrt(radicando) % 2 === 0

                ? `${Math.sqrt(radicando) / 2}`

                : fraccion(raiz, 2);

            bExacto = Number.isInteger(
                Math.sqrt(radicandoArista)
            ) && Math.sqrt(radicandoArista) % 2 === 0

                ? `${Math.sqrt(radicandoArista) / 2}`

                : fraccion(
                    radical(radicandoArista),
                    2
                );

            ABExacto = `${a * a}`;

            ALExacto = Number.isInteger(
                Math.sqrt(radicando)
            )

                ? `${a * Math.sqrt(radicando)}`

                : radical(
                    a * a * radicando
                );

            ATExacto = Number.isInteger(
                Math.sqrt(radicando)
            )

                ? `${a * a +
                    a * Math.sqrt(radicando)}`

                : `${a * a} + ${ALExacto}`;

            VExacto = simplificarFraccion(
                a * a * h, 3
            );

        }

        // BASE TRIANGULAR EQUILÁTERA

        if (lados === 3) {

            apBExacto = fraccion(
                radical(3 * a * a), 6
            );

            apLExacto = fraccion(

                radical(36 * h * h + 3 * a * a),

                6

            );

            bExacto = fraccion(

                radical(9 * h * h + 3 * a * a),

                3

            );

            ABExacto = fraccion(
                radical(3 * a ** 4), 4
            );

            ALExacto = fraccion(

                radical(
                    a * a *
                    (36 * h * h + 3 * a * a)
                ),

                4

            );

            ATExacto = `${ABExacto} + ${ALExacto}`;

            VExacto = fraccion(

                radical(3 * a ** 4 * h * h),

                12

            );

        }

        // BASE HEXAGONAL REGULAR

        if (lados === 6) {

            const radicando =
                4 * h * h + 3 * a * a;

            apBExacto = fraccion(
                radical(3 * a * a), 2
            );

            apLExacto = fraccion(
                radical(radicando), 2
            );

            bExacto = radical(
                h * h + a * a
            );

            ABExacto = fraccion(

                radical(27 * a ** 4),

                2

            );

            ALExacto = fraccion(

                radical(
                    9 * a * a * radicando
                ),

                2

            );

            ATExacto = `${ABExacto} + ${ALExacto}`;

            VExacto = fraccion(

                radical(3 * a ** 4 * h * h),

                2

            );

        }

        function formula(
            titulo,
            expresion,
            resultado,
            unidad,
            color = "#a16207"
        ) {

            return `

                <div class="formula-piramide">

                    <h3 style="color:${color}">
                        ${titulo}
                    </h3>

                    <div class="expresion">
                        ${expresion}
                    </div>

                    <div class="resultado-piramide"
                         style="color:${color}">

                        ${resultado} ${unidad}

                    </div>

                </div>

            `;

        }

        document.getElementById(
            "resultados-piramide"
        ).innerHTML =

            formula(

                "Perímetro de la base",

                `P<sub>B</sub> =
                    ${lados} × ${a}`,

                d.P,

                "cm"

            ) +

            formula(

                "Apotema basal",

                lados === 4
                    ? `ap<sub>B</sub> = ${
                        fraccion("a", "2")
                    }`
                    : `ap<sub>B</sub> = ${
                        fraccion(
                            "a",
                            `2 tan(${180 / lados}°)`
                        )
                    }`,

                apBExacto,

                "cm",

                "#2563eb"

            ) +

            formula(

                "Apotema lateral",

                `ap<sub>L</sub> =
                    <span class="radical-piramide">
                        <span>√</span>
                        <span>h² + ap<sub>B</sub>²</span>
                    </span>`,

                apLExacto,

                "cm",

                "#15803d"

            ) +

            formula(

                "Arista lateral",

                `<span class="radical-piramide">
                    <span>√</span>
                    <span>h² + R²</span>
                </span>`,

                bExacto,

                "cm",

                "#ea580c"

            ) +

            formula(

                "Área basal",

                `A<sub>B</sub> = ${
                    fraccion(
                        "P<sub>B</sub> · ap<sub>B</sub>",
                        2
                    )
                }`,

                ABExacto,

                "cm²"

            ) +

            formula(

                "Área lateral",

                `A<sub>L</sub> = ${
                    fraccion(
                        "P<sub>B</sub> · ap<sub>L</sub>",
                        2
                    )
                }`,

                ALExacto,

                "cm²"

            ) +

            formula(

                "Área total",

                "A<sub>T</sub> = A<sub>L</sub> + A<sub>B</sub>",

                ATExacto,

                "cm²"

            ) +

            formula(

                "Volumen",

                `V = ${
                    fraccion(
                        "A<sub>B</sub> · h",
                        3
                    )
                }`,

                VExacto,

                "cm³"

            );

        dibujarPiramide();

    }

    // CONTROLES INTERACTIVOS

    function activarControlesPiramide() {

        document.getElementById(
            "lados-piramide"
        ).onchange = e => {

            lados = Number(e.target.value);
            actualizarPiramide();

        };

        document.getElementById(
            "arista-piramide"
        ).oninput = e => {

            arista = Number(e.target.value);
            actualizarPiramide();

        };

        document.getElementById(
            "altura-piramide"
        ).oninput = e => {

            altura = Number(e.target.value);
            actualizarPiramide();

        };

        document.getElementById(
            "caras-piramide"
        ).onchange = e => {

            mostrarCaras = e.target.checked;
            dibujarPiramide();

        };

        document.getElementById(
            "vertices-piramide"
        ).onchange = e => {

            mostrarVertices = e.target.checked;
            dibujarPiramide();

        };

        document.getElementById(
            "ocultas-piramide"
        ).onchange = e => {

            mostrarOcultas = e.target.checked;
            dibujarPiramide();

        };

        document.getElementById(
            "medidas-piramide"
        ).onchange = e => {

            mostrarMedidas = e.target.checked;
            dibujarPiramide();

        };

        // ROTACIÓN Y ZOOM

        const dedos = new Map();

        function distancia() {

            const p = [...dedos.values()];

            if (p.length !== 2) return 0;

            return Math.hypot(

                p[0].x - p[1].x,

                p[0].y - p[1].y

            );

        }

        canvas.onpointerdown = e => {

            if (
                e.pointerType === "mouse" &&
                e.button !== 0
            ) return;

            canvas.setPointerCapture(e.pointerId);

            dedos.set(e.pointerId, {

                x: e.clientX,

                y: e.clientY

            });

        };

        canvas.onpointermove = e => {

            if (!dedos.has(e.pointerId))
                return;

            const p = dedos.get(e.pointerId);

            const anterior = distancia();

            dedos.set(e.pointerId, {

                x: e.clientX,

                y: e.clientY

            });

            if (dedos.size === 1) {

                rotY +=
                    (e.clientX - p.x) * .009;

                rotX +=
                    (e.clientY - p.y) * .009;

            } else if (
                dedos.size === 2 &&
                anterior > 0
            ) {

                zoom = Math.max(

                    .4,

                    Math.min(
                        3,
                        zoom * distancia() / anterior
                    )

                );

            }

            dibujarPiramide();

        };

        canvas.onpointerup =
        canvas.onpointercancel =
        canvas.onlostpointercapture = e => {

            dedos.delete(e.pointerId);

        };

        canvas.addEventListener("wheel", e => {

            e.preventDefault();

            zoom = Math.max(

                .4,

                Math.min(
                    3,
                    zoom * Math.exp(-e.deltaY * .001)
                )

            );

            dibujarPiramide();

        }, { passive: false });

        canvas.ondblclick = () => {

            rotX = .4;
            rotY = .6;
            zoom = 1;

            dibujarPiramide();

        };

    }

// TEORÍA ILUSTRADA DE PIRÁMIDES

function abrirTeoriaPiramides() {

    function grafico(contenido) {

        return `
            <div class="grafico-piramide">
                <svg viewBox="0 0 320 300">
                    <g stroke="#92400e"
                       stroke-width="1.8"
                       stroke-linejoin="round">

                        ${contenido}

                    </g>
                </svg>
            </div>
        `;

    }

    function tarjeta(titulo, imagen, texto, formula = "") {

        return `
            <article class="tarjeta-piramide">

                <h2>${titulo}</h2>

                ${grafico(imagen)}

                <p>${texto}</p>

                ${formula ? `
                    <div class="formula-piramide">
                        <div class="expresion">
                            ${formula}
                        </div>
                    </div>
                ` : ""}

            </article>
        `;

    }

    // GENERADOR DE PIRÁMIDES ILUSTRADAS

    function dibujoPiramide(n) {

        const puntos = Array.from(
            { length: n }, (_, i) => {

                const angulo =
                    i * 2 * Math.PI / n +
                    Math.PI / n;

                return [

                    160 + 115 * Math.cos(angulo),

                    215 + 42 * Math.sin(angulo),

                    Math.sin(angulo)

                ];

            }
        );

        const caras = puntos.map((p, i) => {

            const q = puntos[(i + 1) % n];

            return {

                p,
                q,
                z: (p[2] + q[2]) / 2,
                i

            };

        });

        let dibujo = "";

        caras.sort((a, b) => a.z - b.z);

        caras.forEach(cara => {

            dibujo += `
                <polygon
                    points="160,20
                            ${cara.p[0]},${cara.p[1]}
                            ${cara.q[0]},${cara.q[1]}"
                    fill="${cara.i % 2
                        ? "#fbbf24"
                        : "#eab308"}"/>
            `;

        });

        caras.forEach(cara => {

            if (cara.z < 0) {

                dibujo += `
                    <path
                        d="M${cara.p[0]} ${cara.p[1]}
                           L${cara.q[0]} ${cara.q[1]}"
                        fill="none"
                        stroke-dasharray="6 5"/>
                `;

            }

        });

        puntos.forEach((p, i) => {

            const anterior =
                puntos[(i + n - 1) % n];

            const siguiente =
                puntos[(i + 1) % n];

            if (
                p[2] + anterior[2] < 0 &&
                p[2] + siguiente[2] < 0
            ) {

                dibujo += `
                    <path
                        d="M160 20 L${p[0]} ${p[1]}"
                        fill="none"
                        stroke-dasharray="6 5"/>
                `;

            }

        });

        return dibujo;

    }

    // PIRÁMIDE CUADRANGULAR

    const cuadrangular = `

        <polygon
            points="160,20 45,215 160,260"
            fill="#fde047"/>

        <polygon
            points="160,20 160,260 275,215"
            fill="#eab308"/>

        <path
            d="M45 215 L160 170 L275 215
               M160 20 V170"
            fill="none"
            stroke-dasharray="6 5"/>

    `;

    // ELEMENTOS GEOMÉTRICOS

    const elementos = `

        ${cuadrangular}

        <path d="M160 20 V215"
              stroke="#dc2626"
              stroke-width="3"
              stroke-dasharray="6 4"/>

        <path d="M160 215 L217.5 237.5"
              stroke="#2563eb"
              stroke-width="3"
              stroke-dasharray="5 4"/>

        <path d="M160 20 L217.5 237.5"
              stroke="#15803d"
              stroke-width="3"/>

        <path d="M160 260 L275 215"
              stroke="#7c3aed"
              stroke-width="3"/>

        <path d="M160 20 L45 215"
              stroke="#ea580c"
              stroke-width="3"/>

        <circle cx="160" cy="215"
                r="4" fill="#dc2626"/>

        <circle cx="160" cy="20"
                r="4" fill="#92400e"/>

        <text x="135" y="120"
              fill="#dc2626">h</text>

        <text x="170" y="247"
              fill="#2563eb">apᵦ</text>

        <text x="205" y="125"
              fill="#15803d">apₗ</text>

        <text x="240" y="258"
              fill="#7c3aed">a</text>

        <text x="85" y="112"
              fill="#ea580c">b</text>

        <text x="176" y="23"
              fill="#92400e">Vértice</text>

    `;

    // TRIÁNGULO RECTÁNGULO DE LOS APOTEMAS

    const apotemas = `

        <polygon
            points="70,35 70,240 255,240"
            fill="#fef3c7"/>

        <path d="M70 35 V240"
              stroke="#dc2626"
              stroke-width="4"/>

        <path d="M70 240 H255"
              stroke="#2563eb"
              stroke-width="4"/>

        <path d="M70 35 L255 240"
              stroke="#15803d"
              stroke-width="4"/>

        <path d="M70 220 H90 V240"
              fill="none"/>

        <text x="40" y="140"
              fill="#dc2626">h</text>

        <text x="150" y="268"
              fill="#2563eb">apᵦ</text>

        <text x="190" y="125"
              fill="#15803d">apₗ</text>

    `;

    // ÁREA BASAL

    const areaBase = `

        <polygon
            points="160,30 255,85 255,195
                    160,250 65,195 65,85"
            fill="#67e8f9"/>

        <path
            d="M160 140 L160 30
               M160 140 L255 85
               M160 140 L255 195
               M160 140 L160 250
               M160 140 L65 195
               M160 140 L65 85"
            stroke="#0891b2"
            stroke-dasharray="5 4"
            fill="none"/>

        <path d="M160 140 H255"
              stroke="#2563eb"
              stroke-width="3"/>

        <path d="M240 140 V125 H255"
              stroke="#2563eb"
              fill="none"/>

        <circle cx="160" cy="140"
                r="4" fill="#2563eb"/>

        <text x="192" y="128"
              fill="#2563eb">apᵦ</text>

        <text x="270" y="145"
              fill="#7c3aed">a</text>

    `;

    // ÁREA LATERAL

    const areaLateral = `

        ${cuadrangular}

        <path d="M160 20 L217.5 237.5"
              stroke="#15803d"
              stroke-width="3"/>

        <path d="M160 260 L275 215"
              stroke="#7c3aed"
              stroke-width="3"/>

        <text x="205" y="125"
              fill="#15803d">apₗ</text>

        <text x="240" y="258"
              fill="#7c3aed">a</text>

    `;

    // DESARROLLO PLANO

    const areaTotal = `

        <rect x="110" y="100"
              width="100" height="100"
              fill="#67e8f9"/>

        <polygon
            points="110,100 210,100 160,15"
            fill="#fde047"/>

        <polygon
            points="210,100 210,200 295,150"
            fill="#eab308"/>

        <polygon
            points="110,200 210,200 160,285"
            fill="#fde047"/>

        <polygon
            points="110,100 110,200 25,150"
            fill="#eab308"/>

        <text x="160" y="155"
              text-anchor="middle"
              fill="#164e63">Base</text>

        <text x="160" y="78"
              text-anchor="middle"
              fill="#92400e">Cara</text>

        <text x="245" y="155"
              text-anchor="middle"
              fill="#92400e">Cara</text>

        <text x="75" y="155"
              text-anchor="middle"
              fill="#92400e">Cara</text>

        <text x="160" y="230"
              text-anchor="middle"
              fill="#92400e">Cara</text>

    `;

    // VOLUMEN DE LA PIRÁMIDE

    const volumen = `

        <polygon
            points="45,65 175,65 275,25 145,25"
            fill="#e0f2fe"
            fill-opacity=".5"/>

        <polygon
            points="45,65 175,65 175,245 45,245"
            fill="#e0f2fe"
            fill-opacity=".35"/>

        <polygon
            points="175,65 275,25 275,205 175,245"
            fill="#bae6fd"
            fill-opacity=".35"/>

        <path
            d="M145 25 V205 H275
               M45 245 L145 205"
            fill="none"
            stroke-dasharray="6 5"/>

        <polygon
            points="160,45 45,245 175,245"
            fill="#fde047"/>

        <polygon
            points="160,45 175,245 275,205"
            fill="#eab308"/>

        <path
            d="M160 45 L145 205"
            fill="none"
            stroke-dasharray="6 5"/>

        <path d="M160 45 V225"
              stroke="#dc2626"
              fill="none"
              stroke-width="3"
              stroke-dasharray="5 4"/>

        <text x="137" y="140"
              fill="#dc2626">h</text>

        <text x="160" y="280"
              text-anchor="middle"
              fill="#164e63">Misma base y altura</text>

    `;

    // CONSTRUIR TODA LA TEORÍA

    visor.innerHTML = `

        <div class="teoria-piramides">

            <article class="tarjeta-piramide
                            introduccion-piramides">

                <span class="etiqueta-piramides">
                    CONCEPTOS FUNDAMENTALES
                </span>

                <h2>Conociendo las pirámides</h2>

                <p>
                    Una pirámide es un poliedro que
                    posee una base poligonal y caras
                    laterales triangulares que concurren
                    en un vértice común.
                </p>

            </article>

            <div class="leyenda-medidas-piramide">

                <span style="color:#dc2626">
                    ● Altura
                </span>

                <span style="color:#2563eb">
                    ● Apotema basal
                </span>

                <span style="color:#15803d">
                    ● Apotema lateral
                </span>

                <span style="color:#7c3aed">
                    ● Arista basal
                </span>

                <span style="color:#ea580c">
                    ● Arista lateral
                </span>

            </div>

            <div class="tarjetas-piramides">

                ${tarjeta(

                    "Elementos de la pirámide",

                    elementos,

                    `La altura es perpendicular a la base.
                    En una pirámide regular, el apotema
                    lateral une la cúspide con el punto
                    medio de una arista basal.`

                )}

                ${tarjeta(

                    "Relación entre los apotemas",

                    apotemas,

                    `La altura, el apotema basal y el
                    apotema lateral forman un triángulo
                    rectángulo en una pirámide regular.`,

                    `ap<sub>L</sub> =
                    <span class="radical-piramide">
                        <span>√</span>
                        <span>
                            h² + ap<sub>B</sub>²
                        </span>
                    </span>`

                )}

                ${tarjeta(

                    "Pirámide triangular",

                    dibujoPiramide(3),

                    `Posee una base triangular y tres
                    caras laterales triangulares.`

                )}

                ${tarjeta(

                    "Pirámide cuadrangular",

                    cuadrangular,

                    `Posee una base cuadrangular y cuatro
                    caras laterales triangulares.`

                )}

                ${tarjeta(

                    "Pirámide pentagonal",

                    dibujoPiramide(5),

                    `Posee una base pentagonal y cinco
                    caras laterales triangulares.`

                )}

                ${tarjeta(

                    "Pirámide hexagonal",

                    dibujoPiramide(6),

                    `Posee una base hexagonal y seis
                    caras laterales triangulares.`

                )}

                ${tarjeta(

                    "Área de la base",

                    areaBase,

                    `Para una base regular, multiplicamos
                    el perímetro por el apotema basal
                    y dividimos entre dos.`,

                    `A<sub>B</sub> = ${
                        fraccion(
                            "P<sub>B</sub> · ap<sub>B</sub>",
                            2
                        )
                    }`

                )}

                ${tarjeta(

                    "Área lateral",

                    areaLateral,

                    `En una pirámide regular, las caras
                    laterales son triángulos isósceles
                    congruentes.`,

                    `A<sub>L</sub> = ${
                        fraccion(
                            "P<sub>B</sub> · ap<sub>L</sub>",
                            2
                        )
                    }`

                )}

                ${tarjeta(

                    "Área total",

                    areaTotal,

                    `Es la suma del área de la base
                    y las áreas de todas las caras
                    laterales.`,

                    "A<sub>T</sub> = A<sub>B</sub> + A<sub>L</sub>"

                )}

                ${tarjeta(

                    "Volumen de la pirámide",

                    volumen,

                    `El volumen equivale a la tercera
                    parte del volumen de un prisma
                    de igual área basal y altura.`,

                    `V = ${
                        fraccion(
                            "A<sub>B</sub> · h",
                            3
                        )
                    }`

                )}

            </div>

            <div class="resumen-piramides">

                <h2>Formulario de pirámides regulares</h2>

                <div class="formulario-piramides">

                    <div>

                        <p>Área basal</p>

                        <strong>
                            ${fraccion(
                                "P<sub>B</sub> · ap<sub>B</sub>",
                                2
                            )}
                        </strong>

                    </div>

                    <div>

                        <p>Área lateral</p>

                        <strong>
                            ${fraccion(
                                "P<sub>B</sub> · ap<sub>L</sub>",
                                2
                            )}
                        </strong>

                    </div>

                    <div>

                        <p>Área total</p>

                        <strong>
                            A<sub>B</sub> + A<sub>L</sub>
                        </strong>

                    </div>

                    <div>

                        <p>Volumen</p>

                        <strong>
                            ${fraccion(
                                "A<sub>B</sub> · h",
                                3
                            )}
                        </strong>

                    </div>

                </div>

                <button id="ir-explorador-piramide">
                    Explorar pirámides en 3D →
                </button>

            </div>

            <div class="firma-piramides">
                👑 Prof. Myking
            </div>

        </div>

    `;

    document.getElementById(
        "ir-explorador-piramide"
    ).onclick = () => {

        seleccionarPanelPiramide("explorador");

        window.scrollTo(0, 0);

    };

}

// DESARROLLO PLANO ANIMADO DE PIRÁMIDES

function abrirDesarrolloPiramide() {

    visor.innerHTML = `

        <div class="piramides-layout">

            <div class="panel-piramide-3d">

                <canvas id="canvas-desarrollo-pir"
                        class="canvas-piramide">
                </canvas>

                <div class="botones-piramide">

                    <button id="desplegar-piramide">
                        📐 Desplegar pirámide
                    </button>

                    <button id="pausar-desarrollo-pir">
                        ⏸ Pausar
                    </button>

                    <button id="reiniciar-desarrollo-pir">
                        ↻ Reiniciar
                    </button>

                </div>

                <div class="leyenda-medidas-piramide">

                    <span style="color:#0891b2">
                        ● Base poligonal
                    </span>

                    <span style="color:#a16207">
                        ● Caras laterales
                    </span>

                </div>

                <div class="ayuda-piramide">
                    Arrastra para girar ·
                    Rueda o dos dedos para acercar
                </div>

            </div>

            <div class="panel-piramide-info">

                <h2>Desarrollo plano</h2>

                <p>
                    Las caras triangulares se despliegan
                    alrededor de las aristas de la base.
                </p>

                <div class="control-piramide">

                    <label>Polígono de la base</label>

                    <select id="base-desarrollo-pir">

                        ${Object.entries(nombres)
                            .map(([n, nombre]) => `
                                <option value="${n}">
                                    Pirámide ${nombre.toLowerCase()}
                                </option>
                            `).join("")}

                    </select>

                </div>

                <div class="control-piramide">

                    <label>
                        Arista basal
                        <strong id="arista-desarrollo-pir-valor">
                            6 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="arista-desarrollo-pir"
                           min="1" max="12" value="6">

                </div>

                <div class="control-piramide">

                    <label>
                        Altura de la pirámide
                        <strong id="altura-desarrollo-pir-valor">
                            8 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="altura-desarrollo-pir"
                           min="1" max="15" value="8">

                </div>

                <div id="resultados-desarrollo-pir"></div>

            </div>

        </div>

    `;

    const lienzo = document.getElementById(
        "canvas-desarrollo-pir"
    );

    const c = lienzo.getContext("2d");

    let n = 4;
    let a = 6;
    let h = 8;

    let progreso = 0;
    let destino = 0;
    let pausado = false;

    let giroX = 0;
    let giroY = 0;
    let acercamiento = 1;

    let anterior = 0;

    const dedos = new Map();

    document.getElementById(
        "base-desarrollo-pir"
    ).value = n;

    // CONSTRUCCIÓN GEOMÉTRICA

    function generarDesarrollo(t) {

        const R = a /
            (2 * Math.sin(Math.PI / n));

        const apB = a /
            (2 * Math.tan(Math.PI / n));

        const apL = Math.hypot(apB, h);

        const base = Array.from(
            { length: n }, (_, i) => {

                const angulo =
                    i * 2 * Math.PI / n +
                    Math.PI / n;

                return [

                    R * Math.cos(angulo),
                    0,
                    R * Math.sin(angulo)

                ];

            }
        );

        const caras = [

            {

                puntos: base,

                tipo: "base",

                color: "#67e8f9"

            }

        ];

        const anguloInicial =
            Math.atan2(h, -apB);

        const anguloActual =
            anguloInicial * (1 - t);

        // GIRAR CADA CARA SOBRE SU ARISTA BASAL

        for (let i = 0; i < n; i++) {

            const p = base[i];
            const q = base[(i + 1) % n];

            const medio = p.map(
                (v, j) => (v + q[j]) / 2
            );

            const direccion = [

                medio[0] / apB,

                0,

                medio[2] / apB

            ];

            const cuspide = [

                medio[0] +
                direccion[0] * apL *
                Math.cos(anguloActual),

                apL * Math.sin(anguloActual),

                medio[2] +
                direccion[2] * apL *
                Math.cos(anguloActual)

            ];

            caras.push({

                puntos: [p, q, cuspide],

                tipo: "lateral",

                numero: i + 1,

                color: i % 2
                    ? "#eab308"
                    : "#fde047"

            });

        }

        return caras;

    }

    // ROTACIÓN TRIDIMENSIONAL

    function rotar(p, t) {

        let [x, y, z] = p;

        const ay = .55 * (1 - t) + giroY;

        const ax =
            .4 + (Math.PI / 2 - .4) * t +
            giroX;

        [x, z] = [

            x * Math.cos(ay) +
            z * Math.sin(ay),

            -x * Math.sin(ay) +
            z * Math.cos(ay)

        ];

        [y, z] = [

            y * Math.cos(ax) -
            z * Math.sin(ax),

            y * Math.sin(ax) +
            z * Math.cos(ax)

        ];

        return [x, y, z];

    }

    // MOTOR DE ANIMACIÓN

    function dibujar(tiempo) {

        if (!lienzo.isConnected || modulo.hidden)
            return;

        const dt = anterior
            ? Math.min(
                (tiempo - anterior) / 1000,
                .05
            )
            : 0;

        anterior = tiempo;

        if (!pausado) {

            progreso +=
                Math.sign(destino - progreso) *
                Math.min(
                    Math.abs(destino - progreso),
                    dt / 4
                );

        }

        const t =
            progreso * progreso *
            (3 - 2 * progreso);

        const w = lienzo.clientWidth;
        const alto = lienzo.clientHeight;

        const dpr = Math.min(
            window.devicePixelRatio || 1, 2
        );

        if (
            lienzo.width !== Math.round(w * dpr) ||
            lienzo.height !== Math.round(alto * dpr)
        ) {

            lienzo.width = Math.round(w * dpr);
            lienzo.height = Math.round(alto * dpr);

        }

        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.clearRect(0, 0, w, alto);

        const caras = generarDesarrollo(t);

        caras.forEach(cara => {

            cara.puntos = cara.puntos.map(
                p => rotar(p, t)
            );

            cara.z = cara.puntos.reduce(
                (s, p) => s + p[2], 0
            ) / cara.puntos.length;

        });

        // AJUSTE AUTOMÁTICO DE TAMAÑO

        const puntos = caras.flatMap(
            cara => cara.puntos
        );

        const minX = Math.min(
            ...puntos.map(p => p[0])
        );

        const maxX = Math.max(
            ...puntos.map(p => p[0])
        );

        const minY = Math.min(
            ...puntos.map(p => p[1])
        );

        const maxY = Math.max(
            ...puntos.map(p => p[1])
        );

        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;

        const escala = Math.min(

            w * .8 /
            Math.max(maxX - minX, .01),

            alto * .8 /
            Math.max(maxY - minY, .01)

        ) * acercamiento;

        const proyectar = p => [

            w / 2 + (p[0] - cx) * escala,

            alto / 2 - (p[1] - cy) * escala

        ];

        // VISIBILIDAD DE LAS CARAS

        const centroModelo = rotar(
            [0, h / (n + 1), 0],
            t
        );

        caras.forEach(cara => {

            const ps = cara.puntos;

            let normal = cruz(

                restar(ps[1], ps[0]),

                restar(ps[2], ps[0])

            );

            if (
                producto(
                    normal,
                    restar(centro(ps), centroModelo)
                ) < 0
            ) {

                normal = normal.map(v => -v);

            }

            cara.visible = normal[2] >= 0;

        });

        // DIBUJAR LAS CARAS

        caras.sort((a, b) => a.z - b.z);

        caras.forEach(cara => {

            c.beginPath();

            cara.puntos.forEach((p, i) => {

                const [x, y] = proyectar(p);

                if (i === 0) c.moveTo(x, y);
                else c.lineTo(x, y);

            });

            c.closePath();

            c.fillStyle = cara.color;
            c.fill();

            c.strokeStyle = cara.tipo === "base"
                ? "#164e63"
                : "#92400e";

            c.lineWidth = 1.8;

            c.stroke();

        });

        // ARISTAS OCULTAS CON LA PIRÁMIDE PLEGADA

        if (progreso < .001) {

            const mapaAristas = new Map();

            caras.forEach(cara => {

                cara.puntos.forEach((p, i) => {

                    const q = cara.puntos[
                        (i + 1) % cara.puntos.length
                    ];

                    const claveP = p.map(
                        v => v.toFixed(5)
                    ).join(",");

                    const claveQ = q.map(
                        v => v.toFixed(5)
                    ).join(",");

                    const clave = [
                        claveP, claveQ
                    ].sort().join("|");

                    if (!mapaAristas.has(clave)) {

                        mapaAristas.set(clave, {

                            p, q,
                            visible: false

                        });

                    }

                    if (cara.visible) {

                        mapaAristas.get(clave)
                            .visible = true;

                    }

                });

            });

            [false, true].forEach(visible => {

                mapaAristas.forEach(arista => {

                    if (arista.visible !== visible)
                        return;

                    c.beginPath();

                    c.setLineDash(
                        visible ? [] : [6, 5]
                    );

                    c.strokeStyle = visible
                        ? "#78350f"
                        : "#a1620799";

                    c.lineWidth = 1.8;

                    c.moveTo(
                        ...proyectar(arista.p)
                    );

                    c.lineTo(
                        ...proyectar(arista.q)
                    );

                    c.stroke();

                });

            });

            c.setLineDash([]);

        }

        // ETIQUETAS DEL DESARROLLO PLANO

        if (progreso > .98) {

            caras.forEach(cara => {

                const [x, y] = proyectar(
                    centro(cara.puntos)
                );

                c.font = "bold 18px Cambria";
                c.textAlign = "center";
                c.textBaseline = "middle";

                c.fillStyle = cara.tipo === "base"
                    ? "#164e63"
                    : "#92400e";

                c.fillText(

                    cara.tipo === "base"
                        ? "Base"
                        : `Cara ${cara.numero}`,

                    x, y

                );

            });

        }

        animacionPiramide =
            requestAnimationFrame(dibujar);

    }

    // CÁLCULOS MATEMÁTICOS

    function actualizarDesarrollo() {

        const P = n * a;

        const apB = a /
            (2 * Math.tan(Math.PI / n));

        const apL = Math.hypot(apB, h);

        const AB = P * apB / 2;
        const AL = P * apL / 2;
        const AT = AB + AL;

        let resultadoAB = `≈ ${AB.toFixed(2)}`;
        let resultadoAL = `≈ ${AL.toFixed(2)}`;
        let resultadoAT = `≈ ${AT.toFixed(2)}`;
        let resultadoApL = `≈ ${apL.toFixed(2)}`;

        // RESULTADOS EXACTOS PARA BASE CUADRADA

        if (n === 4) {

            const radicando =
                4 * h * h + a * a;

            resultadoAB = `${a * a}`;

            resultadoApL =
                Number.isInteger(
                    Math.sqrt(radicando) / 2
                )

                ? `${Math.sqrt(radicando) / 2}`

                : fraccion(
                    radical(radicando), 2
                );

            resultadoAL = radical(
                a * a * radicando
            );

            resultadoAT =
                Number.isInteger(
                    Math.sqrt(radicando)
                )

                ? `${a * a +
                    a * Math.sqrt(radicando)}`

                : `${a * a} + ${resultadoAL}`;

        }

        document.getElementById(
            "arista-desarrollo-pir-valor"
        ).textContent = `${a} cm`;

        document.getElementById(
            "altura-desarrollo-pir-valor"
        ).textContent = `${h} cm`;

        document.getElementById(
            "resultados-desarrollo-pir"
        ).innerHTML = `

            <div class="formula-piramide">

                <h3>Perímetro basal</h3>

                <div class="expresion">
                    P<sub>B</sub> = ${n} × ${a}
                </div>

                <div class="resultado-piramide">
                    ${P} cm
                </div>

            </div>

            <div class="formula-piramide">

                <h3>Apotema lateral</h3>

                <div class="expresion">

                    ap<sub>L</sub> =

                    <span class="radical-piramide">
                        <span>√</span>
                        <span>h² + ap<sub>B</sub>²</span>
                    </span>

                </div>

                <div class="resultado-piramide"
                     style="color:#15803d">

                    ${resultadoApL} cm

                </div>

            </div>

            <div class="formula-piramide">

                <h3>Área basal</h3>

                <div class="expresion">

                    A<sub>B</sub> =

                    ${fraccion(
                        "P<sub>B</sub> · ap<sub>B</sub>",
                        2
                    )}

                </div>

                <div class="resultado-piramide">
                    ${resultadoAB} cm²
                </div>

            </div>

            <div class="formula-piramide">

                <h3>Área lateral</h3>

                <div class="expresion">

                    A<sub>L</sub> =

                    ${fraccion(
                        "P<sub>B</sub> · ap<sub>L</sub>",
                        2
                    )}

                </div>

                <div class="resultado-piramide">
                    ${resultadoAL} cm²
                </div>

            </div>

            <div class="formula-piramide">

                <h3>Área total</h3>

                <div class="expresion">
                    A<sub>T</sub> =
                    A<sub>B</sub> + A<sub>L</sub>
                </div>

                <div class="resultado-piramide">
                    ${resultadoAT} cm²
                </div>

            </div>

        `;

    }

    // BOTONES DE ANIMACIÓN

    const boton = document.getElementById(
        "desplegar-piramide"
    );

    boton.onclick = () => {

        destino = destino === 1 ? 0 : 1;

        boton.textContent = destino === 1
            ? "📐 Plegar pirámide"
            : "📐 Desplegar pirámide";

    };

    document.getElementById(
        "pausar-desarrollo-pir"
    ).onclick = e => {

        pausado = !pausado;

        e.target.textContent = pausado
            ? "▶ Continuar"
            : "⏸ Pausar";

    };

    function reiniciar() {

        progreso = 0;
        destino = 0;
        pausado = false;

        giroX = 0;
        giroY = 0;
        acercamiento = 1;

        boton.textContent = "📐 Desplegar pirámide";

        document.getElementById(
            "pausar-desarrollo-pir"
        ).textContent = "⏸ Pausar";

    }

    document.getElementById(
        "reiniciar-desarrollo-pir"
    ).onclick = reiniciar;

    // MODIFICACIÓN DE DIMENSIONES

    document.getElementById(
        "base-desarrollo-pir"
    ).onchange = e => {

        n = Number(e.target.value);

        reiniciar();
        actualizarDesarrollo();

    };

    document.getElementById(
        "arista-desarrollo-pir"
    ).oninput = e => {

        a = Number(e.target.value);

        actualizarDesarrollo();

    };

    document.getElementById(
        "altura-desarrollo-pir"
    ).oninput = e => {

        h = Number(e.target.value);

        actualizarDesarrollo();

    };

    // ROTACIÓN Y ZOOM

    function distanciaDedos() {

        const p = [...dedos.values()];

        if (p.length !== 2) return 0;

        return Math.hypot(

            p[0].x - p[1].x,

            p[0].y - p[1].y

        );

    }

    lienzo.onpointerdown = e => {

        lienzo.setPointerCapture(e.pointerId);

        dedos.set(e.pointerId, {

            x: e.clientX,

            y: e.clientY

        });

    };

    lienzo.onpointermove = e => {

        if (!dedos.has(e.pointerId)) return;

        const p = dedos.get(e.pointerId);

        const distanciaAnterior = distanciaDedos();

        dedos.set(e.pointerId, {

            x: e.clientX,

            y: e.clientY

        });

        if (dedos.size === 1) {

            giroY += (e.clientX - p.x) * .009;

            giroX += (e.clientY - p.y) * .009;

        } else if (
            dedos.size === 2 &&
            distanciaAnterior > 0
        ) {

            acercamiento = Math.max(

                .4,

                Math.min(

                    3,

                    acercamiento *
                    distanciaDedos() /
                    distanciaAnterior

                )

            );

        }

    };

    lienzo.onpointerup =
    lienzo.onpointercancel =
    lienzo.onlostpointercapture = e => {

        dedos.delete(e.pointerId);

    };

    lienzo.addEventListener("wheel", e => {

        e.preventDefault();

        acercamiento = Math.max(

            .4,

            Math.min(

                3,

                acercamiento *
                Math.exp(-e.deltaY * .001)

            )

        );

    }, { passive: false });

    lienzo.ondblclick = () => {

        giroX = 0;
        giroY = 0;
        acercamiento = 1;

    };

    actualizarDesarrollo();

    animacionPiramide =
        requestAnimationFrame(dibujar);

}

// COMPARACIÓN DEL VOLUMEN: PIRÁMIDE Y PRISMA

function abrirVolumenPiramide() {

    visor.innerHTML = `
        <div class="piramides-layout">

            <div class="panel-piramide-3d">

                <canvas id="canvas-volumen-pir"
                        class="canvas-piramide">
                </canvas>

                <div id="contador-volumen-pir">
                    0 / 3
                </div>

                <div class="barra-volumen-pir">
                    <div id="progreso-volumen-pir"></div>
                </div>

                <div class="botones-piramide">

                    <button id="verter-piramide">
                        💧 Verter contenido
                    </button>

                    <button id="pausar-volumen-pir">
                        ⏸ Pausar
                    </button>

                    <button id="reiniciar-volumen-pir">
                        ↻ Reiniciar
                    </button>

                </div>

                <div class="ayuda-piramide">
                    Arrastra para girar ambos sólidos
                </div>

            </div>

            <div class="panel-piramide-info">

                <h2>¿Por qué dividimos entre 3?</h2>

                <p>
                    Compara una pirámide y un prisma
                    de igual área basal y altura.
                </p>

                <div class="control-piramide">

                    <label>Polígono de la base</label>

                    <select id="base-volumen-pir">

                        ${Object.entries(nombres)
                            .map(([n, nombre]) => `
                                <option value="${n}">
                                    Base ${nombre.toLowerCase()}
                                </option>
                            `).join("")}

                    </select>

                </div>

                <div class="control-piramide">

                    <label>
                        Arista basal
                        <strong id="arista-volumen-pir-valor">
                            6 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="arista-volumen-pir"
                           min="1" max="12" value="6">

                </div>

                <div class="control-piramide">

                    <label>
                        Altura de los sólidos
                        <strong id="altura-volumen-pir-valor">
                            8 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="altura-volumen-pir"
                           min="1" max="15" value="8">

                </div>

                <div id="resultados-volumen-pir"></div>

                <div id="conclusion-volumen-pir"
                     hidden>

                    <h2>¡Demostración completada!</h2>

                    <p>
                        Tres volúmenes de pirámide
                        equivalen a un volumen de prisma.
                    </p>

                    <div class="expresion">
                        V = ${fraccion(
                            "A<sub>B</sub> · h",
                            3
                        )}
                    </div>

                </div>

            </div>

        </div>
    `;

    const lienzo = document.getElementById(
        "canvas-volumen-pir"
    );

    const c = lienzo.getContext("2d");

    let n = 4;
    let a = 6;
    let h = 8;

    let vertidos = 0;
    let transferencia = 0;

    let vertiendo = false;
    let pausado = false;

    let giroX = .35;
    let giroY = .5;
    let acercamiento = 1;

    let anterior = 0;

    const dedos = new Map();

    const botonVerter = document.getElementById(
        "verter-piramide"
    );

    document.getElementById(
        "base-volumen-pir"
    ).value = n;

    // GEOMETRÍA DE LOS RECIPIENTES

    function generarAnillo(y, factor = 1) {

        const R = a /
            (2 * Math.sin(Math.PI / n));

        return Array.from(
            { length: n }, (_, i) => {

                const angulo =
                    i * 2 * Math.PI / n +
                    Math.PI / n;

                return [

                    R * factor * Math.cos(angulo),

                    y,

                    R * factor * Math.sin(angulo)

                ];

            }
        );

    }

    function rotar(p) {

        let [x, y, z] = p;

        [x, z] = [

            x * Math.cos(giroY) +
            z * Math.sin(giroY),

            -x * Math.sin(giroY) +
            z * Math.cos(giroY)

        ];

        [y, z] = [

            y * Math.cos(giroX) -
            z * Math.sin(giroX),

            y * Math.sin(giroX) +
            z * Math.cos(giroX)

        ];

        return [x, y, z];

    }

    function construirCaras(base, superior, colores) {

        return [

            {
                puntos: base,
                color: colores[0]
            },

            {
                puntos: superior,
                color: colores[1]
            },

            ...Array.from(
                { length: n }, (_, i) => {

                    const j = (i + 1) % n;

                    return {

                        puntos: [
                            base[i],
                            base[j],
                            superior[j],
                            superior[i]
                        ],

                        color: i % 2
                            ? colores[2]
                            : colores[3]

                    };

                }
            )

        ];

    }

    // MOTOR DE ANIMACIÓN

    function dibujar(tiempo) {

        if (!lienzo.isConnected || modulo.hidden)
            return;

        const dt = anterior
            ? Math.min(
                (tiempo - anterior) / 1000,
                .05
            )
            : 0;

        anterior = tiempo;

        if (vertiendo && !pausado) {

            transferencia = Math.min(
                1,
                transferencia + dt / 2.5
            );

            if (transferencia >= 1) {

                vertidos++;

                transferencia = 0;
                vertiendo = false;

                botonVerter.disabled =
                    vertidos >= 3;

            }

            actualizarIndicadores();

        }

        const w = lienzo.clientWidth;
        const alto = lienzo.clientHeight;

        const dpr = Math.min(
            window.devicePixelRatio || 1, 2
        );

        if (
            lienzo.width !== Math.round(w * dpr) ||
            lienzo.height !== Math.round(alto * dpr)
        ) {

            lienzo.width = Math.round(w * dpr);
            lienzo.height = Math.round(alto * dpr);

        }

        c.setTransform(dpr, 0, 0, dpr, 0, 0);

        c.clearRect(0, 0, w, alto);

        const R = a /
            (2 * Math.sin(Math.PI / n));

        const escala = Math.min(

            w * .19 /
            Math.hypot(R, h / 2),

            alto * .34 /
            Math.hypot(R, h / 2)

        ) * acercamiento;

        const base = generarAnillo(-h / 2);

        const techoPrisma =
            generarAnillo(h / 2);

        const cuspide =
            generarAnillo(h / 2, 0);

        // DIBUJAR LOS DOS RECIPIENTES

        function recipiente(
            superior, nivel, piramide, posicion
        ) {

            const cx = w * posicion;
            const cy = alto * .48;

            const proyectar = p => [

                cx + p[0] * escala,

                cy - p[1] * escala

            ];

            function poligono(cara) {

                c.beginPath();

                cara.puntos.forEach((p, i) => {

                    const [x, y] = proyectar(p);

                    if (i === 0) c.moveTo(x, y);
                    else c.lineTo(x, y);

                });

                c.closePath();

                c.fillStyle = cara.color;
                c.fill();

            }

            function linea(p, q, visible) {

                c.setLineDash(
                    visible ? [] : [6, 5]
                );

                c.strokeStyle = visible
                    ? "#164e63"
                    : "#94a3b8";

                c.lineWidth = visible
                    ? 2 : 1.3;

                c.beginPath();

                c.moveTo(...proyectar(p));
                c.lineTo(...proyectar(q));

                c.stroke();

                c.setLineDash([]);

            }

            function prepararCaras(caras) {

                return caras.map(cara => {

                    const ps =
                        cara.puntos.map(rotar);

                    return {

                        ...cara,

                        puntos: ps,

                        z: ps.reduce(
                            (s, p) => s + p[2], 0
                        ) / ps.length

                    };

                }).sort((a, b) => a.z - b.z);

            }

            // PAREDES TRANSPARENTES

            const paredes = prepararCaras(

                construirCaras(

                    base,
                    superior,

                    [
                        "#bae6fd55",
                        "#ffffff22",
                        "#dbeafe44",
                        "#bae6fd44"
                    ]

                )

            );

            paredes.forEach(poligono);

            // VOLUMEN REAL DEL LÍQUIDO

            if (nivel > .00001) {

                let alturaAgua;
                let factor;

                if (piramide) {

                    // El volumen restante es:
                    // 1 - (1 - alturaRelativa)^3

                    const alturaRelativa =
                        1 - Math.cbrt(1 - nivel);

                    alturaAgua =
                        h * alturaRelativa;

                    factor =
                        1 - alturaRelativa;

                } else {

                    alturaAgua = h * nivel;
                    factor = 1;

                }

                const superficieAgua =

                    generarAnillo(

                        -h / 2 + alturaAgua,

                        factor

                    );

                const carasAgua = prepararCaras(

                    construirCaras(

                        base,

                        superficieAgua,

                        [
                            "#0369a1",
                            "#67e8f9",
                            "#0284c7",
                            "#38bdf8"
                        ]

                    )

                );

                carasAgua.forEach(poligono);

            }

            // DETERMINAR LAS ARISTAS VISIBLES

            const b = base.map(rotar);

            const s = superior.map(rotar);

            const centroModelo = rotar([

                0,

                piramide ? -h / 4 : 0,

                0

            ]);

            const visibles = [];

            for (let i = 0; i < n; i++) {

                const j = (i + 1) % n;

                let normal = cruz(

                    restar(b[j], b[i]),

                    restar(s[i], b[i])

                );

                const centroCara = centro([

                    b[i],
                    b[j],
                    s[j],
                    s[i]

                ]);

                if (
                    producto(

                        normal,

                        restar(
                            centroCara,
                            centroModelo
                        )

                    ) < 0
                ) {

                    normal = normal.map(v => -v);

                }

                visibles.push(normal[2] >= 0);

            }

            const verBase =
                rotar([0, -1, 0])[2] >= 0;

            const verSuperior =
                rotar([0, 1, 0])[2] >= 0;

            [false, true].forEach(visible => {

                for (let i = 0; i < n; i++) {

                    const j = (i + 1) % n;

                    const previo =
                        (i + n - 1) % n;

                    if (
                        (verBase || visibles[i])
                        === visible
                    ) {

                        linea(b[i], b[j], visible);

                    }

                    if (
                        (visibles[i] || visibles[previo])
                        === visible
                    ) {

                        linea(b[i], s[i], visible);

                    }

                    if (
                        !piramide &&
                        (verSuperior || visibles[i])
                        === visible
                    ) {

                        linea(s[i], s[j], visible);

                    }

                }

            });

            // ETIQUETAS

            c.textAlign = "center";
            c.font = "bold 22px Cambria";

            c.fillStyle = piramide
                ? "#a16207"
                : "#0369a1";

            c.fillText(

                piramide ? "Pirámide" : "Prisma",

                cx,

                alto * .91

            );

            c.font = "bold 16px Arial";

            c.fillText(

                `${Math.round(nivel * 100)}%`,

                cx,

                alto * .97

            );

        }

        // NIVEL DE LÍQUIDO EN CADA RECIPIENTE

        const nivelPiramide = vertidos >= 3

            ? 0

            : 1 - transferencia;

        const nivelPrisma =

            (vertidos + transferencia) / 3;

        recipiente(

            cuspide,

            nivelPiramide,

            true,

            .25

        );

        recipiente(

            techoPrisma,

            nivelPrisma,

            false,

            .75

        );

        // FLECHA DE TRANSFERENCIA

        const x = w / 2;
        const y = alto * .48;

        c.strokeStyle = vertiendo
            ? "#0284c7"
            : "#a16207";

        c.lineWidth = 4;

        c.beginPath();

        c.moveTo(x - 18, y);
        c.lineTo(x + 18, y);

        c.lineTo(x + 7, y - 10);

        c.moveTo(x + 18, y);
        c.lineTo(x + 7, y + 10);

        c.stroke();

        if (vertiendo) {

            c.fillStyle = "#38bdf8";

            for (let i = 0; i < 3; i++) {

                const movimiento =
                    (tiempo / 600 + i / 3) % 1;

                c.beginPath();

                c.arc(

                    x - 18 + movimiento * 36,

                    y - 15,

                    4,

                    0,

                    Math.PI * 2

                );

                c.fill();

            }

        }

        animacionPiramide =
            requestAnimationFrame(dibujar);

    }

    // RESULTADOS MATEMÁTICOS

    function actualizarIndicadores() {

        const nivel =
            (vertidos + transferencia) / 3;

        document.getElementById(
            "contador-volumen-pir"
        ).textContent =

            `${vertidos} / 3 · ${
                Math.round(nivel * 100)
            }%`;

        document.getElementById(
            "progreso-volumen-pir"
        ).style.width = `${nivel * 100}%`;

        document.getElementById(
            "conclusion-volumen-pir"
        ).hidden = vertidos !== 3;

        const AB = n * a * a /
            (4 * Math.tan(Math.PI / n));

        const VP = AB * h;

        document.getElementById(
            "liquido-actual-pir"
        ).textContent =
            `${(VP * nivel).toFixed(2)} cm³`;

    }

    function actualizarResultados() {

        const AB = n * a * a /
            (4 * Math.tan(Math.PI / n));

        const VP = AB * h;
        const V = VP / 3;

        let baseExacta =
            `≈ ${AB.toFixed(2)}`;

        let prismaExacto =
            `≈ ${VP.toFixed(2)}`;

        let piramideExacta =
            `≈ ${V.toFixed(2)}`;

        if (n === 4) {

            baseExacta = `${a * a}`;

            prismaExacto = `${a * a * h}`;

            piramideExacta = simplificarFraccion(
                a * a * h, 3
            );

        }

        document.getElementById(
            "arista-volumen-pir-valor"
        ).textContent = `${a} cm`;

        document.getElementById(
            "altura-volumen-pir-valor"
        ).textContent = `${h} cm`;

        document.getElementById(
            "resultados-volumen-pir"
        ).innerHTML = `

            <div class="formula-piramide">

                <h3>Área basal común</h3>

                <div class="resultado-piramide">
                    ${baseExacta} cm²
                </div>

            </div>

            <div class="formula-piramide">

                <h3>Volumen del prisma</h3>

                <div class="expresion">
                    V = A<sub>B</sub> · h
                </div>

                <div class="resultado-piramide">
                    ${prismaExacto} cm³
                </div>

            </div>

            <div class="formula-piramide">

                <h3>Volumen de la pirámide</h3>

                <div class="expresion">

                    V = ${fraccion(
                        "A<sub>B</sub> · h",
                        3
                    )}

                </div>

                <div class="resultado-piramide">
                    ${piramideExacta} cm³
                </div>

            </div>

            <div class="formula-piramide
                        formula-transferencia-pir">

                <h3>Líquido acumulado en el prisma</h3>

                <div class="resultado-piramide"
                     id="liquido-actual-pir">

                    0 cm³

                </div>

            </div>

        `;

        actualizarIndicadores();

    }

    // BOTONES DE LA SIMULACIÓN

    botonVerter.onclick = () => {

        if (vertidos >= 3 || vertiendo)
            return;

        transferencia = 0;

        vertiendo = true;
        pausado = false;

        botonVerter.disabled = true;

    };

    document.getElementById(
        "pausar-volumen-pir"
    ).onclick = e => {

        pausado = !pausado;

        e.target.textContent = pausado

            ? "▶ Continuar"

            : "⏸ Pausar";

    };

    function reiniciar() {

        vertidos = 0;
        transferencia = 0;

        vertiendo = false;
        pausado = false;

        botonVerter.disabled = false;

        document.getElementById(
            "pausar-volumen-pir"
        ).textContent = "⏸ Pausar";

        actualizarResultados();

    }

    document.getElementById(
        "reiniciar-volumen-pir"
    ).onclick = reiniciar;

    // CAMBIAR DIMENSIONES

    document.getElementById(
        "base-volumen-pir"
    ).onchange = e => {

        n = Number(e.target.value);

        reiniciar();

    };

    document.getElementById(
        "arista-volumen-pir"
    ).oninput = e => {

        a = Number(e.target.value);

        reiniciar();

    };

    document.getElementById(
        "altura-volumen-pir"
    ).oninput = e => {

        h = Number(e.target.value);

        reiniciar();

    };

    // ROTACIÓN Y ZOOM

    function distanciaDedos() {

        const p = [...dedos.values()];

        if (p.length !== 2) return 0;

        return Math.hypot(

            p[0].x - p[1].x,

            p[0].y - p[1].y

        );

    }

    lienzo.onpointerdown = e => {

        lienzo.setPointerCapture(e.pointerId);

        dedos.set(e.pointerId, {

            x: e.clientX,

            y: e.clientY

        });

    };

    lienzo.onpointermove = e => {

        if (!dedos.has(e.pointerId)) return;

        const p = dedos.get(e.pointerId);

        const distanciaAnterior =
            distanciaDedos();

        dedos.set(e.pointerId, {

            x: e.clientX,

            y: e.clientY

        });

        if (dedos.size === 1) {

            giroY +=
                (e.clientX - p.x) * .009;

            giroX +=
                (e.clientY - p.y) * .009;

        } else if (
            dedos.size === 2 &&
            distanciaAnterior > 0
        ) {

            acercamiento = Math.max(

                .4,

                Math.min(

                    1.8,

                    acercamiento *
                    distanciaDedos() /
                    distanciaAnterior

                )

            );

        }

    };

    lienzo.onpointerup =
    lienzo.onpointercancel =
    lienzo.onlostpointercapture = e => {

        dedos.delete(e.pointerId);

    };

    lienzo.addEventListener("wheel", e => {

        e.preventDefault();

        acercamiento = Math.max(

            .4,

            Math.min(

                1.8,

                acercamiento *
                Math.exp(-e.deltaY * .001)

            )

        );

    }, { passive: false });

    lienzo.ondblclick = () => {

        giroX = .35;
        giroY = .5;
        acercamiento = 1;

    };

    actualizarResultados();

    animacionPiramide =
        requestAnimationFrame(dibujar);

}

    // NAVEGACIÓN INTERNA

    function seleccionarPanelPiramide(panel) {

        cancelAnimationFrame(animacionPiramide);

        if (observador)
            observador.disconnect();

        document.querySelectorAll(
            ".menu-piramides button"
        ).forEach(boton => {

            boton.classList.toggle(

                "activo",

                boton.dataset.piramidePanel === panel

            );

        });

        if (panel === "explorador") {

            abrirExploradorPiramides();

        } else if (panel === "teoria") {

    abrirTeoriaPiramides();

} else if (panel === "desarrollo") {

    abrirDesarrolloPiramide();

} else if (panel === "volumen") {

    abrirVolumenPiramide();

} else {

            const titulos = {

                teoria: "Teoría ilustrada",

                desarrollo: "Desarrollo plano",

                volumen: "Simulación de volumen",

                ejercicios: "Ejercicios de repaso"

            };

            visor.innerHTML = `

                <div class="panel-piramide-info">

                    <h2>${titulos[panel]}</h2>

                    <p>Sección en preparación.</p>

                </div>

            `;

        }

    }

    document.querySelectorAll(
        ".menu-piramides button"
    ).forEach(boton => {

        boton.onclick = () => {

            seleccionarPanelPiramide(
                boton.dataset.piramidePanel
            );

        };

    });

    // ABRIR EL MUNDO 07

    window.abrirPiramides = function() {

        document.getElementById(
            "temario"
        ).hidden = true;

        modulo.hidden = false;

        seleccionarPanelPiramide("explorador");

        window.scrollTo(0, 0);

    };

    document.getElementById(
        "volver-mapa-piramides"
    ).onclick = () => {

        cancelAnimationFrame(animacionPiramide);

        if (observador)
            observador.disconnect();

        modulo.hidden = true;

        document.getElementById(
            "temario"
        ).hidden = false;

        window.scrollTo(0, 0);

    };

})();
