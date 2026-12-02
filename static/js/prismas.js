
(() => {

    const modulo = document.getElementById("modulo-prismas");
    const visor = document.getElementById("visor-prismas");

    const mundosPrisma = {
        2: {
            titulo: "La ciudad perdida",
            tema: "Prismas y clasificación"
        },
        3: {
            titulo: "Los grandes constructores",
            tema: "Área del prisma"
        },
        4: {
            titulo: "La fábrica misteriosa",
            tema: "Volumen del prisma"
        }
    };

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

    let mundoActual = 2;
    let lados = 4;
    let arista = 4;
    let altura = 6;
    let oblicuo = false;
    let irregular = false;

    let rotX = 0.45;
    let rotY = 0.6;
    let zoom = 1;

    let verVertices = true;
    let verAristas = true;
    let verCaras = true;

    let canvas;
    let ctx;
    let observador;

    // CONSTRUCCIÓN MATEMÁTICA DEL PRISMA

    function generarBase() {

        const radio =
            arista / (2 * Math.sin(Math.PI / lados));

        return Array.from({ length: lados }, (_, i) => {

            const angulo =
                i * 2 * Math.PI / lados;

            const factor = irregular
                ? 1 + 0.22 * Math.cos(i * 2.4)
                : 1;

            return [
                radio * Math.cos(angulo) * factor,
                0,
                radio * Math.sin(angulo) * factor
            ];

        });

    }

    function generarPrisma() {

        const base = generarBase();

        const inferior = base.map(([x, y, z]) =>
            [x, -altura / 2, z]
        );

        const superior = base.map(([x, y, z]) =>
            [
                x + (oblicuo ? altura * 0.45 : 0),
                altura / 2,
                z
            ]
        );

        const puntos = [...inferior, ...superior];

        const caras = [

            Array.from(
                { length: lados },
                (_, i) => i
            ),

            Array.from(
                { length: lados },
                (_, i) => i + lados
            ),

            ...Array.from(
                { length: lados },
                (_, i) => [

                    i,
                    (i + 1) % lados,
                    (i + 1) % lados + lados,
                    i + lados

                ]
            )

        ];

        return { puntos, caras };

    }

    // CÁLCULOS GEOMÉTRICOS

    function calcularPrisma() {

        const base = generarBase();

        let perimetro = 0;
        let areaBase = 0;
        let areaLateral = 0;

        const desplazamiento =
            oblicuo ? altura * 0.45 : 0;

        for (let i = 0; i < lados; i++) {

            const p = base[i];
            const q = base[(i + 1) % lados];

            const dx = q[0] - p[0];
            const dz = q[2] - p[2];

            perimetro += Math.hypot(dx, dz);

            areaBase +=
                p[0] * q[2] - q[0] * p[2];

            areaLateral += Math.hypot(
                dz * altura,
                dz * desplazamiento,
                dx * altura
            );

        }

        areaBase = Math.abs(areaBase) / 2;

        return {

            perimetro,
            areaBase,
            areaLateral,

            areaTotal:
                areaLateral + 2 * areaBase,

            volumen:
                areaBase * altura,

            apotema: irregular
                ? null
                : arista / (2 * Math.tan(Math.PI / lados))

        };

    }

    // INTERFAZ DEL EXPLORADOR

    function abrirExploradorPrismas() {

        if (observador) observador.disconnect();

        const permitirClasificacion =
            mundoActual === 2;

        visor.innerHTML = `

            <div class="prismas-layout">

                <div class="panel-prisma-3d">

                    <canvas id="canvas-prisma"></canvas>

                    <div class="ayuda-prisma">
                        Arrastra para girar ·
                        Rueda o dos dedos para acercar
                        · Doble clic para restablecer
                    </div>

                </div>

                <div class="panel-prisma-info">

                    <h2>Explorador de prismas</h2>

                    <div class="control-prisma">

                        <label>Polígono de la base</label>

                        <select id="lados-prisma">

                            ${Object.entries(nombres)
                                .map(([n, nombre]) => `

                                    <option value="${n}">
                                        Prisma ${nombre.toLowerCase()}
                                    </option>

                                `).join("")}

                        </select>

                    </div>

                    ${permitirClasificacion ? `

                        <div class="tipo-prisma">

                            <button id="prisma-recto">
                                Recto
                            </button>

                            <button id="prisma-oblicuo">
                                Oblicuo
                            </button>

                            <button id="prisma-regular">
                                Base regular
                            </button>

                            <button id="prisma-irregular">
                                Base irregular
                            </button>

                        </div>

                    ` : ""}

                    <div class="control-prisma">

                        <label>
                            Lado de referencia
                            <strong id="valor-lado-prisma">
                            </strong>
                        </label>

                        <input type="range"
                               id="arista-prisma"
                               min="1"
                               max="10"
                               step="1">

                    </div>

                    <div class="control-prisma">

                        <label>
                            Altura
                            <strong id="valor-altura-prisma">
                            </strong>
                        </label>

                        <input type="range"
                               id="altura-prisma"
                               min="1"
                               max="12"
                               step="1">

                    </div>

                    <div class="opciones-prisma">

                        <label>
                            <input type="checkbox"
                                   id="vertices-prisma">
                            Vértices
                        </label>

                        <label>
                            <input type="checkbox"
                                   id="aristas-prisma">
                            Aristas
                        </label>

                        <label>
                            <input type="checkbox"
                                   id="caras-prisma">
                            Caras
                        </label>

                    </div>

                    <div id="resultados-prisma"></div>

                </div>

            </div>

        `;

        canvas = document.getElementById("canvas-prisma");
        ctx = canvas.getContext("2d");

        document.getElementById("lados-prisma").value =
            lados;

        document.getElementById("arista-prisma").value =
            arista;

        document.getElementById("altura-prisma").value =
            altura;

        document.getElementById("vertices-prisma").checked =
            verVertices;

        document.getElementById("aristas-prisma").checked =
            verAristas;

        document.getElementById("caras-prisma").checked =
            verCaras;

        activarControlesPrisma();
        actualizarPrisma();

        observador = new ResizeObserver(dibujarPrisma);
        observador.observe(canvas);

    }

    // ROTACIÓN ESPACIAL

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

    // DIBUJAR EL PRISMA

    function dibujarPrisma() {

        if (!canvas || !canvas.clientWidth) return;

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;

        const dpr = Math.min(
            window.devicePixelRatio || 1, 2
        );

        canvas.width = w * dpr;
        canvas.height = h * dpr;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const modelo = generarPrisma();

        const desplazamiento =
            oblicuo ? altura * 0.225 : 0;

        const puntos = modelo.puntos.map(p =>
            rotar([p[0] - desplazamiento, p[1], p[2]])
        );

        const radio = Math.max(
            ...modelo.puntos.map(p =>
                Math.hypot(
                    p[0] - desplazamiento,
                    p[1],
                    p[2]
                )
            )
        );

        const escala =
            Math.min(w, h) * 0.38 /
            Math.max(radio, 0.01) * zoom;

        const proyectar = p => [

            w / 2 + p[0] * escala,
            h / 2 - p[1] * escala

        ];

                const centroModelo = puntos.reduce(
            (acc, p) => [
                acc[0] + p[0],
                acc[1] + p[1],
                acc[2] + p[2]
            ],
            [0, 0, 0]
        ).map(v => v / puntos.length);

        const caras = modelo.caras
            .map((cara, indice) => {

                const centroCara = cara.reduce(
                    (acc, id) => [
                        acc[0] + puntos[id][0],
                        acc[1] + puntos[id][1],
                        acc[2] + puntos[id][2]
                    ],
                    [0, 0, 0]
                ).map(v => v / cara.length);

                const p0 = puntos[cara[0]];
                const p1 = puntos[cara[1]];
                const p2 = puntos[cara[2]];

                let u = [
                    p1[0] - p0[0],
                    p1[1] - p0[1],
                    p1[2] - p0[2]
                ];

                let v = [
                    p2[0] - p0[0],
                    p2[1] - p0[1],
                    p2[2] - p0[2]
                ];

                let normal = [
                    u[1] * v[2] - u[2] * v[1],
                    u[2] * v[0] - u[0] * v[2],
                    u[0] * v[1] - u[1] * v[0]
                ];

                const haciaFuera =
                    (centroCara[0] - centroModelo[0]) * normal[0] +
                    (centroCara[1] - centroModelo[1]) * normal[1] +
                    (centroCara[2] - centroModelo[2]) * normal[2];

                if (haciaFuera < 0) {
                    normal = normal.map(n => -n);
                }

                const frente = normal[2] > 0;

                return {
                    cara,
                    indice,
                    frente,
                    profundidad: cara.reduce(
                        (s, j) => s + puntos[j][2], 0
                    ) / cara.length
                };

            })
            .sort((a, b) =>
                a.profundidad - b.profundidad
            );

        // DIBUJAR LAS CARAS
        caras.forEach(({ cara, indice, frente }) => {

            ctx.beginPath();

            cara.forEach((id, i) => {
                const [x, y] = proyectar(puntos[id]);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });

            ctx.closePath();

            if (verCaras) {
                ctx.fillStyle = indice < 2
                    ? (frente ? "#ffcf35" : "#f6dfa0")
                    : (frente
                        ? `hsl(${190 + indice * 20}, 72%, 56%)`
                        : `hsl(${190 + indice * 20}, 35%, 72%)`);

                ctx.fill();
            }

        });

        // CONSTRUIR ARISTAS ÚNICAS Y DECIDIR SI SON VISIBLES U OCULTAS
        const mapaAristas = new Map();

        caras.forEach(({ cara, frente }) => {

            for (let i = 0; i < cara.length; i++) {

                const a = cara[i];
                const b = cara[(i + 1) % cara.length];

                const key = a < b ? `${a}-${b}` : `${b}-${a}`;

                if (!mapaAristas.has(key)) {
                    mapaAristas.set(key, {
                        a,
                        b,
                        visible: false
                    });
                }

                if (frente) {
                    mapaAristas.get(key).visible = true;
                }

            }

        });

        // ARISTAS OCULTAS: PUNTEADAS
        if (verAristas) {

            ctx.save();
            ctx.setLineDash([7, 6]);
            ctx.strokeStyle = "#4b6584";
            ctx.lineWidth = 1.6;

            mapaAristas.forEach(({ a, b, visible }) => {

                if (visible) return;

                const [x1, y1] = proyectar(puntos[a]);
                const [x2, y2] = proyectar(puntos[b]);

                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();

            });

            ctx.restore();

            // ARISTAS VISIBLES: CONTINUAS
            ctx.save();
            ctx.setLineDash([]);
            ctx.strokeStyle = "#17496d";
            ctx.lineWidth = 2.2;

            mapaAristas.forEach(({ a, b, visible }) => {

                if (!visible) return;

                const [x1, y1] = proyectar(puntos[a]);
                const [x2, y2] = proyectar(puntos[b]);

                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();

            });

            ctx.restore();
        }

        // VÉRTICES
        if (verVertices) {

            const verticesVisibles = new Set();

            mapaAristas.forEach(({ a, b, visible }) => {
                if (visible) {
                    verticesVisibles.add(a);
                    verticesVisibles.add(b);
                }
            });

            puntos.forEach((p, i) => {

                const [x, y] = proyectar(p);

                ctx.beginPath();
                ctx.arc(
                    x,
                    y,
                    verticesVisibles.has(i) ? 4.5 : 3.4,
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle = verticesVisibles.has(i)
                    ? "#ef4444"
                    : "#fca5a5";

                ctx.fill();

                ctx.strokeStyle = "white";
                ctx.lineWidth = 1.4;
                ctx.stroke();

            });

        }

    }

    // RESULTADOS SEGÚN EL MUNDO

    function actualizarPrisma() {

        document.getElementById("valor-lado-prisma")
            .textContent = `${arista} cm`;

        document.getElementById("valor-altura-prisma")
            .textContent = `${altura} cm`;

        const resultados =
            document.getElementById("resultados-prisma");

        const datos = calcularPrisma();

        function formula(titulo, expresion, resultado) {

            return `

                <div class="formula-prisma">

                    <h3>${titulo}</h3>

                    <div class="expresion">
                        ${expresion}
                    </div>

                    <div class="resultado-prisma">
                        ${resultado}
                    </div>

                </div>

            `;

        }

        if (mundoActual === 2) {

            resultados.innerHTML = `

                <div class="datos-prisma">

                    <div>
                        <strong>${lados + 2}</strong>
                        <span>Caras</span>
                    </div>

                    <div>
                        <strong>${2 * lados}</strong>
                        <span>Vértices</span>
                    </div>

                    <div>
                        <strong>${3 * lados}</strong>
                        <span>Aristas</span>
                    </div>

                </div>

                <div class="formula-prisma">

                    <h3>Clasificación</h3>

                    <div class="expresion">

                        Prisma ${nombres[lados].toLowerCase()}
                        ${oblicuo ? "oblicuo" : "recto"}

                    </div>

                    <p style="margin-top:12px">

                        Base ${irregular
                            ? "irregular"
                            : "regular"}

                    </p>

                </div>

                <div class="formula-prisma">

                    <h3>Elementos</h3>

                    <p>2 bases congruentes y paralelas</p>

                    <p style="margin-top:10px">
                        ${lados} caras laterales
                    </p>

                </div>

            `;

        }

        if (mundoActual === 3) {

            resultados.innerHTML =

                formula(
                    "Área de la base",
                    `A<sub>B</sub> =
                    <span class="fraccion">
                        <span>P<sub>B</sub> · ap</span>
                        <span>2</span>
                    </span>`,
                    `≈ ${datos.areaBase.toFixed(2)} cm²`
                )

                +

                formula(
                    "Área lateral",
                    "A<sub>L</sub> = P<sub>B</sub> · h",
                    `≈ ${datos.areaLateral.toFixed(2)} cm²`
                )

                +

                formula(
                    "Área total",
                    "A<sub>T</sub> = A<sub>L</sub> + 2A<sub>B</sub>",
                    `≈ ${datos.areaTotal.toFixed(2)} cm²`
                );

        }

        if (mundoActual === 4) {

            resultados.innerHTML =

                formula(
                    "Área de la base",
                    "A<sub>B</sub>",
                    `≈ ${datos.areaBase.toFixed(2)} cm²`
                )

                +

                formula(
                    "Volumen del prisma",
                    "V = A<sub>B</sub> · h",
                    `≈ ${datos.volumen.toFixed(2)} cm³`
                );

        }

        const estados = {

            "prisma-recto": !oblicuo,
            "prisma-oblicuo": oblicuo,
            "prisma-regular": !irregular,
            "prisma-irregular": irregular

        };

        Object.entries(estados).forEach(([id, estado]) => {

            const boton = document.getElementById(id);

            if (boton) {
                boton.classList.toggle("activo", estado);
            }

        });

        dibujarPrisma();

    }

    // CONTROLES INTERACTIVOS

    function activarControlesPrisma() {

        document.getElementById("lados-prisma")
            .onchange = e => {

                lados = Number(e.target.value);
                actualizarPrisma();

            };

        document.getElementById("arista-prisma")
            .oninput = e => {

                arista = Number(e.target.value);
                actualizarPrisma();

            };

        document.getElementById("altura-prisma")
            .oninput = e => {

                altura = Number(e.target.value);
                actualizarPrisma();

            };

        const acciones = {

            "prisma-recto": () => oblicuo = false,
            "prisma-oblicuo": () => oblicuo = true,
            "prisma-regular": () => irregular = false,
            "prisma-irregular": () => irregular = true

        };

        Object.entries(acciones).forEach(([id, accion]) => {

            const boton = document.getElementById(id);

            if (boton) {

                boton.onclick = () => {

                    accion();
                    actualizarPrisma();

                };

            }

        });

        document.getElementById("vertices-prisma")
            .onchange = e => {

                verVertices = e.target.checked;
                dibujarPrisma();

            };

        document.getElementById("aristas-prisma")
            .onchange = e => {

                verAristas = e.target.checked;
                dibujarPrisma();

            };

        document.getElementById("caras-prisma")
            .onchange = e => {

                verCaras = e.target.checked;
                dibujarPrisma();

            };

        // MOUSE Y PANTALLA TÁCTIL

        const dedos = new Map();

        const limitarZoom = v =>
            Math.max(.4, Math.min(3, v));

        function distanciaDedos() {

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
            const distanciaAnterior = distanciaDedos();

            const dx = e.clientX - anterior.x;
            const dy = e.clientY - anterior.y;

            dedos.set(e.pointerId, {

                x: e.clientX,
                y: e.clientY

            });

            if (dedos.size === 1) {

                rotY += dx * .009;
                rotX += dy * .009;

            } else if (dedos.size === 2 &&
                       distanciaAnterior > 0) {

                zoom = limitarZoom(
                    zoom * distanciaDedos() /
                    distanciaAnterior
                );

            }

            dibujarPrisma();

        };

        canvas.onpointerup =
        canvas.onpointercancel =
        canvas.onlostpointercapture = e => {

            dedos.delete(e.pointerId);

        };

        canvas.addEventListener("wheel", e => {

            e.preventDefault();

            zoom = limitarZoom(
                zoom * Math.exp(-e.deltaY * .001)
            );

            dibujarPrisma();

        }, { passive: false });

        canvas.ondblclick = () => {

            rotX = .45;
            rotY = .6;
            zoom = 1;

            dibujarPrisma();

        };

    }

function abrirTeoriaPrismas() {

    const contenidos = {

        2: `
            <div class="tarjeta-prisma-teoria">
                <h2>¿Qué es un prisma?</h2>
                <p>Es un poliedro que posee dos bases
                poligonales congruentes y paralelas,
                y caras laterales que son paralelogramos.</p>
            </div>

            <div class="cuadricula-teoria-prisma">

                <article class="tarjeta-prisma-teoria">
                    <h2>Prisma recto</h2>
                    <p>Sus aristas laterales son
                    perpendiculares a las bases.</p>
                    <button data-tipo="recto">
                        Explorar en 3D
                    </button>
                </article>

                <article class="tarjeta-prisma-teoria">
                    <h2>Prisma oblicuo</h2>
                    <p>Sus aristas laterales no son
                    perpendiculares a las bases.</p>
                    <button data-tipo="oblicuo">
                        Explorar en 3D
                    </button>
                </article>

                <article class="tarjeta-prisma-teoria">
                    <h2>Prisma regular</h2>
                    <p>Es un prisma recto cuyas bases
                    son polígonos regulares.</p>
                    <button data-tipo="regular">
                        Explorar en 3D
                    </button>
                </article>

                <article class="tarjeta-prisma-teoria">
                    <h2>Prisma de base irregular</h2>
                    <p>Sus bases son polígonos
                    irregulares.</p>
                    <button data-tipo="irregular">
                        Explorar en 3D
                    </button>
                </article>

            </div>

            <div class="tarjeta-prisma-teoria">

                <h2>Clasificación según su base</h2>

                <table class="tabla-prismas">
                    <thead>
                        <tr>
                            <th>Prisma</th>
                            <th>Caras</th>
                            <th>Vértices</th>
                            <th>Aristas</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${Object.entries(nombres)
                            .map(([n, nombre]) => `
                            <tr>
                                <td>${nombre}</td>
                                <td>${Number(n) + 2}</td>
                                <td>${Number(n) * 2}</td>
                                <td>${Number(n) * 3}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>

            </div>
        `,

        3: `
            <div class="tarjeta-prisma-teoria">

                <h2>Áreas de un prisma recto</h2>

                <p>El área total está formada por
                las dos bases y todas las caras laterales.</p>

            </div>

            <div class="cuadricula-teoria-prisma">

                <article class="tarjeta-prisma-teoria">

                    <h2>Área de la base</h2>

                    <p>Para una base poligonal regular:</p>

                    <div class="formula-grande-prisma">

                        A<sub>B</sub> =
                        <span class="fraccion">
                            <span>P<sub>B</sub> · ap</span>
                            <span>2</span>
                        </span>

                    </div>

                    <p>P<sub>B</sub>: Perímetro de la base</p>
                    <p>ap: Apotema de la base</p>

                </article>

                <article class="tarjeta-prisma-teoria">

                    <h2>Área lateral</h2>

                    <div class="formula-grande-prisma">
                        A<sub>L</sub> = P<sub>B</sub> · h
                    </div>

                    <p>h: Altura del prisma recto</p>

                </article>

                <article class="tarjeta-prisma-teoria">

                    <h2>Área total</h2>

                    <div class="formula-grande-prisma">
                        A<sub>T</sub> =
                        A<sub>L</sub> + 2A<sub>B</sub>
                    </div>

                    <p>Sumamos el área lateral y
                    las áreas de las dos bases.</p>

                </article>

            </div>
        `,

        4: `
            <div class="tarjeta-prisma-teoria">

                <h2>Volumen de un prisma</h2>

                <p>Es la cantidad de espacio que ocupa
                el sólido geométrico.</p>

                <div class="formula-grande-prisma">
                    V = A<sub>B</sub> · h
                </div>

                <p>A<sub>B</sub>: Área de la base</p>
                <p>h: Altura perpendicular</p>

            </div>

            <div class="cuadricula-teoria-prisma">

                <article class="tarjeta-prisma-teoria">

                    <h2>Cubo</h2>

                    <div class="formula-grande-prisma">
                        V = a³
                    </div>

                    <p>Área total</p>

                    <div class="formula-grande-prisma">
                        A<sub>T</sub> = 6a²
                    </div>

                    <p>Diagonal del cubo</p>

                    <div class="formula-grande-prisma">
                        D = a√3
                    </div>

                </article>

                <article class="tarjeta-prisma-teoria">

                    <h2>Paralelepípedo rectangular</h2>

                    <div class="formula-grande-prisma">
                        V = a · b · c
                    </div>

                    <p>Área total</p>

                    <div class="formula-grande-prisma">
                        A<sub>T</sub> = 2(ab + bc + ac)
                    </div>

                    <p>Diagonal</p>

                    <div class="formula-grande-prisma">
                        D = <span class="radical-prisma">
                        √<span>a² + b² + c²</span>
                        </span>
                    </div>

                </article>

            </div>
        `

    };

    visor.innerHTML = `

        <div class="teoria-prismas">

            ${contenidos[mundoActual]}

            <div class="firma-teoria-prismas">
                👑 Prof. Myking
            </div>

        </div>

    `;

// ILUSTRACIONES DE ÁREAS Y VOLÚMENES

const dibujosTeoria = {

    "Área de la base": `
        <polygon
            points="125,20 205,65 205,155
                    125,200 45,155 45,65"
            fill="#ffdf65"/>

        <path d="M125 110 L125 20
                 M125 110 H205"
              fill="none"
              stroke="#174e9c"
              stroke-dasharray="5 4"/>

        <path d="M195 110 V100 H205"
              fill="none"/>

        <circle cx="125" cy="110"
                r="3" fill="#174e9c"/>

        <text x="155" y="100">ap</text>
        <text x="220" y="115">a</text>
    `,

    "Área lateral": `
        <polygon
            points="45,50 145,50 190,22 90,22"
            fill="#e2e8f0"/>

        <polygon
            points="45,50 145,50 145,180 45,180"
            fill="#38bdf8"/>

        <polygon
            points="145,50 190,22 190,152 145,180"
            fill="#2563eb"/>

        <path d="M90 22 V152 H190
                 M45 180 L90 152"
              fill="none"
              stroke-dasharray="5 4"/>

        <path d="M210 22 V152
                 M204 22 H216
                 M204 152 H216"
              fill="none"
              stroke="#dc2626"/>

        <text x="225" y="95"
              fill="#dc2626">h</text>
    `,

    "Área total": `
        <rect x="15" y="75"
              width="55" height="80"
              fill="#38bdf8"/>

        <rect x="70" y="75"
              width="55" height="80"
              fill="#2563eb"/>

        <rect x="125" y="75"
              width="55" height="80"
              fill="#38bdf8"/>

        <rect x="180" y="75"
              width="55" height="80"
              fill="#2563eb"/>

        <rect x="70" y="20"
              width="55" height="55"
              fill="#ffcf35"/>

        <rect x="70" y="155"
              width="55" height="55"
              fill="#ffcf35"/>

        <text x="97" y="53">Base</text>
        <text x="97" y="188">Base</text>

        <text x="125" y="120"
              fill="white">Área lateral</text>
    `,

    "Volumen de un prisma": `
        <polygon
            points="40,50 155,50 215,15 100,15"
            fill="#dbeafe"/>

        <polygon
            points="40,50 155,50 155,185 40,185"
            fill="#dbeafe"
            fill-opacity=".4"/>

        <polygon
            points="155,50 215,15 215,150 155,185"
            fill="#93c5fd"
            fill-opacity=".4"/>

        <polygon
            points="40,105 155,105 215,70 100,70"
            fill="#67e8f9"/>

        <polygon
            points="40,105 155,105 155,185 40,185"
            fill="#38bdf8"/>

        <polygon
            points="155,105 215,70 215,150 155,185"
            fill="#0284c7"/>

        <path d="M100 15 V150 H215
                 M40 185 L100 150"
              fill="none"
              stroke-dasharray="5 4"/>

        <path d="M235 15 V150
                 M229 15 H241
                 M229 150 H241"
              fill="none"
              stroke="#dc2626"/>

        <text x="247" y="85"
              fill="#dc2626">h</text>

        <text x="95" y="150">V</text>
    `,

    "Cubo": `
        <polygon
            points="35,65 145,65 195,25 85,25"
            fill="#dbeafe"/>

        <polygon
            points="35,65 145,65 145,175 35,175"
            fill="#93c5fd"/>

        <polygon
            points="145,65 195,25 195,135 145,175"
            fill="#60a5fa"/>

        <path d="M85 25 V135 H195
                 M35 175 L85 135"
              fill="none"
              stroke-dasharray="5 4"/>

        <path d="M35 175 L195 25"
              stroke="#dc2626"
              stroke-dasharray="6 4"/>

        <text x="110" y="93"
              fill="#dc2626">D</text>

        <text x="90" y="198">a</text>
        <text x="20" y="125">a</text>
        <text x="182" y="176">a</text>
    `,

    "Paralelepípedo rectangular": `
        <polygon
            points="25,80 175,80 235,30 85,30"
            fill="#ffedd5"/>

        <polygon
            points="25,80 175,80 175,175 25,175"
            fill="#fdba74"/>

        <polygon
            points="175,80 235,30 235,125 175,175"
            fill="#fb923c"/>

        <path d="M85 30 V125 H235
                 M25 175 L85 125"
              fill="none"
              stroke-dasharray="5 4"/>

        <path d="M25 175 L235 30"
              stroke="#dc2626"
              stroke-dasharray="6 4"/>

        <text x="130" y="95"
              fill="#dc2626">D</text>

        <text x="100" y="198">a</text>
        <text x="215" y="170">b</text>
        <text x="12" y="130">c</text>
    `

};

visor.querySelectorAll(".tarjeta-prisma-teoria")
    .forEach(tarjeta => {

        const titulo = tarjeta.querySelector("h2");

        if (!titulo) return;

        const dibujo =
            dibujosTeoria[titulo.textContent.trim()];

        if (!dibujo) return;

        const figura = document.createElement("div");

        figura.className = "grafico-teoria-prisma";

        figura.innerHTML = `
            <svg viewBox="0 0 270 230">

                <g stroke="#17496d"
                   stroke-width="1.8"
                   stroke-linejoin="round">

                    ${dibujo}

                </g>

            </svg>
        `;

        titulo.after(figura);

    });

// GRÁFICOS DE CLASIFICACIÓN DE PRISMAS

const graficosPrismas = {

    recto: {
        superior: "65,40 165,40 215,10 115,10",
        frontal: "65,40 165,40 165,175 65,175",
        lateral: "165,40 215,10 215,145 165,175",
        ocultas: "M115 10 V145 H215 M65 175 L115 145"
    },

    oblicuo: {
        superior: "110,40 210,40 260,10 160,10",
        frontal: "110,40 210,40 165,175 65,175",
        lateral: "210,40 260,10 215,145 165,175",
        ocultas: "M160 10 L115 145 H215 M65 175 L115 145"
    },

    regular: {
        superior: "70,40 170,40 220,10 120,10",
        frontal: "70,40 170,40 170,175 70,175",
        lateral: "170,40 220,10 220,145 170,175",
        ocultas: "M120 10 V145 H220 M70 175 L120 145"
    },

    irregular: {
        superior: "45,45 180,35 225,5 110,15",
        frontal: "45,45 180,35 180,170 45,180",
        lateral: "180,35 225,5 225,140 180,170",
        ocultas: "M110 15 V150 L225 140 M45 180 L110 150"
    }

};

visor.querySelectorAll("[data-tipo]")
    .forEach(boton => {

        const tipo = boton.dataset.tipo;
        const g = graficosPrismas[tipo];

        const figura = document.createElement("div");

        figura.className = "grafico-teoria-prisma";

        figura.innerHTML = `

            <svg viewBox="0 0 300 200">

                <g stroke="#17496d"
                   stroke-width="2"
                   stroke-linejoin="round">

                    <polygon
                        points="${g.superior}"
                        fill="#ffcf35"/>

                    <polygon
                        points="${g.frontal}"
                        fill="#38bdf8"/>

                    <polygon
                        points="${g.lateral}"
                        fill="#2563eb"/>

                    <path
                        d="${g.ocultas}"
                        fill="none"
                        stroke-dasharray="6 5"
                        stroke-width="1.5"/>

                </g>

            </svg>

        `;

        boton.before(figura);

    });

    visor.querySelectorAll("[data-tipo]")
        .forEach(boton => {

            boton.onclick = () => {

                const tipo = boton.dataset.tipo;

                oblicuo = tipo === "oblicuo";
                irregular = tipo === "irregular";

                seleccionarPanelPrisma("explorador");

                window.scrollTo(0, 0);

            };

        });

}

// DESARROLLO PLANO ANIMADO DE PRISMAS

let animacionPrisma = 0;

function abrirDesarrolloPrismas() {

    cancelAnimationFrame(animacionPrisma);

    visor.innerHTML = `
        <div class="prismas-layout">

            <div class="panel-prisma-3d">

                <canvas id="canvas-desarrollo-prisma"></canvas>

                <div class="leyenda-desarrollo-prisma">

                    <span class="leyenda-base">
                        ● Bases
                    </span>

                    <span class="leyenda-lateral">
                        ● Caras laterales
                    </span>

                </div>

                <div class="botones-desarrollo-prisma">

                    <button id="desplegar-prisma">
                        Desplegar prisma
                    </button>

                    <button id="pausar-prisma">
                        ⏸ Pausar
                    </button>

                    <button id="reiniciar-prisma">
                        ↻ Reiniciar
                    </button>

                </div>

                <div class="ayuda-prisma">
                    Arrastra la figura para girarla
                </div>

            </div>

            <div class="panel-prisma-info">

                <h2>Desarrollo plano</h2>

                <div class="control-prisma">

                    <label>Polígono de la base</label>

                    <select id="base-desarrollo-prisma">

                        ${Object.entries(nombres)
                            .map(([n, nombre]) => `
                                <option value="${n}">
                                    Prisma ${nombre.toLowerCase()}
                                </option>
                            `).join("")}

                    </select>

                </div>

                <div class="control-prisma">

                    <label>
                        Arista de la base
                        <strong id="lado-desarrollo-valor">
                            4 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="lado-desarrollo-prisma"
                           min="1" max="10" value="4">

                </div>

                <div class="control-prisma">

                    <label>
                        Altura
                        <strong id="altura-desarrollo-valor">
                            6 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="altura-desarrollo-prisma"
                           min="1" max="12" value="6">

                </div>

                <div id="formulas-desarrollo-prisma"></div>

            </div>

        </div>
    `;

    const lienzo = document.getElementById(
        "canvas-desarrollo-prisma"
    );

    const c = lienzo.getContext("2d");

    let n = 4;
    let a = 4;
    let h = 6;

    let progreso = 0;
    let destino = 0;
    let pausado = false;

    let giroX = 0.35;
    let giroY = 0.45;

    let anterior = 0;
    let arrastre = null;

    document.getElementById(
        "base-desarrollo-prisma"
    ).value = n;

    const sumar = (p, q) =>
        p.map((v, i) => v + q[i]);

    function rotarY(p, angulo) {

        const [x, y, z] = p;

        return [
            x * Math.cos(angulo) +
            z * Math.sin(angulo),

            y,

            -x * Math.sin(angulo) +
            z * Math.cos(angulo)
        ];

    }

    function rotarX(p, angulo) {

        const [x, y, z] = p;

        return [
            x,

            y * Math.cos(angulo) -
            z * Math.sin(angulo),

            y * Math.sin(angulo) +
            z * Math.cos(angulo)
        ];

    }

    function construirDesarrollo(t) {

        const caras = [];

        const angulo =
            (1 - t) * 2 * Math.PI / n;

        let origen = [0, 0, 0];

        const esquinas = [origen];

        // CARAS LATERALES ARTICULADAS

        for (let i = 0; i < n; i++) {

            const direccion = i * angulo;

            const extremo = sumar(
                origen,
                rotarY([a, 0, 0], direccion)
            );

            caras.push({

                tipo: "lateral",
                numero: i + 1,

                puntos: [
                    origen,
                    extremo,
                    sumar(extremo, [0, h, 0]),
                    sumar(origen, [0, h, 0])
                ]

            });

            origen = extremo;

            esquinas.push(origen);

        }

        // BASES POLIGONALES

        const base = [];

        let punto = [0, 0, 0];

        for (let i = 0; i < n; i++) {

            base.push(punto);

            punto = sumar(
                punto,
                rotarY(
                    [a, 0, 0],
                    i * 2 * Math.PI / n
                )
            );

        }

        // APERTURA DE LAS BASES

        const anguloBase = t * Math.PI / 2;

        const baseInferior = base.map(p =>
            rotarX(p, -anguloBase)
        );

        const baseSuperior = base.map(p =>
            sumar(
                rotarX(p, anguloBase),
                [0, h, 0]
            )
        );

        caras.push({
            tipo: "base",
            numero: n + 1,
            puntos: baseInferior
        });

        caras.push({
            tipo: "base",
            numero: n + 2,
            puntos: baseSuperior
        });

        return caras;

    }

    function centroCara(puntos) {

        return [0, 1, 2].map(i =>
            puntos.reduce(
                (s, p) => s + p[i], 0
            ) / puntos.length
        );

    }

    function dibujar(tiempo) {

        if (!lienzo.isConnected) return;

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
                    dt / 3
                );

        }

        const t =
            progreso * progreso *
            (3 - 2 * progreso);

        const w = lienzo.clientWidth;
        const alto = lienzo.clientHeight;

        if (!w || !alto) {

            animacionPrisma =
                requestAnimationFrame(dibujar);

            return;

        }

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            2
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

        let caras = construirDesarrollo(t);

        caras = caras.map(cara => ({

            ...cara,

            puntos: cara.puntos.map(p =>

                rotarX(
                    rotarY(
                        p,
                        giroY * (1 - t)
                    ),
                    giroX * (1 - t)
                )

            )

        }));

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

            w * .85 /
            Math.max(maxX - minX, .01),

            alto * .8 /
            Math.max(maxY - minY, .01)

        );

        const proyectar = p => [

            w / 2 + (p[0] - cx) * escala,

            alto / 2 - (p[1] - cy) * escala

        ];

        caras.sort((a, b) =>

            centroCara(a.puntos)[2] -
            centroCara(b.puntos)[2]

        );

        caras.forEach(cara => {

            c.beginPath();

            cara.puntos.forEach((p, i) => {

                const [x, y] = proyectar(p);

                if (i === 0) c.moveTo(x, y);
                else c.lineTo(x, y);

            });

            c.closePath();

            c.fillStyle = cara.tipo === "base"
                ? "#ffcf35"
                : cara.numero % 2 === 0
                    ? "#38bdf8"
                    : "#2563eb";

            c.fill();

            c.strokeStyle = "#17496d";
            c.lineWidth = 2;

            c.stroke();

            if (progreso > .92) {

                const [x, y] = proyectar(
                    centroCara(cara.puntos)
                );

                c.font = "bold 15px Arial";

                c.textAlign = "center";
                c.textBaseline = "middle";

                c.fillStyle = cara.tipo === "base"
                    ? "#17496d"
                    : "#ffffff";

                c.fillText(

                    cara.tipo === "base"
                        ? "Base"
                        : cara.numero,

                    x, y

                );

            }

        });

        animacionPrisma =
            requestAnimationFrame(dibujar);

    }

    // CÁLCULOS MATEMÁTICOS

    function actualizarDesarrollo() {

        const perimetro = n * a;

        const apotema =
            a / (2 * Math.tan(Math.PI / n));

        const AB =
            perimetro * apotema / 2;

        const AL =
            perimetro * h;

        const AT =
            AL + 2 * AB;

        document.getElementById(
            "lado-desarrollo-valor"
        ).textContent = `${a} cm`;

        document.getElementById(
            "altura-desarrollo-valor"
        ).textContent = `${h} cm`;

        document.getElementById(
            "formulas-desarrollo-prisma"
        ).innerHTML = `

            <div class="formula-prisma">

                <h3>Perímetro de la base</h3>

                <div class="expresion">
                    P<sub>B</sub> = ${n} × ${a}
                </div>

                <div class="resultado-prisma">
                    ${perimetro} cm
                </div>

            </div>

            <div class="formula-prisma">

                <h3>Área lateral</h3>

                <div class="expresion">
                    A<sub>L</sub> = P<sub>B</sub> · h
                </div>

                <div class="expresion">
                    ${perimetro} × ${h}
                </div>

                <div class="resultado-prisma">
                    ${AL} cm²
                </div>

            </div>

            <div class="formula-prisma">

                <h3>Área total</h3>

                <div class="expresion">
                    A<sub>T</sub> =
                    A<sub>L</sub> + 2A<sub>B</sub>
                </div>

                <div class="expresion">
                    ${AL} + 2(${AB.toFixed(2)})
                </div>

                <div class="resultado-prisma">
                    ≈ ${AT.toFixed(2)} cm²
                </div>

            </div>

        `;

    }

    // CONTROLES

    const boton = document.getElementById(
        "desplegar-prisma"
    );

    boton.onclick = () => {

        destino = destino === 1 ? 0 : 1;

        boton.textContent = destino
            ? "Plegar prisma"
            : "Desplegar prisma";

    };

    document.getElementById(
        "pausar-prisma"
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

        giroX = .35;
        giroY = .45;

        boton.textContent = "Desplegar prisma";

        document.getElementById(
            "pausar-prisma"
        ).textContent = "⏸ Pausar";

    }

    document.getElementById(
        "reiniciar-prisma"
    ).onclick = reiniciar;

    document.getElementById(
        "base-desarrollo-prisma"
    ).onchange = e => {

        n = Number(e.target.value);

        reiniciar();
        actualizarDesarrollo();

    };

    document.getElementById(
        "lado-desarrollo-prisma"
    ).oninput = e => {

        a = Number(e.target.value);
        actualizarDesarrollo();

    };

    document.getElementById(
        "altura-desarrollo-prisma"
    ).oninput = e => {

        h = Number(e.target.value);
        actualizarDesarrollo();

    };

    // ROTACIÓN DIRECTA

    lienzo.onpointerdown = e => {

        lienzo.setPointerCapture(e.pointerId);

        arrastre = [e.clientX, e.clientY];

    };

    lienzo.onpointermove = e => {

        if (!arrastre) return;

        giroY +=
            (e.clientX - arrastre[0]) * .009;

        giroX +=
            (e.clientY - arrastre[1]) * .009;

        arrastre = [e.clientX, e.clientY];

    };

    lienzo.onpointerup =
    lienzo.onpointercancel = () => {

        arrastre = null;

    };

    actualizarDesarrollo();

    animacionPrisma =
        requestAnimationFrame(dibujar);

}

// SIMULACIÓN DE VOLUMEN CON LÍQUIDO

function abrirSimulacionVolumen() {

    cancelAnimationFrame(animacionPrisma);

    visor.innerHTML = `
        <div class="prismas-layout">

            <div class="panel-prisma-3d">

                <canvas id="canvas-volumen-prisma"></canvas>

                <div class="botones-desarrollo-prisma">

                    <button id="llenar-prisma">
                        💧 Llenar
                    </button>

                    <button id="pausar-volumen">
                        ⏸ Pausar
                    </button>

                    <button id="vaciar-prisma">
                        Vaciar
                    </button>

                </div>

                <div class="indicador-llenado">

                    <strong id="porcentaje-prisma">
                        0%
                    </strong>

                    <div class="barra-llenado">
                        <div id="progreso-llenado"></div>
                    </div>

                </div>

                <div class="ayuda-prisma">
                    Arrastra para girar el recipiente
                </div>

            </div>

            <div class="panel-prisma-info">

                <h2>Laboratorio de volúmenes</h2>

                <div class="control-prisma">

                    <label>Polígono de la base</label>

                    <select id="base-volumen-prisma">

                        ${Object.entries(nombres)
                            .map(([n, nombre]) => `
                                <option value="${n}">
                                    Prisma ${nombre.toLowerCase()}
                                </option>
                            `).join("")}

                    </select>

                </div>

                <div class="control-prisma">

                    <label>
                        Arista de la base
                        <strong id="lado-volumen-valor">
                            4 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="lado-volumen-prisma"
                           min="1" max="10" value="4">

                </div>

                <div class="control-prisma">

                    <label>
                        Altura del recipiente
                        <strong id="altura-volumen-valor">
                            6 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="altura-volumen-prisma"
                           min="1" max="12" value="6">

                </div>

                <div id="calculos-volumen-prisma"></div>

            </div>

        </div>
    `;

    const lienzo = document.getElementById(
        "canvas-volumen-prisma"
    );

    const c = lienzo.getContext("2d");

    let n = 4;
    let a = 4;
    let h = 6;

    let nivel = 0;
    let destino = 0;

    let giroX = .35;
    let giroY = .6;

    let arrastre = null;
    let anterior = 0;

    document.getElementById(
        "base-volumen-prisma"
    ).value = n;

    // CONSTRUIR LAS SECCIONES DEL PRISMA

    function generarAnillo(y) {

        const radio =
            a / (2 * Math.sin(Math.PI / n));

        return Array.from({ length: n }, (_, i) => {

            const angulo = i * 2 * Math.PI / n;

            return [
                radio * Math.cos(angulo),
                y,
                radio * Math.sin(angulo)
            ];

        });

    }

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

    // DIBUJO Y ANIMACIÓN

    function dibujar(tiempo) {

        if (!lienzo.isConnected || modulo.hidden)
            return;

        const dt = anterior
            ? Math.min((tiempo - anterior) / 1000, .05)
            : 0;

        anterior = tiempo;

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

        const base = generarAnillo(-h / 2).map(rotar);

        const superior =
            generarAnillo(h / 2).map(rotar);

        const liquido =
            generarAnillo(-h / 2 + h * nivel).map(rotar);

        const radio =
            a / (2 * Math.sin(Math.PI / n));

        const escala =
            Math.min(w, alto) * .37 /
            Math.hypot(radio, h / 2);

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

        const caras = Array.from(
            { length: n }, (_, i) => {

                const j = (i + 1) % n;

                return {
                    i,
                    j,
                    profundidad:
                        (base[i][2] + base[j][2]) / 2
                };

            }
        ).sort((a, b) =>
            a.profundidad - b.profundidad
        );

        // BASE DEL RECIPIENTE

        poligono(base, "#b9e3fa", "#17496d");

        // LÍQUIDO

        if (nivel > .001) {

            caras.forEach(({ i, j }) => {

                poligono(
                    [
                        base[i],
                        base[j],
                        liquido[j],
                        liquido[i]
                    ],
                    "#159fdf88",
                    "#0284c777"
                );

            });

            poligono(
                liquido,
                "#67e8f9",
                "#0284c7"
            );

        }

        // PAREDES TRANSPARENTES

        caras.forEach(({ i, j }) => {

            poligono(
                [
                    base[i],
                    base[j],
                    superior[j],
                    superior[i]
                ],
                "#dbeafe22",
                null
            );

        });

        // ARISTAS VISIBLES Y OCULTAS

        function linea(p, q, visible) {

            c.setLineDash(visible ? [] : [6, 5]);

            c.strokeStyle = visible
                ? "#17496d"
                : "#7897af";

            c.lineWidth = visible ? 2 : 1.4;

            c.beginPath();
            c.moveTo(...proyectar(p));
            c.lineTo(...proyectar(q));
            c.stroke();

        }

        const visibles = new Set();

        caras.forEach(({ i, j }) => {

            if (base[j][0] - base[i][0] > 0) {

                visibles.add(i);
                visibles.add(j);

            }

        });

        // PRIMERO LAS ARISTAS OCULTAS

        [false, true].forEach(visible => {

            caras.forEach(({ i, j }) => {

                const frontal =
                    base[j][0] - base[i][0] > 0;

                if (frontal === visible) {
                    linea(base[i], base[j], visible);
                }

                if (visibles.has(i) === visible) {
                    linea(base[i], superior[i], visible);
                }

                if (visible) {
                    linea(superior[i], superior[j], true);
                }

            });

        });

        c.setLineDash([]);

        actualizarVolumen();

        animacionPrisma =
            requestAnimationFrame(dibujar);

    }

    // CÁLCULOS MATEMÁTICOS

    function actualizarVolumen() {

        const AB =
            n * a * a /
            (4 * Math.tan(Math.PI / n));

        const capacidad = AB * h;

        const volumen = capacidad * nivel;

        document.getElementById(
            "porcentaje-prisma"
        ).textContent =
            `${Math.round(nivel * 100)}%`;

        document.getElementById(
            "progreso-llenado"
        ).style.width = `${nivel * 100}%`;

        document.getElementById(
            "lado-volumen-valor"
        ).textContent = `${a} cm`;

        document.getElementById(
            "altura-volumen-valor"
        ).textContent = `${h} cm`;

        document.getElementById(
            "calculos-volumen-prisma"
        ).innerHTML = `

            <div class="formula-prisma">

                <h3>Área de la base</h3>

                <div class="resultado-prisma">
                    ${AB.toFixed(2)} cm²
                </div>

            </div>

            <div class="formula-prisma">

                <h3>Capacidad total</h3>

                <div class="expresion">
                    V = A<sub>B</sub> · h
                </div>

                <div class="expresion">
                    ${AB.toFixed(2)} × ${h}
                </div>

                <div class="resultado-prisma">
                    ${capacidad.toFixed(2)} cm³
                </div>

            </div>

            <div class="formula-prisma formula-liquido">

                <h3>Volumen del líquido</h3>

                <div class="expresion">
                    V = A<sub>B</sub> · h<sub>líquido</sub>
                </div>

                <p>
                    Altura del líquido:
                    ${(h * nivel).toFixed(2)} cm
                </p>

                <div class="resultado-prisma">
                    ${volumen.toFixed(2)} cm³
                </div>

            </div>

        `;

    }

    // BOTONES DE LLENADO

    document.getElementById("llenar-prisma")
        .onclick = () => destino = 1;

    document.getElementById("vaciar-prisma")
        .onclick = () => destino = 0;

    document.getElementById("pausar-volumen")
        .onclick = () => destino = nivel;

    // DIMENSIONES

    document.getElementById("base-volumen-prisma")
        .onchange = e => {

            n = Number(e.target.value);

            nivel = 0;
            destino = 0;

        };

    document.getElementById("lado-volumen-prisma")
        .oninput = e => {

            a = Number(e.target.value);

        };

    document.getElementById("altura-volumen-prisma")
        .oninput = e => {

            h = Number(e.target.value);

        };

    // ROTACIÓN CON MOUSE O DEDO

    lienzo.onpointerdown = e => {

        lienzo.setPointerCapture(e.pointerId);

        arrastre = [e.clientX, e.clientY];

    };

    lienzo.onpointermove = e => {

        if (!arrastre) return;

        giroY +=
            (e.clientX - arrastre[0]) * .009;

        giroX +=
            (e.clientY - arrastre[1]) * .009;

        arrastre = [e.clientX, e.clientY];

    };

    lienzo.onpointerup =
    lienzo.onpointercancel = () => {

        arrastre = null;

    };

    animacionPrisma =
        requestAnimationFrame(dibujar);

}

    // NAVEGACIÓN INTERNA

    function seleccionarPanelPrisma(panel) {
        cancelAnimationFrame(animacionPrisma);

        if (observador) observador.disconnect();

        document.querySelectorAll(".menu-prismas button")
            .forEach(boton => {

                boton.classList.toggle(
                    "activo",
                    boton.dataset.prismaPanel === panel
                );

            });

        if (panel === "explorador") {

            abrirExploradorPrismas();

        } else if (panel === "teoria") {

    abrirTeoriaPrismas();

} else if (panel === "desarrollo") {

    if (mundoActual === 4) {
    abrirSimulacionVolumen();
} else {
    abrirDesarrolloPrismas();
}

} else {

            const titulos = {

                teoria: "Teoría visual",
                desarrollo: "Desarrollo plano",
                ejercicios: "Ejercicios de repaso"

            };

            visor.innerHTML = `

                <div class="panel-prisma-info">

                    <h2>${titulos[panel]}</h2>

                    <p>Sección en preparación.</p>

                </div>

            `;

        }

    }

    document.querySelectorAll(".menu-prismas button")
        .forEach(boton => {

            boton.onclick = () => {

                seleccionarPanelPrisma(
                    boton.dataset.prismaPanel
                );

            };

        });

    // ABRIR CUALQUIERA DE LOS TRES MUNDOS

    window.abrirPrismas = function(numero) {

        mundoActual = numero;
        document.querySelector(
    '[data-prisma-panel="desarrollo"]'
).textContent = numero === 4
    ? "💧 Simulación de volumen"
    : "📐 Desarrollo plano";

        modulo.dataset.mundo = numero;

        if (numero !== 2) {

            oblicuo = false;
            irregular = false;

        }

        document.getElementById("numero-mundo-prismas")
            .textContent = `MUNDO 0${numero}`;

        document.getElementById("titulo-mundo-prismas")
            .textContent = mundosPrisma[numero].titulo;

        document.getElementById("tema-mundo-prismas")
            .textContent = mundosPrisma[numero].tema;

        document.getElementById("temario").hidden = true;

        modulo.hidden = false;

        seleccionarPanelPrisma("explorador");

        window.scrollTo(0, 0);

    };

    document.getElementById("volver-mapa-prismas")
        .onclick = () => {

            if (observador) observador.disconnect();

            modulo.hidden = true;

            document.getElementById("temario")
                .hidden = false;

            window.scrollTo(0, 0);

        };

})();
