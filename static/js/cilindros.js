
(() => {

    const modulo = document.getElementById("modulo-cilindros");
    const visor = document.getElementById("visor-cilindros");

    const mundos = {
        5: {
            titulo: "El planeta de los robots",
            tema: "Área del cilindro"
        },
        6: {
            titulo: "La aventura submarina",
            tema: "Volumen del cilindro"
        }
    };

    // ESTADO DEL EXPLORADOR

    let mundoActual = 5;

    let radio = 3;
    let altura = 6;
    let oblicuo = false;

    let mostrarMedidas = true;
    let mostrarOcultas = true;
    let mostrarSuperficie = true;

    let rotX = 0.4;
    let rotY = 0.5;
    let zoom = 1;

    let canvas;
    let ctx;
    let observador;
    let animacionCilindro = 0;

    // CONSTRUCCIÓN MATEMÁTICA DEL CILINDRO

    function generarAnillo(y, desplazamiento = 0) {

        return Array.from({ length: 96 }, (_, i) => {

            const angulo = i * 2 * Math.PI / 96;

            return [
                radio * Math.cos(angulo) + desplazamiento,
                y,
                radio * Math.sin(angulo)
            ];

        });

    }

    function rotar(p) {

        let [x, y, z] = p;

        [x, z] = [

            x * Math.cos(rotY) + z * Math.sin(rotY),

            -x * Math.sin(rotY) + z * Math.cos(rotY)

        ];

        [y, z] = [

            y * Math.cos(rotX) - z * Math.sin(rotX),

            y * Math.sin(rotX) + z * Math.cos(rotX)

        ];

        return [x, y, z];

    }

    // INTERFAZ DEL EXPLORADOR

    function abrirExploradorCilindros() {

        if (observador) observador.disconnect();

        visor.innerHTML = `

            <div class="cilindros-layout">

                <div class="panel-cilindro-3d">

                    <canvas id="canvas-cilindro"
                            class="canvas-cilindro">
                    </canvas>

                    <div class="ayuda-cilindro">

                        Arrastra para girar ·
                        Rueda o dos dedos para acercar ·
                        Doble clic para restablecer

                    </div>

                </div>

                <div class="panel-cilindro-info">

                    <h2>Explorador de cilindros</h2>

                    <div class="tipo-cilindro">

                        <button id="cilindro-recto">
                            Recto
                        </button>

                        <button id="cilindro-oblicuo">
                            Oblicuo
                        </button>

                    </div>

                    <div class="control-cilindro">

                        <label>
                            Radio de la base
                            <strong id="valor-radio"></strong>
                        </label>

                        <input type="range"
                               id="radio-cilindro"
                               min="1" max="10"
                               step="1">

                    </div>

                    <div class="control-cilindro">

                        <label>
                            Altura
                            <strong id="valor-altura"></strong>
                        </label>

                        <input type="range"
                               id="altura-cilindro"
                               min="1" max="15"
                               step="1">

                    </div>

                    <div class="opciones-cilindro">

                        <label>
                            <input type="checkbox"
                                   id="medidas-cilindro">
                            Medidas
                        </label>

                        <label>
                            <input type="checkbox"
                                   id="ocultas-cilindro">
                            Líneas ocultas
                        </label>

                        <label>
                            <input type="checkbox"
                                   id="superficie-cilindro">
                            Superficie
                        </label>

                    </div>

                    <div id="resultados-cilindro"></div>

                </div>

            </div>

        `;

        canvas = document.getElementById("canvas-cilindro");
        ctx = canvas.getContext("2d");

        document.getElementById("radio-cilindro").value =
            radio;

        document.getElementById("altura-cilindro").value =
            altura;

        document.getElementById("medidas-cilindro").checked =
            mostrarMedidas;

        document.getElementById("ocultas-cilindro").checked =
            mostrarOcultas;

        document.getElementById("superficie-cilindro").checked =
            mostrarSuperficie;

        activarControles();
        actualizarCilindro();

        observador = new ResizeObserver(dibujarCilindro);
        observador.observe(canvas);

    }

    // MOTOR TRIDIMENSIONAL

    function dibujarCilindro() {

        if (!canvas || !canvas.clientWidth) return;

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;

        const dpr = Math.min(
            window.devicePixelRatio || 1, 2
        );

        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const desplazamiento =
            oblicuo ? altura * 0.45 : 0;

        const inferior = generarAnillo(
            -altura / 2,
            -desplazamiento / 2
        ).map(rotar);

        const superior = generarAnillo(
            altura / 2,
            desplazamiento / 2
        ).map(rotar);

        const escala =
            Math.min(w, h) * .36 /
            Math.hypot(
                radio + desplazamiento / 2,
                altura / 2
            ) * zoom;

        const proyectar = p => [

            w / 2 + p[0] * escala,

            h / 2 - p[1] * escala

        ];

        function poligono(puntos, color) {

            ctx.beginPath();

            puntos.forEach((p, i) => {

                const [x, y] = proyectar(p);

                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);

            });

            ctx.closePath();

            if (color) {
                ctx.fillStyle = color;
                ctx.fill();
            }

        }

        function linea(p, q, color, ancho, punteada) {

            ctx.save();

            ctx.setLineDash(punteada ? [6, 5] : []);

            ctx.strokeStyle = color;
            ctx.lineWidth = ancho;

            ctx.beginPath();
            ctx.moveTo(...proyectar(p));
            ctx.lineTo(...proyectar(q));
            ctx.stroke();

            ctx.restore();

        }

        // SUPERFICIE CURVA Y BASES

        const caras = [

            {
                puntos: inferior,
                color: "#facc15"
            },

            {
                puntos: superior,
                color: "#fde047"
            },

            ...Array.from({ length: 96 }, (_, i) => {

                const j = (i + 1) % 96;

                const angulo =
                    i * 2 * Math.PI / 96;

                const luz =
                    45 + 17 * Math.cos(angulo + rotY);

                return {
                    puntos: [
                        inferior[i],
                        inferior[j],
                        superior[j],
                        superior[i]
                    ],

                    color:
                        `hsl(193, 82%, ${luz}%)`
                };

            })

        ];

        caras.sort((a, b) => {

            const za = a.puntos.reduce(
                (s, p) => s + p[2], 0
            ) / a.puntos.length;

            const zb = b.puntos.reduce(
                (s, p) => s + p[2], 0
            ) / b.puntos.length;

            return za - zb;

        });

        if (mostrarSuperficie) {

            caras.forEach(cara => {

                poligono(cara.puntos, cara.color);

            });

        }

        // VISIBILIDAD DE LOS CONTORNOS

        const normalSuperior = rotar([0, 1, 0]);

        const superiorVisible =
            normalSuperior[2] >= 0;

        function lateralVisible(i) {

            const angulo =
                (i + .5) * 2 * Math.PI / 96;

            const nx = Math.cos(angulo);
            const nz = Math.sin(angulo);

            const normal = rotar([

                nx,

                -desplazamiento / altura * nx,

                nz

            ]);

            return normal[2] >= 0;

        }

        // CONTORNOS OCULTOS Y VISIBLES

        [false, true].forEach(visible => {

            for (let i = 0; i < 96; i++) {

                const j = (i + 1) % 96;

                const lateral = lateralVisible(i);

                const verSuperior =
                    superiorVisible || lateral;

                const verInferior =
                    !superiorVisible || lateral;

                if (visible || mostrarOcultas) {

                    if (verSuperior === visible) {

                        linea(
                            superior[i],
                            superior[j],
                            visible ? "#164e63" : "#64748b",
                            visible ? 2 : 1.4,
                            !visible
                        );

                    }

                    if (verInferior === visible) {

                        linea(
                            inferior[i],
                            inferior[j],
                            visible ? "#164e63" : "#64748b",
                            visible ? 2 : 1.4,
                            !visible
                        );

                    }

                }

            }

        });

        // GENERATRICES DEL CONTORNO

        for (let i = 0; i < 96; i++) {

            const anterior = (i + 95) % 96;

            if (
                lateralVisible(i) !==
                lateralVisible(anterior)
            ) {

                linea(
                    inferior[i],
                    superior[i],
                    "#164e63",
                    2,
                    false
                );

            }

        }

        // MEDIDAS GEOMÉTRICAS

        if (mostrarMedidas) {

            const centroSuperior = rotar([
                desplazamiento / 2,
                altura / 2,
                0
            ]);

            const centroInferior = rotar([
                -desplazamiento / 2,
                -altura / 2,
                0
            ]);

            const pieAltura = rotar([
                desplazamiento / 2,
                -altura / 2,
                0
            ]);

            function medida(p, q, texto, color) {

                linea(p, q, color, 2.5, true);

                const a = proyectar(p);
                const b = proyectar(q);

                const x = (a[0] + b[0]) / 2;
                const y = (a[1] + b[1]) / 2;

                ctx.font = "bold 19px Cambria";
                ctx.textAlign = "center";

                ctx.strokeStyle = "white";
                ctx.lineWidth = 5;
                ctx.strokeText(texto, x + 10, y - 8);

                ctx.fillStyle = color;
                ctx.fillText(texto, x + 10, y - 8);

            }

            // RADIO

            medida(
                centroSuperior,
                superior[0],
                `r = ${radio}`,
                "#dc2626"
            );

            // ALTURA

            medida(
                centroSuperior,
                pieAltura,
                `h = ${altura}`,
                "#15803d"
            );

            // GENERATRIZ

            const g = Math.hypot(
                altura, desplazamiento
            );

            medida(
                inferior[24],
                superior[24],
                oblicuo
                    ? `g ≈ ${g.toFixed(2)}`
                    : `g = ${altura}`,
                "#7c3aed"
            );

            if (oblicuo) {

                linea(
                    centroInferior,
                    pieAltura,
                    "#15803d",
                    1.5,
                    true
                );

            }

        }

    }

    // RESULTADOS MATEMÁTICOS

    function actualizarCilindro() {

        document.getElementById("valor-radio")
            .textContent = `${radio} cm`;

        document.getElementById("valor-altura")
            .textContent = `${altura} cm`;

        document.getElementById("cilindro-recto")
            .classList.toggle("activo", !oblicuo);

        document.getElementById("cilindro-oblicuo")
            .classList.toggle("activo", oblicuo);

        function formula(titulo, expresion, resultado) {

            return `

                <div class="formula-cilindro">

                    <h3>${titulo}</h3>

                    <div class="expresion">
                        ${expresion}
                    </div>

                    <div class="resultado-cilindro">
                        ${resultado}
                    </div>

                </div>

            `;

        }

        const AB = radio ** 2;
        const AL = 2 * radio * altura;
        const AT = AL + 2 * AB;
        const V = AB * altura;

        let contenido = formula(

            "Área de la base",

            "A<sub>B</sub> = πr²",

            `${AB}π cm²`

        );

        if (mundoActual === 5) {

            if (!oblicuo) {

                contenido += formula(

                    "Área lateral",

                    "A<sub>L</sub> = 2πrh",

                    `${AL}π cm²`

                );

                contenido += formula(

                    "Área total",

                    "A<sub>T</sub> = 2πr(r + h)",

                    `${AT}π cm²`

                );

            } else {

                contenido += `

                    <div class="formula-cilindro">

                        Las fórmulas de área lateral
                        y total del cilindro recto
                        no se aplican directamente
                        al cilindro oblicuo.

                    </div>

                `;

            }

        } else {

            contenido += formula(

                "Volumen",

                "V = πr²h",

                `${V}π cm³`

            );

            contenido += formula(

                "Sustitución de valores",

                `V = π(${radio})²(${altura})`,

                `${V}π cm³`

            );

        }

        document.getElementById(
            "resultados-cilindro"
        ).innerHTML = contenido;

        dibujarCilindro();

    }

    // CONTROLES INTERACTIVOS

    function activarControles() {

        document.getElementById("radio-cilindro")
            .oninput = e => {

                radio = Number(e.target.value);
                actualizarCilindro();

            };

        document.getElementById("altura-cilindro")
            .oninput = e => {

                altura = Number(e.target.value);
                actualizarCilindro();

            };

        document.getElementById("cilindro-recto")
            .onclick = () => {

                oblicuo = false;
                actualizarCilindro();

            };

        document.getElementById("cilindro-oblicuo")
            .onclick = () => {

                oblicuo = true;
                actualizarCilindro();

            };

        document.getElementById("medidas-cilindro")
            .onchange = e => {

                mostrarMedidas = e.target.checked;
                dibujarCilindro();

            };

        document.getElementById("ocultas-cilindro")
            .onchange = e => {

                mostrarOcultas = e.target.checked;
                dibujarCilindro();

            };

        document.getElementById("superficie-cilindro")
            .onchange = e => {

                mostrarSuperficie = e.target.checked;
                dibujarCilindro();

            };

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

            if (e.pointerType === "mouse" && e.button !== 0)
                return;

            canvas.setPointerCapture(e.pointerId);

            dedos.set(e.pointerId, {
                x: e.clientX,
                y: e.clientY
            });

        };

        canvas.onpointermove = e => {

            if (!dedos.has(e.pointerId)) return;

            const anterior = dedos.get(e.pointerId);
            const distanciaAnterior = distancia();

            const dx = e.clientX - anterior.x;
            const dy = e.clientY - anterior.y;

            dedos.set(e.pointerId, {
                x: e.clientX,
                y: e.clientY
            });

            if (dedos.size === 1) {

                rotY += dx * .009;
                rotX += dy * .009;

            } else if (
                dedos.size === 2 &&
                distanciaAnterior > 0
            ) {

                zoom = Math.max(
                    .4,
                    Math.min(
                        3,
                        zoom * distancia() /
                        distanciaAnterior
                    )
                );

            }

            dibujarCilindro();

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

            dibujarCilindro();

        }, { passive: false });

        canvas.ondblclick = () => {

            rotX = .4;
            rotY = .5;
            zoom = 1;

            dibujarCilindro();

        };

    }

// TEORÍA ILUSTRADA DE CILINDROS

function abrirTeoriaCilindros() {

    // GENERADOR DE ILUSTRACIONES GEOMÉTRICAS

    function dibujo(tipo) {

        const dibujos = {

            recto: `
                <path d="M85 55 V205
                         A65 21 0 0 0 215 205
                         V55 Z"
                      fill="#38bdf8"/>

                <ellipse cx="150" cy="55"
                         rx="65" ry="21"
                         fill="#fde047"/>

                <path d="M85 205
                         A65 21 0 0 1 215 205"
                      fill="none"
                      stroke-dasharray="6 5"/>

                <path d="M150 55 H215"
                      stroke="#dc2626"
                      stroke-width="3"/>

                <circle cx="150" cy="55"
                        r="3" fill="#dc2626"/>

                <path d="M150 55 V205"
                      stroke="#15803d"
                      stroke-width="2.5"
                      stroke-dasharray="6 5"/>

                <path d="M230 55 V205"
                      stroke="#7c3aed"
                      stroke-width="2.5"/>

                <text x="180" y="45"
                      fill="#dc2626">r</text>

                <text x="159" y="135"
                      fill="#15803d">h</text>

                <text x="240" y="135"
                      fill="#7c3aed">g</text>
            `,

            oblicuo: `
                <path d="M135 55 L65 205
                         A65 21 0 0 0 195 205
                         L265 55 Z"
                      fill="#38bdf8"/>

                <ellipse cx="200" cy="55"
                         rx="65" ry="21"
                         fill="#fde047"/>

                <path d="M65 205
                         A65 21 0 0 1 195 205"
                      fill="none"
                      stroke-dasharray="6 5"/>

                <path d="M200 55 V205 H130"
                      stroke="#15803d"
                      stroke-width="2.5"
                      stroke-dasharray="6 5"
                      fill="none"/>

                <path d="M195 195 H190 V205"
                      stroke="#15803d"
                      fill="none"/>

                <path d="M200 55 H265"
                      stroke="#dc2626"
                      stroke-width="3"/>

                <path d="M270 55 L200 205"
                      stroke="#7c3aed"
                      stroke-width="3"/>

                <text x="230" y="45"
                      fill="#dc2626">r</text>

                <text x="207" y="135"
                      fill="#15803d">h</text>

                <text x="245" y="135"
                      fill="#7c3aed">g</text>
            `,

            base: `
                <circle cx="150" cy="130"
                        r="90"
                        fill="#fde047"/>

                <circle cx="150" cy="130"
                        r="4" fill="#dc2626"/>

                <path d="M150 130 H240"
                      stroke="#dc2626"
                      stroke-width="3"/>

                <text x="190" y="119"
                      fill="#dc2626">r</text>

                <text x="150" y="175"
                      text-anchor="middle"
                      fill="#a16207">Área basal</text>
            `,

            lateral: `
                <path d="M85 50 V205
                         A65 21 0 0 0 215 205
                         V50 Z"
                      fill="#22d3ee"/>

                <ellipse cx="150" cy="50"
                         rx="65" ry="21"
                         fill="#e2e8f0"/>

                <path d="M85 205
                         A65 21 0 0 1 215 205"
                      fill="none"
                      stroke-dasharray="6 5"/>

                <path d="M235 50 V205
                         M228 50 H242
                         M228 205 H242"
                      stroke="#15803d"
                      fill="none"
                      stroke-width="2"/>

                <text x="246" y="130"
                      fill="#15803d">h</text>

                <text x="150" y="130"
                      text-anchor="middle"
                      fill="#164e63">Área lateral</text>
            `,

            total: `
                <rect x="25" y="85"
                      width="250" height="90"
                      fill="#38bdf8"/>

                <circle cx="150" cy="45"
                        r="40" fill="#fde047"/>

                <circle cx="150" cy="215"
                        r="40" fill="#fde047"/>

                <text x="150" y="50"
                      text-anchor="middle"
                      fill="#a16207">Base</text>

                <text x="150" y="220"
                      text-anchor="middle"
                      fill="#a16207">Base</text>

                <text x="150" y="135"
                      text-anchor="middle"
                      fill="#164e63">2πr × h</text>
            `,

            volumen: `
                <path d="M85 45 V205
                         A65 21 0 0 0 215 205
                         V45 Z"
                      fill="#dbeafe"
                      fill-opacity=".4"/>

                <ellipse cx="150" cy="45"
                         rx="65" ry="21"
                         fill="#e0f2fe"/>

                <path d="M85 105 V205
                         A65 21 0 0 0 215 205
                         V105 Z"
                      fill="#0284c7"
                      fill-opacity=".75"/>

                <ellipse cx="150" cy="105"
                         rx="65" ry="21"
                         fill="#67e8f9"/>

                <path d="M85 205
                         A65 21 0 0 1 215 205"
                      fill="none"
                      stroke-dasharray="6 5"/>

                <path d="M235 45 V205
                         M228 45 H242
                         M228 205 H242"
                      stroke="#15803d"
                      fill="none"/>

                <text x="247" y="130"
                      fill="#15803d">h</text>

                <text x="150" y="165"
                      text-anchor="middle"
                      fill="white">V</text>

                <path d="M150 45 H215"
                      stroke="#dc2626"
                      stroke-width="3"/>

                <text x="185" y="35"
                      fill="#dc2626">r</text>
            `,

            revolucion: `
                <path d="M150 15 V245"
                      stroke="#dc2626"
                      stroke-width="2.5"
                      stroke-dasharray="6 5"/>

                <rect x="150" y="45"
                      width="75" height="165"
                      fill="#38bdf8"
                      fill-opacity=".65"/>

                <ellipse cx="150" cy="45"
                         rx="75" ry="23"
                         fill="none"
                         stroke-dasharray="6 5"/>

                <ellipse cx="150" cy="210"
                         rx="75" ry="23"
                         fill="none"
                         stroke-dasharray="6 5"/>

                <path d="M75 45 V210"
                      stroke-dasharray="6 5"
                      fill="none"/>

                <path d="M75 115
                         Q45 80 110 80"
                      stroke="#15803d"
                      stroke-width="3"
                      fill="none"/>

                <path d="M99 70 L110 80 L96 89"
                      stroke="#15803d"
                      stroke-width="3"
                      fill="none"/>

                <text x="180" y="35"
                      fill="#dc2626">r</text>

                <text x="235" y="130"
                      fill="#15803d">h</text>

                <text x="65" y="70"
                      fill="#15803d">360°</text>
            `

        };

        return `
            <div class="grafico-cilindro">

                <svg viewBox="0 0 300 270">

                    <g stroke="#164e63"
                       stroke-width="1.8"
                       stroke-linejoin="round">

                        ${dibujos[tipo]}

                    </g>

                </svg>

            </div>
        `;

    }

    function tarjeta(titulo, tipo, texto, formula = "") {

        return `
            <article class="tarjeta-cilindro">

                <h2>${titulo}</h2>

                ${dibujo(tipo)}

                <p>${texto}</p>

                ${formula ? `
                    <div class="formula-cilindro">

                        <div class="expresion">
                            ${formula}
                        </div>

                    </div>
                ` : ""}

            </article>
        `;

    }

    const clasificacion = `

        ${tarjeta(
            "Cilindro circular recto",
            "recto",
            "Sus generatrices son perpendiculares a las bases.",
            "g = h"
        )}

        ${tarjeta(
            "Cilindro circular oblicuo",
            "oblicuo",
            "Sus generatrices son oblicuas respecto a las bases.",
            "g > h"
        )}

        ${tarjeta(
            "Cilindro de revolución",
            "revolucion",
            "Se genera al girar una región rectangular 360° alrededor de uno de sus lados."
        )}

        ${tarjeta(
            "Área de la base",
            "base",
            "Las bases son regiones circulares congruentes y paralelas.",
            "A<sub>B</sub> = πr²"
        )}

    `;

    const areas = `

        ${tarjeta(
            "Área lateral",
            "lateral",
            "La superficie lateral del cilindro circular recto se desarrolla formando un rectángulo de longitud 2πr y altura h.",
            "A<sub>L</sub> = 2πrh"
        )}

        ${tarjeta(
            "Área total",
            "total",
            "Es la suma del área lateral y las áreas de las dos bases.",
            "A<sub>T</sub> = 2πrh + 2πr²"
        )}

    `;

    const volumenes = `

        ${tarjeta(
            "Área de la base",
            "base",
            "Primero calculamos el área de la región circular.",
            "A<sub>B</sub> = πr²"
        )}

        ${tarjeta(
            "Volumen del cilindro",
            "volumen",
            "Se obtiene multiplicando el área de la base por la altura perpendicular del cilindro.",
            "V = πr²h"
        )}

    `;

    visor.innerHTML = `

        <div class="teoria-cilindros">

            <article class="tarjeta-cilindro
                            introduccion-cilindros">

                <span class="etiqueta-cilindros">
                    CONCEPTOS FUNDAMENTALES
                </span>

                <h2>${mundoActual === 5
                    ? "Conociendo los cilindros"
                    : "Volumen del cilindro"}</h2>

                <p>

                    ${mundoActual === 5

                        ? "El cilindro posee dos bases circulares congruentes y paralelas, unidas por una superficie lateral curva."

                        : "El volumen representa el espacio que ocupa un sólido geométrico y se expresa en unidades cúbicas."

                    }

                </p>

                <div class="leyenda-cilindros">

                    <span style="color:#dc2626">
                        ● Radio (r)
                    </span>

                    <span style="color:#15803d">
                        ● Altura (h)
                    </span>

                    <span style="color:#7c3aed">
                        ● Generatriz (g)
                    </span>

                </div>

            </article>

            <div class="tarjetas-cilindros">

                ${mundoActual === 5
                    ? clasificacion + areas
                    : volumenes}

            </div>

            <div class="resumen-cilindros">

                <h2>Formulario</h2>

                <div class="formulario-cilindros">

                    ${mundoActual === 5 ? `

                        <div>
                            <p>Área basal</p>
                            <strong>πr²</strong>
                        </div>

                        <div>
                            <p>Área lateral</p>
                            <strong>2πrh</strong>
                        </div>

                        <div>
                            <p>Área total</p>
                            <strong>2πr(r + h)</strong>
                        </div>

                    ` : `

                        <div>
                            <p>Área basal</p>
                            <strong>πr²</strong>
                        </div>

                        <div>
                            <p>Volumen</p>
                            <strong>πr²h</strong>
                        </div>

                    `}

                </div>

                <button id="ir-explorador-cilindro">
                    Explorar cilindros en 3D →
                </button>

            </div>

            <div class="firma-cilindros">
                👑 Prof. Myking
            </div>

        </div>

    `;

    document.getElementById(
        "ir-explorador-cilindro"
    ).onclick = () => {

        seleccionarPanelCilindro("explorador");

        window.scrollTo(0, 0);

    };

}

// FORMACIÓN DEL CILINDRO POR REVOLUCIÓN

function abrirRevolucionCilindro() {

    visor.innerHTML = `

        <div class="cilindros-layout">

            <div class="panel-cilindro-3d">

                <canvas id="canvas-revolucion"
                        class="canvas-cilindro">
                </canvas>

                <div class="angulo-revolucion"
                     id="angulo-revolucion-valor">
                    0°
                </div>

                <div class="botones-cilindro">

                    <button id="iniciar-revolucion">
                        ▶ Iniciar revolución
                    </button>

                    <button id="pausar-revolucion">
                        ⏸ Pausar
                    </button>

                    <button id="reiniciar-revolucion">
                        ↻ Reiniciar
                    </button>

                </div>

                <div class="ayuda-cilindro">
                    Arrastra para cambiar la perspectiva
                </div>

            </div>

            <div class="panel-cilindro-info">

                <h2>Sólido de revolución</h2>

                <p>
                    Un cilindro circular recto se genera
                    al girar una región rectangular
                    alrededor de uno de sus lados.
                </p>

                <div class="control-cilindro">

                    <label>
                        Radio
                        <strong id="radio-revolucion-valor">
                            3 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="radio-revolucion"
                           min="1" max="10" value="3">

                </div>

                <div class="control-cilindro">

                    <label>
                        Altura
                        <strong id="altura-revolucion-valor">
                            6 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="altura-revolucion"
                           min="1" max="15" value="6">

                </div>

                <div class="control-cilindro">

                    <label>Ángulo de revolución</label>

                    <input type="range"
                           id="angulo-revolucion"
                           min="0" max="360" value="0">

                    <div class="escala-revolucion">

                        <span>0°</span>
                        <span>90°</span>
                        <span>180°</span>
                        <span>270°</span>
                        <span>360°</span>

                    </div>

                </div>

                <div class="leyenda-revolucion">

                    <span style="color:#dc2626">
                        ● Eje de rotación
                    </span>

                    <span style="color:#ca8a04">
                        ● Región generatriz
                    </span>

                    <span style="color:#0891b2">
                        ● Sólido generado
                    </span>

                </div>

                <div id="resultados-revolucion"></div>

            </div>

        </div>

    `;

    const lienzo = document.getElementById(
        "canvas-revolucion"
    );

    const c = lienzo.getContext("2d");

    let r = 3;
    let h = 6;

    let angulo = 0;
    let reproduciendo = false;

    let giroX = .35;
    let giroY = .45;
    let acercamiento = 1;

    let anterior = 0;

    const dedos = new Map();

    const controlAngulo = document.getElementById(
        "angulo-revolucion"
    );

    // ROTACIÓN TRIDIMENSIONAL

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

    function punto(grados, y) {

        const rad = grados * Math.PI / 180;

        return [
            r * Math.cos(rad),
            y,
            r * Math.sin(rad)
        ];

    }

    // MOTOR DE ANIMACIÓN

    function dibujar(tiempo) {

        if (!lienzo.isConnected || modulo.hidden)
            return;

        const dt = anterior
            ? Math.min((tiempo - anterior) / 1000, .05)
            : 0;

        anterior = tiempo;

        if (reproduciendo) {

            angulo = Math.min(
                360,
                angulo + dt * 75
            );

            if (angulo >= 360) {
                reproduciendo = false;
            }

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

        const escala =
            Math.min(w, alto) * .34 /
            Math.hypot(r, h / 2) *
            acercamiento;

        function proyectar(p) {

            const q = rotar(p);

            return [

                w / 2 + q[0] * escala,

                alto / 2 - q[1] * escala

            ];

        }

        function poligono(puntos, color, borde) {

            c.beginPath();

            puntos.forEach((p, i) => {

                const [x, y] = proyectar(p);

                if (i === 0) c.moveTo(x, y);
                else c.lineTo(x, y);

            });

            c.closePath();

            if (color) {

                c.fillStyle = color;
                c.fill();

            }

            if (borde) {

                c.strokeStyle = borde;
                c.lineWidth = 2;
                c.stroke();

            }

        }

        function linea(p, q, color, ancho, punteada) {

            c.save();

            c.setLineDash(punteada ? [6, 5] : []);

            c.strokeStyle = color;
            c.lineWidth = ancho;

            c.beginPath();
            c.moveTo(...proyectar(p));
            c.lineTo(...proyectar(q));
            c.stroke();

            c.restore();

        }

        function etiqueta(p, texto, color) {

            const [x, y] = proyectar(p);

            c.font = "bold 19px Cambria";
            c.textAlign = "center";

            c.lineWidth = 5;
            c.strokeStyle = "white";
            c.strokeText(texto, x + 10, y - 10);

            c.fillStyle = color;
            c.fillText(texto, x + 10, y - 10);

        }

        // TRAYECTORIA CIRCULAR

        for (let i = 0; i < 360; i += 6) {

            linea(
                punto(i, h / 2),
                punto(i + 6, h / 2),
                "#94a3b8",
                1.2,
                true
            );

            linea(
                punto(i, -h / 2),
                punto(i + 6, -h / 2),
                "#94a3b8",
                1.2,
                true
            );

        }

        // SUPERFICIE GENERADA POR EL GIRO

        const caras = [];

        const pasos = Math.max(
            1,
            Math.ceil(angulo / 4)
        );

        if (angulo > 0) {

            for (let i = 0; i < pasos; i++) {

                const a1 = angulo * i / pasos;
                const a2 = angulo * (i + 1) / pasos;

                const p1 = punto(a1, -h / 2);
                const p2 = punto(a2, -h / 2);

                const p3 = punto(a2, h / 2);
                const p4 = punto(a1, h / 2);

                caras.push({

                    puntos: [p1, p2, p3, p4],

                    color: "#0891b244"

                });

                caras.push({

                    puntos: [
                        [0, h / 2, 0],
                        p4,
                        p3
                    ],

                    color: "#67e8f955"

                });

                caras.push({

                    puntos: [
                        [0, -h / 2, 0],
                        p1,
                        p2
                    ],

                    color: "#67e8f955"

                });

            }

        }

        // RECTÁNGULO GENERATRIZ

        const rectangulo = [

            [0, -h / 2, 0],

            punto(angulo, -h / 2),

            punto(angulo, h / 2),

            [0, h / 2, 0]

        ];

        caras.push({

            puntos: rectangulo,

            color: "#fde047dd",

            borde: "#a16207"

        });

        // ORDENAR POR PROFUNDIDAD

        caras.forEach(cara => {

            cara.z = cara.puntos.reduce(
                (s, p) => s + rotar(p)[2], 0
            ) / cara.puntos.length;

        });

        caras.sort((a, b) => a.z - b.z);

        caras.forEach(cara => {

            poligono(
                cara.puntos,
                cara.color,
                cara.borde
            );

        });

        // CONTORNOS DEL SECTOR GENERADO

        const normalSuperior = rotar([0, 1, 0]);

        for (let i = 0; i < pasos; i++) {

            if (angulo === 0) break;

            const a1 = angulo * i / pasos;
            const a2 = angulo * (i + 1) / pasos;

            const medio =
                (a1 + a2) / 2 * Math.PI / 180;

            const normalLateral = rotar([
                Math.cos(medio),
                0,
                Math.sin(medio)
            ]);

            const visibleArriba =
                normalSuperior[2] >= 0 ||
                normalLateral[2] >= 0;

            const visibleAbajo =
                normalSuperior[2] <= 0 ||
                normalLateral[2] >= 0;

            linea(
                punto(a1, h / 2),
                punto(a2, h / 2),
                "#0e7490",
                1.6,
                !visibleArriba
            );

            linea(
                punto(a1, -h / 2),
                punto(a2, -h / 2),
                "#0e7490",
                1.6,
                !visibleAbajo
            );

        }

        // EJE DE REVOLUCIÓN

        linea(
            [0, -h / 2 - h * .18, 0],
            [0, h / 2 + h * .18, 0],
            "#dc2626",
            2.5,
            true
        );

        etiqueta(
            [0, h / 2 + h * .18, 0],
            "Eje de giro",
            "#dc2626"
        );

        // RADIO Y ALTURA DEL RECTÁNGULO

        linea(
            [0, h / 2, 0],
            punto(angulo, h / 2),
            "#dc2626",
            2.5,
            false
        );

        const extremo = punto(angulo, h / 2);

        etiqueta(
            [extremo[0] / 2, h / 2, extremo[2] / 2],
            `r = ${r}`,
            "#dc2626"
        );

        linea(
            punto(angulo, -h / 2),
            punto(angulo, h / 2),
            "#15803d",
            2.5,
            false
        );

        etiqueta(
            punto(angulo, 0),
            `h = ${h}`,
            "#15803d"
        );

        // INDICADORES DINÁMICOS

        controlAngulo.value = angulo;

        document.getElementById(
            "angulo-revolucion-valor"
        ).textContent = `${Math.round(angulo)}°`;

        animacionCilindro =
            requestAnimationFrame(dibujar);

    }

    // RESULTADOS MATEMÁTICOS

    function actualizarResultados() {

        document.getElementById(
            "radio-revolucion-valor"
        ).textContent = `${r} cm`;

        document.getElementById(
            "altura-revolucion-valor"
        ).textContent = `${h} cm`;

        document.getElementById(
            "resultados-revolucion"
        ).innerHTML = `

            <div class="formula-cilindro">

                <h3>Área del rectángulo generatriz</h3>

                <div class="expresion">
                    A = r · h
                </div>

                <div class="resultado-cilindro">
                    ${r * h} cm²
                </div>

            </div>

            <div class="formula-cilindro">

                <h3>Volumen del cilindro completo</h3>

                <div class="expresion">
                    V = πr²h
                </div>

                <div class="expresion">
                    V = π(${r})²(${h})
                </div>

                <div class="resultado-cilindro">
                    ${r * r * h}π cm³
                </div>

            </div>

        `;

    }

    // BOTONES DE REPRODUCCIÓN

    document.getElementById(
        "iniciar-revolucion"
    ).onclick = () => {

        if (angulo >= 360) angulo = 0;

        reproduciendo = true;

    };

    document.getElementById(
        "pausar-revolucion"
    ).onclick = () => {

        reproduciendo = false;

    };

    document.getElementById(
        "reiniciar-revolucion"
    ).onclick = () => {

        reproduciendo = false;
        angulo = 0;

    };

    controlAngulo.oninput = e => {

        reproduciendo = false;
        angulo = Number(e.target.value);

    };

    document.getElementById(
        "radio-revolucion"
    ).oninput = e => {

        r = Number(e.target.value);
        actualizarResultados();

    };

    document.getElementById(
        "altura-revolucion"
    ).oninput = e => {

        h = Number(e.target.value);
        actualizarResultados();

    };

    // ROTACIÓN Y ZOOM TÁCTIL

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

        const dx = e.clientX - p.x;
        const dy = e.clientY - p.y;

        dedos.set(e.pointerId, {
            x: e.clientX,
            y: e.clientY
        });

        if (dedos.size === 1) {

            giroY += dx * .009;
            giroX += dy * .009;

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

        giroX = .35;
        giroY = .45;
        acercamiento = 1;

    };

    actualizarResultados();

    animacionCilindro =
        requestAnimationFrame(dibujar);

}

// DESARROLLO PLANO DEL CILINDRO

function abrirDesarrolloCilindro() {

    visor.innerHTML = `

        <div class="cilindros-layout">

            <div class="panel-cilindro-3d">

                <canvas id="canvas-desarrollo-cilindro"
                        class="canvas-cilindro">
                </canvas>

                <div class="botones-cilindro">

                    <button id="desplegar-cilindro">
                        📐 Desplegar cilindro
                    </button>

                    <button id="pausar-desarrollo-cil">
                        ⏸ Pausar
                    </button>

                    <button id="reiniciar-desarrollo-cil">
                        ↻ Reiniciar
                    </button>

                </div>

                <div class="ayuda-cilindro">

                    Arrastra para girar ·
                    Rueda o dos dedos para acercar

                </div>

            </div>

            <div class="panel-cilindro-info">

                <h2>Desarrollo plano</h2>

                <p>
                    La superficie lateral se transforma
                    en un rectángulo y las bases
                    conservan su forma circular.
                </p>

                <div class="control-cilindro">

                    <label>
                        Radio de la base
                        <strong id="radio-desarrollo-valor">
                            3 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="radio-desarrollo-cil"
                           min="1" max="10" value="3">

                </div>

                <div class="control-cilindro">

                    <label>
                        Altura
                        <strong id="altura-desarrollo-valor">
                            6 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="altura-desarrollo-cil"
                           min="1" max="15" value="6">

                </div>

                <div class="leyenda-revolucion">

                    <span style="color:#ca8a04">
                        ● Bases circulares
                    </span>

                    <span style="color:#0891b2">
                        ● Superficie lateral
                    </span>

                </div>

                <div id="resultados-desarrollo-cil"></div>

            </div>

        </div>

    `;

    const lienzo = document.getElementById(
        "canvas-desarrollo-cilindro"
    );

    const c = lienzo.getContext("2d");

    let r = 3;
    let h = 6;

    let progreso = 0;
    let destino = 0;
    let pausado = false;

    let giroX = 0;
    let giroY = 0;
    let acercamiento = 1;

    let anterior = 0;

    const dedos = new Map();

    // SUPERFICIE DESENROLLABLE

    function puntoCurva(s, y, t) {

        const k = 1 - t;

        if (k < .00001) {

            return [s, y, 0];

        }

        const angulo = s * k / r;

        return [

            r / k * Math.sin(angulo),

            y,

            r / k * (1 - Math.cos(angulo))

        ];

    }

    // CONSTRUIR LAS DOS BASES

    function generarBase(signo, t) {

        const puntos = [];

        const apertura = t * Math.PI / 2;

        for (let i = 0; i < 96; i++) {

            const angulo = i * 2 * Math.PI / 96;

            const x = r * Math.sin(angulo);

            const z = r * (1 - Math.cos(angulo));

            puntos.push([

                x,

                signo * h / 2 +
                signo * z * Math.sin(apertura),

                z * Math.cos(apertura)

            ]);

        }

        return puntos;

    }

    function rotar(p, t) {

        let [x, y, z] = p;

        const ay = .65 * (1 - t) + giroY;
        const ax = -.35 * (1 - t) + giroX;

        [x, z] = [

            x * Math.cos(ay) + z * Math.sin(ay),

            -x * Math.sin(ay) + z * Math.cos(ay)

        ];

        [y, z] = [

            y * Math.cos(ax) - z * Math.sin(ax),

            y * Math.sin(ax) + z * Math.cos(ax)

        ];

        return [x, y, z];

    }

    // DIBUJAR LA ANIMACIÓN

    function dibujar(tiempo) {

        if (!lienzo.isConnected || modulo.hidden)
            return;

        const dt = anterior
            ? Math.min((tiempo - anterior) / 1000, .05)
            : 0;

        anterior = tiempo;

        if (!pausado) {

            progreso += Math.sign(destino - progreso) *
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

        const caras = [];

        const pasos = 96;

        // SUPERFICIE LATERAL

        for (let i = 0; i < pasos; i++) {

            const s1 =
                -Math.PI * r +
                i * 2 * Math.PI * r / pasos;

            const s2 =
                -Math.PI * r +
                (i + 1) * 2 * Math.PI * r / pasos;

            caras.push({

                puntos: [

                    puntoCurva(s1, -h / 2, t),

                    puntoCurva(s2, -h / 2, t),

                    puntoCurva(s2, h / 2, t),

                    puntoCurva(s1, h / 2, t)

                ],

                tipo: "lateral",

                color: `hsl(
                    193, 82%,
                    ${55 + 12 *
                    Math.cos(i * 2 * Math.PI / pasos) *
                    (1 - t)}%
                )`

            });

        }

        // BASE SUPERIOR E INFERIOR

        caras.push({

            puntos: generarBase(1, t),
            tipo: "base",
            color: "#fde047"

        });

        caras.push({

            puntos: generarBase(-1, t),
            tipo: "base",
            color: "#facc15"

        });

        caras.forEach(cara => {

            cara.puntos = cara.puntos.map(
                p => rotar(p, t)
            );

            cara.z = cara.puntos.reduce(
                (s, p) => s + p[2], 0
            ) / cara.puntos.length;

        });

        // CENTRAR LA FIGURA AUTOMÁTICAMENTE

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

            w * .80 / Math.max(maxX - minX, .01),

            alto * .76 / Math.max(maxY - minY, .01)

        ) * acercamiento;

        const proyectar = p => [

            w / 2 + (p[0] - cx) * escala,

            alto / 2 - (p[1] - cy) * escala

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

            if (cara.tipo === "base") {

                c.strokeStyle = "#a16207";
                c.lineWidth = 1.8;
                c.stroke();

            } else {

                // Evita pequeñas separaciones entre bandas.

                c.strokeStyle = cara.color;
                c.lineWidth = .8;
                c.stroke();

            }

        }

        caras.sort((a, b) => a.z - b.z);

        caras.forEach(poligono);

        // CONTORNOS DE LA SUPERFICIE

        function linea(puntos, color, punteada = false) {

            c.beginPath();

            puntos.forEach((p, i) => {

                const [x, y] = proyectar(
                    rotar(p, t)
                );

                if (i === 0) c.moveTo(x, y);
                else c.lineTo(x, y);

            });

            c.setLineDash(punteada ? [6, 5] : []);

            c.strokeStyle = color;
            c.lineWidth = 1.8;
            c.stroke();

            c.setLineDash([]);

        }

        for (const signo of [-1, 1]) {

            for (let i = 0; i < pasos; i++) {

                const s1 =
                    -Math.PI * r +
                    i * 2 * Math.PI * r / pasos;

                const s2 =
                    s1 + 2 * Math.PI * r / pasos;

                const medio = (s1 + s2) / 2;

                const theta = medio * (1 - t) / r;

                const normal = rotar([
                    Math.sin(theta),
                    0,
                    -Math.cos(theta)
                ], t);

                const normalBase = rotar([
                    0, signo, 0
                ], t);

                const oculta =
                    t < .001 &&
                    normal[2] < 0 &&
                    normalBase[2] < 0;

                linea([

                    puntoCurva(s1, signo * h / 2, t),

                    puntoCurva(s2, signo * h / 2, t)

                ], "#164e63", oculta);

            }

        }

        for (const s of [-Math.PI * r, Math.PI * r]) {

            linea([

                puntoCurva(s, -h / 2, t),

                puntoCurva(s, h / 2, t)

            ], "#164e63");

        }

        // MEDIDAS AL COMPLETAR EL DESARROLLO

        if (progreso > .98) {

            function etiqueta(p, texto, color) {

                const [x, y] = proyectar(rotar(p, t));

                c.font = "bold 20px Cambria";
                c.textAlign = "center";

                c.strokeStyle = "white";
                c.lineWidth = 4;
                c.strokeText(texto, x, y);

                c.fillStyle = color;
                c.fillText(texto, x, y);

            }

            etiqueta(
                [0, 0, 0],
                `2πr = ${2 * r}π`,
                "#164e63"
            );

            etiqueta(
                [0, h / 2 + r, 0],
                "Base",
                "#a16207"
            );

            etiqueta(
                [0, -h / 2 - r, 0],
                "Base",
                "#a16207"
            );

            etiqueta(
                [Math.PI * r + .6, 0, 0],
                `h = ${h}`,
                "#15803d"
            );

        }

        animacionCilindro =
            requestAnimationFrame(dibujar);

    }

    // RESULTADOS EXACTOS EN FUNCIÓN DE PI

    function actualizarDesarrollo() {

        document.getElementById(
            "radio-desarrollo-valor"
        ).textContent = `${r} cm`;

        document.getElementById(
            "altura-desarrollo-valor"
        ).textContent = `${h} cm`;

        document.getElementById(
            "resultados-desarrollo-cil"
        ).innerHTML = `

            <div class="formula-cilindro">

                <h3>Longitud de la superficie lateral</h3>

                <div class="expresion">
                    L = 2πr
                </div>

                <div class="resultado-cilindro">
                    ${2 * r}π cm
                </div>

            </div>

            <div class="formula-cilindro">

                <h3>Área de una base</h3>

                <div class="expresion">
                    A<sub>B</sub> = πr²
                </div>

                <div class="resultado-cilindro">
                    ${r * r}π cm²
                </div>

            </div>

            <div class="formula-cilindro">

                <h3>Área lateral</h3>

                <div class="expresion">
                    A<sub>L</sub> = 2πrh
                </div>

                <div class="expresion">
                    2π(${r})(${h})
                </div>

                <div class="resultado-cilindro">
                    ${2 * r * h}π cm²
                </div>

            </div>

            <div class="formula-cilindro">

                <h3>Área total</h3>

                <div class="expresion">
                    A<sub>T</sub> =
                    A<sub>L</sub> + 2A<sub>B</sub>
                </div>

                <div class="expresion">
                    ${2 * r * h}π + 2(${r * r}π)
                </div>

                <div class="resultado-cilindro">
                    ${2 * r * (r + h)}π cm²
                </div>

            </div>

        `;

    }

    // BOTONES DE ANIMACIÓN

    const boton = document.getElementById(
        "desplegar-cilindro"
    );

    boton.onclick = () => {

        destino = destino === 1 ? 0 : 1;

        boton.textContent = destino === 1
            ? "📐 Plegar cilindro"
            : "📐 Desplegar cilindro";

    };

    document.getElementById(
        "pausar-desarrollo-cil"
    ).onclick = e => {

        pausado = !pausado;

        e.target.textContent = pausado
            ? "▶ Continuar"
            : "⏸ Pausar";

    };

    document.getElementById(
        "reiniciar-desarrollo-cil"
    ).onclick = () => {

        progreso = 0;
        destino = 0;
        pausado = false;

        giroX = 0;
        giroY = 0;
        acercamiento = 1;

        boton.textContent = "📐 Desplegar cilindro";

        document.getElementById(
            "pausar-desarrollo-cil"
        ).textContent = "⏸ Pausar";

    };

    // CONTROLES DE DIMENSIONES

    document.getElementById(
        "radio-desarrollo-cil"
    ).oninput = e => {

        r = Number(e.target.value);
        actualizarDesarrollo();

    };

    document.getElementById(
        "altura-desarrollo-cil"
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

    animacionCilindro =
        requestAnimationFrame(dibujar);

}

// SIMULACIÓN DEL VOLUMEN DEL CILINDRO

function abrirVolumenCilindro() {

    visor.innerHTML = `

        <div class="cilindros-layout">

            <div class="panel-cilindro-3d">

                <canvas id="canvas-volumen-cilindro"
                        class="canvas-cilindro">
                </canvas>

                <div id="nivel-cilindro-valor"
                     class="angulo-revolucion">
                    0%
                </div>

                <div class="barra-volumen-cilindro">
                    <div id="progreso-volumen-cil"></div>
                </div>

                <div class="botones-cilindro">

                    <button id="llenar-cilindro">
                        💧 Llenar
                    </button>

                    <button id="pausar-volumen-cil">
                        ⏸ Pausar
                    </button>

                    <button id="vaciar-cilindro">
                        Vaciar
                    </button>

                </div>

                <div class="ayuda-cilindro">

                    Arrastra para girar ·
                    Rueda o dos dedos para acercar

                </div>

            </div>

            <div class="panel-cilindro-info">

                <h2>Laboratorio de volúmenes</h2>

                <p>
                    Experimenta con la capacidad
                    de un recipiente cilíndrico.
                </p>

                <div class="control-cilindro">

                    <label>
                        Radio de la base
                        <strong id="radio-volumen-cil-valor">
                            3 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="radio-volumen-cil"
                           min="1" max="10" value="3">

                </div>

                <div class="control-cilindro">

                    <label>
                        Altura del recipiente
                        <strong id="altura-volumen-cil-valor">
                            6 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="altura-volumen-cil"
                           min="1" max="15" value="6">

                </div>

                <div class="control-cilindro">

                    <label>Nivel de llenado</label>

                    <input type="range"
                           id="nivel-volumen-cil"
                           min="0" max="100" value="0">

                </div>

                <div id="resultados-volumen-cil"></div>

            </div>

        </div>

    `;

    const lienzo = document.getElementById(
        "canvas-volumen-cilindro"
    );

    const c = lienzo.getContext("2d");

    let r = 3;
    let h = 6;

    let nivel = 0;
    let destino = 0;

    let giroX = .35;
    let giroY = .45;
    let acercamiento = 1;

    let anterior = 0;

    const dedos = new Map();

    const controlNivel = document.getElementById(
        "nivel-volumen-cil"
    );

    // GEOMETRÍA DEL CILINDRO

    const segmentos = 96;

    function anillo(y) {

        return Array.from(
            { length: segmentos }, (_, i) => {

                const angulo =
                    i * 2 * Math.PI / segmentos;

                return [

                    r * Math.cos(angulo),

                    y,

                    r * Math.sin(angulo)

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

    // MOTOR DE ANIMACIÓN

    function dibujar(tiempo) {

        if (!lienzo.isConnected || modulo.hidden)
            return;

        const dt = anterior
            ? Math.min((tiempo - anterior) / 1000, .05)
            : 0;

        anterior = tiempo;

        const nivelAnterior = nivel;

        nivel += Math.sign(destino - nivel) *
            Math.min(
                Math.abs(destino - nivel),
                dt / 4
            );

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

        const escala =
            Math.min(w, alto) * .35 /
            Math.hypot(r, h / 2) *
            acercamiento;

        const base = anillo(-h / 2).map(rotar);

        const superior =
            anillo(h / 2).map(rotar);

        const agua =
            anillo(-h / 2 + h * nivel).map(rotar);

        const proyectar = p => [

            w / 2 + p[0] * escala,

            alto / 2 - p[1] * escala

        ];

        function poligono(puntos, relleno, borde) {

            c.beginPath();

            puntos.forEach((p, i) => {

                const [x, y] = proyectar(p);

                if (i === 0) c.moveTo(x, y);
                else c.lineTo(x, y);

            });

            c.closePath();

            if (relleno) {

                c.fillStyle = relleno;
                c.fill();

            }

            if (borde) {

                c.strokeStyle = borde;
                c.lineWidth = 1.5;
                c.stroke();

            }

        }

        function linea(p, q, color,
                       ancho, punteada = false) {

            c.save();

            c.setLineDash(punteada ? [6, 5] : []);

            c.strokeStyle = color;
            c.lineWidth = ancho;

            c.beginPath();
            c.moveTo(...proyectar(p));
            c.lineTo(...proyectar(q));
            c.stroke();

            c.restore();

        }

        // VISIBILIDAD DE LAS SUPERFICIES

        const normalSuperior = rotar([0, 1, 0]);

        const vistaSuperior =
            normalSuperior[2] >= 0;

        const laterales = Array.from(
            { length: segmentos }, (_, i) => {

                const j = (i + 1) % segmentos;

                const angulo =
                    (i + .5) * 2 * Math.PI / segmentos;

                const normal = rotar([

                    Math.cos(angulo),
                    0,
                    Math.sin(angulo)

                ]);

                return {

                    i,
                    j,

                    visible: normal[2] >= 0,

                    z: (base[i][2] + base[j][2]) / 2

                };

            }
        );

        // PAREDES POSTERIORES DEL RECIPIENTE

        laterales.forEach(({ i, j, visible }) => {

            if (!visible) {

                poligono([

                    base[i],
                    base[j],
                    superior[j],
                    superior[i]

                ], "#bae6fd33", null);

            }

        });

        // BASE DEL TANQUE

        poligono(base, "#bae6fd88", null);

        // VOLUMEN DEL LÍQUIDO

        if (nivel > .00001) {

            const carasAgua = [];

            laterales.forEach(({ i, j }) => {

                const angulo =
                    i * 2 * Math.PI / segmentos;

                const luz =
                    43 + 13 * Math.cos(angulo + giroY);

                carasAgua.push({

                    puntos: [

                        base[i],
                        base[j],
                        agua[j],
                        agua[i]

                    ],

                    color:
                        `hsl(199, 87%, ${luz}%)`

                });

            });

            carasAgua.push({

                puntos: agua,

                color: "#67e8f9"

            });

            carasAgua.push({

                puntos: base,

                color: "#0369a1"

            });

            carasAgua.forEach(cara => {

                cara.z = cara.puntos.reduce(
                    (s, p) => s + p[2], 0
                ) / cara.puntos.length;

            });

            carasAgua.sort((a, b) => a.z - b.z);

            carasAgua.forEach(cara => {

                poligono(
                    cara.puntos,
                    cara.color,
                    null
                );

            });

        }

        // PAREDES FRONTALES TRANSPARENTES

        laterales.forEach(({ i, j, visible }) => {

            if (visible) {

                poligono([

                    base[i],
                    base[j],
                    superior[j],
                    superior[i]

                ], "#ffffff22", null);

            }

        });

        // CONTORNOS VISIBLES Y OCULTOS

        [false, true].forEach(visible => {

            laterales.forEach(cara => {

                const { i, j } = cara;

                const arriba =
                    vistaSuperior || cara.visible;

                const abajo =
                    !vistaSuperior || cara.visible;

                if (arriba === visible) {

                    linea(
                        superior[i],
                        superior[j],
                        visible ? "#164e63" : "#94a3b8",
                        1.8,
                        !visible
                    );

                }

                if (abajo === visible) {

                    linea(
                        base[i],
                        base[j],
                        visible ? "#164e63" : "#94a3b8",
                        1.8,
                        !visible
                    );

                }

                if (nivel > .00001) {

                    if (
                        (vistaSuperior || cara.visible)
                        === visible
                    ) {

                        linea(
                            agua[i],
                            agua[j],
                            "#0369a1",
                            1.5,
                            !visible
                        );

                    }

                }

            });

        });

        // GENERATRICES DEL CONTORNO

        for (let i = 0; i < segmentos; i++) {

            const previo =
                (i + segmentos - 1) % segmentos;

            if (
                laterales[i].visible !==
                laterales[previo].visible
            ) {

                linea(
                    base[i],
                    superior[i],
                    "#164e63",
                    2
                );

            }

        }

        // ETIQUETAS MATEMÁTICAS

        function etiqueta(p, texto, color) {

            const [x, y] = proyectar(p);

            c.font = "bold 19px Cambria";
            c.textAlign = "center";

            c.strokeStyle = "white";
            c.lineWidth = 5;
            c.strokeText(texto, x + 10, y - 9);

            c.fillStyle = color;
            c.fillText(texto, x + 10, y - 9);

        }

        // RADIO

        linea(

            rotar([0, h / 2, 0]),

            rotar([r, h / 2, 0]),

            "#dc2626",

            2.5

        );

        etiqueta(

            rotar([r / 2, h / 2, 0]),

            `r = ${r}`,

            "#dc2626"

        );

        // ALTURA TOTAL

        linea(

            rotar([r * 1.2, -h / 2, 0]),

            rotar([r * 1.2, h / 2, 0]),

            "#15803d",

            2,

            true

        );

        etiqueta(

            rotar([r * 1.3, 0, 0]),

            `h = ${h}`,

            "#15803d"

        );

        // ALTURA DEL LÍQUIDO

        if (nivel > .01) {

            linea(

                rotar([-r * 1.2, -h / 2, 0]),

                rotar([
                    -r * 1.2,
                    -h / 2 + h * nivel,
                    0
                ]),

                "#0369a1",

                2.5,

                true

            );

            etiqueta(

                rotar([
                    -r * 1.3,
                    -h / 2 + h * nivel / 2,
                    0
                ]),

                `hL = ${(h * nivel).toFixed(2)}`,

                "#0369a1"

            );

        }

        if (nivel !== nivelAnterior) {

            actualizarVolumen();

        }

        animacionCilindro =
            requestAnimationFrame(dibujar);

    }

    // RESULTADOS MATEMÁTICOS

    function actualizarVolumen() {

        const AB = r * r;

        const capacidad = AB * h;

        const alturaLiquido = h * nivel;

        const volumenLiquido =
            capacidad * nivel;

        const porcentaje =
            Math.round(nivel * 100);

        const formato = n =>
            Number(n.toFixed(2));

        document.getElementById(
            "nivel-cilindro-valor"
        ).textContent = `${porcentaje}%`;

        document.getElementById(
            "progreso-volumen-cil"
        ).style.width = `${nivel * 100}%`;

        controlNivel.value = porcentaje;

        document.getElementById(
            "radio-volumen-cil-valor"
        ).textContent = `${r} cm`;

        document.getElementById(
            "altura-volumen-cil-valor"
        ).textContent = `${h} cm`;

        document.getElementById(
            "resultados-volumen-cil"
        ).innerHTML = `

            <div class="formula-cilindro">

                <h3>Área de la base</h3>

                <div class="expresion">
                    A<sub>B</sub> = πr²
                </div>

                <div class="resultado-cilindro">
                    ${AB}π cm²
                </div>

            </div>

            <div class="formula-cilindro">

                <h3>Capacidad total</h3>

                <div class="expresion">
                    V = πr²h
                </div>

                <div class="expresion">
                    π(${r})²(${h})
                </div>

                <div class="resultado-cilindro">
                    ${capacidad}π cm³
                </div>

                <p>
                    ≈ ${(capacidad * Math.PI).toFixed(2)}
                    cm³
                </p>

            </div>

            <div class="formula-cilindro
                        formula-agua-cilindro">

                <h3>Volumen del líquido</h3>

                <div class="expresion">
                    V<sub>L</sub> = πr²h<sub>L</sub>
                </div>

                <p>
                    Altura del líquido:
                    ${formato(alturaLiquido)} cm
                </p>

                <div class="resultado-cilindro">

                    ${Number.isInteger(volumenLiquido)
                        ? ""
                        : "≈ "}

                    ${formato(volumenLiquido)}π cm³

                </div>

                <p>

                    ≈ ${(volumenLiquido * Math.PI)
                        .toFixed(2)} cm³

                </p>

            </div>

        `;

    }

    // BOTONES DEL RECIPIENTE

    document.getElementById(
        "llenar-cilindro"
    ).onclick = () => {

        destino = 1;

    };

    document.getElementById(
        "vaciar-cilindro"
    ).onclick = () => {

        destino = 0;

    };

    document.getElementById(
        "pausar-volumen-cil"
    ).onclick = () => {

        destino = nivel;

    };

    controlNivel.oninput = e => {

        nivel = Number(e.target.value) / 100;

        destino = nivel;

        actualizarVolumen();

    };

    // CONTROLES DE DIMENSIONES

    document.getElementById(
        "radio-volumen-cil"
    ).oninput = e => {

        r = Number(e.target.value);

        actualizarVolumen();

    };

    document.getElementById(
        "altura-volumen-cil"
    ).oninput = e => {

        h = Number(e.target.value);

        actualizarVolumen();

    };

    // ROTACIÓN Y ZOOM TÁCTIL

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

        giroX = .35;

        giroY = .45;

        acercamiento = 1;

    };

    actualizarVolumen();

    animacionCilindro =
        requestAnimationFrame(dibujar);

}

    // NAVEGACIÓN INTERNA

    function seleccionarPanelCilindro(panel) {

        cancelAnimationFrame(animacionCilindro);

        if (observador) observador.disconnect();

        document.querySelectorAll(".menu-cilindros button")
            .forEach(boton => {

                boton.classList.toggle(
                    "activo",
                    boton.dataset.cilindroPanel === panel
                );

            });

        if (panel === "explorador") {

            abrirExploradorCilindros();

        } else if (panel === "teoria") {

    abrirTeoriaCilindros();

} else if (panel === "revolucion") {

    abrirRevolucionCilindro();

} else if (
    panel === "simulacion" && mundoActual === 5
) {

    abrirDesarrolloCilindro();

} else if (
    panel === "simulacion" && mundoActual === 6
) {

    abrirVolumenCilindro();

} else {

            const titulos = {

                teoria: "Teoría visual",

                revolucion: "Formación por revolución",

                simulacion: mundoActual === 5
                    ? "Desarrollo plano"
                    : "Simulación de volumen",

                ejercicios: "Ejercicios de repaso"

            };

            visor.innerHTML = `

                <div class="panel-cilindro-info">

                    <h2>${titulos[panel]}</h2>

                    <p>Sección en preparación.</p>

                </div>

            `;

        }

    }

    document.querySelectorAll(".menu-cilindros button")
        .forEach(boton => {

            boton.onclick = () => {

                seleccionarPanelCilindro(
                    boton.dataset.cilindroPanel
                );

            };

        });

    // ABRIR LOS MUNDOS 05 Y 06

    window.abrirCilindros = function(numero) {

        mundoActual = numero;

        modulo.dataset.mundo = numero;

        oblicuo = false;

        document.getElementById("numero-mundo-cilindros")
            .textContent = `MUNDO 0${numero}`;

        document.getElementById("titulo-mundo-cilindros")
            .textContent = mundos[numero].titulo;

        document.getElementById("tema-mundo-cilindros")
            .textContent = mundos[numero].tema;

        document.querySelector(
            '[data-cilindro-panel="simulacion"]'
        ).textContent = numero === 5
            ? "📐 Desarrollo plano"
            : "💧 Simulación de volumen";

        document.getElementById("temario").hidden = true;

        modulo.hidden = false;

        seleccionarPanelCilindro("explorador");

        window.scrollTo(0, 0);

    };

    document.getElementById("volver-mapa-cilindros")
        .onclick = () => {

            cancelAnimationFrame(animacionCilindro);

            if (observador) observador.disconnect();

            modulo.hidden = true;

            document.getElementById("temario")
                .hidden = false;

            window.scrollTo(0, 0);

        };

})();
