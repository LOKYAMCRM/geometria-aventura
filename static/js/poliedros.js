
(() => {

    const modulo = document.getElementById("modulo-poliedros");
    const visor = document.getElementById("visor-poliedros");

    const phi = (1 + Math.sqrt(5)) / 2;
    const signos = [-1, 1];

    const cubo = signos.flatMap(x =>
        signos.flatMap(y =>
            signos.map(z => [x, y, z])
        )
    );

    // BASE MATEMÁTICA DE LOS POLIEDROS

    const solidos = [

        {
            nombre: "Tetraedro regular",
            caras: 4,
            vertices: 4,
            aristas: 6,
            color: 185,
            puntos: [
                [1, 1, 1],
                [1, -1, -1],
                [-1, 1, -1],
                [-1, -1, 1]
            ],
            area: a => a * a * Math.sqrt(3),
            volumen: a => a ** 3 * Math.sqrt(2) / 12,
            formulaArea: "a²√3",
            formulaVolumen: fraccion("a³√2", "12")
        },

        {
            nombre: "Hexaedro regular",
            caras: 6,
            vertices: 8,
            aristas: 12,
            color: 210,
            puntos: cubo,
            area: a => 6 * a * a,
            volumen: a => a ** 3,
            formulaArea: "6a²",
            formulaVolumen: "a³"
        },

        {
            nombre: "Octaedro regular",
            caras: 8,
            vertices: 6,
            aristas: 12,
            color: 275,
            puntos: [
                [1, 0, 0],
                [-1, 0, 0],
                [0, 1, 0],
                [0, -1, 0],
                [0, 0, 1],
                [0, 0, -1]
            ],
            area: a => 2 * a * a * Math.sqrt(3),
            volumen: a => a ** 3 * Math.sqrt(2) / 3,
            formulaArea: "2a²√3",
            formulaVolumen: fraccion("a³√2", "3")
        },

        {
            nombre: "Dodecaedro regular",
            caras: 12,
            vertices: 20,
            aristas: 30,
            color: 40,
            puntos: [
                ...cubo,
                ...signos.flatMap(x =>
                    signos.flatMap(y => [
                        [0, x / phi, y * phi],
                        [x / phi, y * phi, 0],
                        [y * phi, 0, x / phi]
                    ])
                )
            ],
            area: a =>
                3 * a * a * Math.sqrt(25 + 10 * Math.sqrt(5)),
            volumen: a =>
                (15 + 7 * Math.sqrt(5)) * a ** 3 / 4,
            formulaArea: "3a²√(25 + 10√5)",
            formulaVolumen:
                fraccion("(15 + 7√5)a³", "4")
        },

        {
            nombre: "Icosaedro regular",
            caras: 20,
            vertices: 12,
            aristas: 30,
            color: 320,
            puntos: signos.flatMap(x =>
                signos.flatMap(y => [
                    [0, x, y * phi],
                    [x, y * phi, 0],
                    [y * phi, 0, x]
                ])
            ),
            area: a => 5 * a * a * Math.sqrt(3),
            volumen: a =>
                5 * (3 + Math.sqrt(5)) * a ** 3 / 12,
            formulaArea: "5a²√3",
            formulaVolumen:
                fraccion("5(3 + √5)a³", "12")
        }

    ];

    function fraccion(numerador, denominador) {
        return `
            <span class="fraccion">
                <span>${numerador}</span>
                <span>${denominador}</span>
            </span>
        `;
    }

    // OPERACIONES VECTORIALES

    const resta = (a, b) =>
        a.map((v, i) => v - b[i]);

    const producto = (a, b) =>
        a.reduce((s, v, i) => s + v * b[i], 0);

    const cruz = (a, b) => [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0]
    ];

    function normalizar(v) {
        const longitud = Math.hypot(...v);
        return v.map(x => x / (longitud || 1));
    }

    // CONSTRUCCIÓN AUTOMÁTICA DE LAS CARAS

    function construirCaras(puntos) {

        const encontradas = new Map();

        for (let i = 0; i < puntos.length; i++) {
            for (let j = i + 1; j < puntos.length; j++) {
                for (let k = j + 1; k < puntos.length; k++) {

                    let n = cruz(
                        resta(puntos[j], puntos[i]),
                        resta(puntos[k], puntos[i])
                    );

                    if (Math.hypot(...n) < 0.000001)
                        continue;

                    n = normalizar(n);

                    const distancias = puntos.map(p =>
                        producto(resta(p, puntos[i]), n)
                    );

                    if (
                        distancias.some(d => d > 0.00001) &&
                        distancias.some(d => d < -0.00001)
                    ) continue;

                    const indices = distancias
                        .map((d, t) =>
                            Math.abs(d) < 0.00001 ? t : -1
                        )
                        .filter(t => t >= 0);

                    const clave = indices.join(",");

                    if (encontradas.has(clave))
                        continue;

                    const centro = [0, 1, 2].map(t =>
                        indices.reduce(
                            (s, id) => s + puntos[id][t], 0
                        ) / indices.length
                    );

                    if (producto(n, centro) < 0)
                        n = n.map(x => -x);

                    const u = normalizar(
                        resta(puntos[indices[0]], centro)
                    );

                    const v = cruz(n, u);

                    indices.sort((a, b) => {

                        const pa = resta(puntos[a], centro);
                        const pb = resta(puntos[b], centro);

                        return Math.atan2(
                            producto(pa, v),
                            producto(pa, u)
                        ) - Math.atan2(
                            producto(pb, v),
                            producto(pb, u)
                        );

                    });

                    encontradas.set(clave, indices);

                }
            }
        }

        return [...encontradas.values()];
    }

    solidos.forEach(solido => {

        solido.malla = construirCaras(solido.puntos);

        let menor = Infinity;

        solido.puntos.forEach((p, i) => {
            solido.puntos.slice(i + 1).forEach(q => {
                menor = Math.min(
                    menor,
                    Math.hypot(...resta(p, q))
                );
            });
        });

        solido.puntos = solido.puntos.map(p =>
            p.map(x => x / menor)
        );

    });

    // ESTADO DEL EXPLORADOR

    let seleccionado = 0;
    let arista = 4;

    let rotX = -0.35;
    let rotY = 0.65;

    let zoom = 1;
    let mostrarVertices = true;
    let mostrarAristas = true;
    let mostrarCaras = true;

    let canvas;
    let ctx;
    let observador;

    // INTERFAZ PRINCIPAL

    function abrirExplorador() {

        if (observador) observador.disconnect();

        visor.innerHTML = `
            <div class="explorador-layout">

                <div class="panel-visor">

                    <canvas id="canvas-poliedro"></canvas>

                    <div class="ayuda-visor">
                        Arrastra para girar ·
                        Usa la rueda o dos dedos para acercar
                        · Doble clic para restablecer
                    </div>

                </div>

                <div class="panel-informacion">

                    <h2>Poliedros regulares</h2>

                    <select class="selector-solido"
                            id="selector-solido">

                        ${solidos.map((s, i) => `
                            <option value="${i}">
                                ${s.nombre}
                            </option>
                        `).join("")}

                    </select>

                    <div class="control-arista">

                        <label>
                            Longitud de arista
                            <strong id="valor-arista">
                                4 cm
                            </strong>
                        </label>

                        <input id="longitud-arista"
                               type="range"
                               min="1" max="10"
                               step="1" value="4">

                    </div>

                    <div class="opciones-poliedro">

                        <label>
                            <input type="checkbox"
                                   id="mostrar-vertices"
                                   checked>
                            Vértices
                        </label>

                        <label>
                            <input type="checkbox"
                                   id="mostrar-aristas"
                                   checked>
                            Aristas
                        </label>

                        <label>
                            <input type="checkbox"
                                   id="mostrar-caras"
                                   checked>
                            Caras
                        </label>

                    </div>

                    <div class="datos-poliedro">

                        <div class="dato-poliedro">
                            <strong id="cantidad-caras"></strong>
                            <span>Caras</span>
                        </div>

                        <div class="dato-poliedro">
                            <strong id="cantidad-vertices"></strong>
                            <span>Vértices</span>
                        </div>

                        <div class="dato-poliedro">
                            <strong id="cantidad-aristas"></strong>
                            <span>Aristas</span>
                        </div>

                    </div>

                    <div class="formulas-poliedro">

                        <div class="formula-poliedro">

                            <h3>Área total</h3>

                            <div class="formula-matematica"
                                 id="formula-area"></div>

                            <div class="resultado-poliedro"
                                 id="resultado-area"></div>

                        </div>

                        <div class="formula-poliedro">

                            <h3>Volumen</h3>

                            <div class="formula-matematica"
                                 id="formula-volumen"></div>

                            <div class="resultado-poliedro"
                                 id="resultado-volumen"></div>

                        </div>

                    </div>

                </div>

            </div>
        `;

        canvas = document.getElementById("canvas-poliedro");
        ctx = canvas.getContext("2d");

        document.getElementById("selector-solido").value =
            seleccionado;

        document.getElementById("longitud-arista").value =
            arista;

        document.getElementById("mostrar-vertices").checked =
            mostrarVertices;

        document.getElementById("mostrar-aristas").checked =
            mostrarAristas;

        document.getElementById("mostrar-caras").checked =
            mostrarCaras;

        activarControles();
        actualizarInformacion();

        observador = new ResizeObserver(dibujar);
        observador.observe(canvas);

        dibujar();
    }

    // ACTUALIZACIÓN MATEMÁTICA

    function actualizarInformacion() {

        const s = solidos[seleccionado];

        document.getElementById("valor-arista")
            .textContent = `${arista} cm`;

        document.getElementById("cantidad-caras")
            .textContent = s.caras;

        document.getElementById("cantidad-vertices")
            .textContent = s.vertices;

        document.getElementById("cantidad-aristas")
            .textContent = s.aristas;

        document.getElementById("formula-area")
            .innerHTML = `A<sub>T</sub> = ${s.formulaArea}`;

        document.getElementById("formula-volumen")
            .innerHTML = `V = ${s.formulaVolumen}`;

        document.getElementById("resultado-area")
            .textContent = `≈ ${s.area(arista).toFixed(2)} cm²`;

        document.getElementById("resultado-volumen")
            .textContent = `≈ ${s.volumen(arista).toFixed(2)} cm³`;

    }

    // MOTOR DE ROTACIÓN TRIDIMENSIONAL

    function rotar(p) {

        let [x, y, z] = p;

        const cy = Math.cos(rotY);
        const sy = Math.sin(rotY);

        [x, z] = [
            x * cy + z * sy,
            -x * sy + z * cy
        ];

        const cx = Math.cos(rotX);
        const sx = Math.sin(rotX);

        [y, z] = [
            y * cx - z * sx,
            y * sx + z * cx
        ];

        return [x, y, z];

    }

    // DIBUJO DEL SÓLIDO

    function dibujar() {

        if (!canvas || !canvas.clientWidth) return;

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = w * dpr;
        canvas.height = h * dpr;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const s = solidos[seleccionado];

        const maxRadio = Math.max(
            ...s.puntos.map(p => Math.hypot(...p))
        );

        const escala =
            Math.min(w, h) * 0.32 / maxRadio *
            (0.55 + arista * 0.075) * zoom;

        const puntos = s.puntos.map(rotar);

        const proyectar = p => [
            w / 2 + p[0] * escala,
            h / 2 - p[1] * escala
        ];

        // RESPLANDOR DEL CRISTAL

        const brillo = ctx.createRadialGradient(
            w / 2, h / 2, 10,
            w / 2, h / 2, Math.min(w, h) * 0.48
        );

        brillo.addColorStop(
            0, `hsla(${s.color}, 90%, 60%, .18)`
        );

        brillo.addColorStop(1, "transparent");

        ctx.fillStyle = brillo;
        ctx.fillRect(0, 0, w, h);

        // ORDENAR LAS CARAS POR PROFUNDIDAD

        const caras = [...s.malla].sort((a, b) => {

            const za = a.reduce(
                (t, id) => t + puntos[id][2], 0
            ) / a.length;

            const zb = b.reduce(
                (t, id) => t + puntos[id][2], 0
            ) / b.length;

            return za - zb;

        });

        caras.forEach((cara, i) => {

            ctx.beginPath();

            cara.forEach((id, j) => {

                const [x, y] = proyectar(puntos[id]);

                if (j === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);

            });

            ctx.closePath();

            const normal = normalizar(cruz(
                resta(puntos[cara[1]], puntos[cara[0]]),
                resta(puntos[cara[2]], puntos[cara[0]])
            ));

            const luz = 35 + 30 * Math.abs(
                producto(normal, normalizar([1, 2, 3]))
            );

            if (mostrarCaras) {

                ctx.fillStyle =
                    `hsla(${s.color + i * 5},85%,${luz}%,.82)`;

                ctx.fill();

            }

            if (mostrarAristas) {

                ctx.strokeStyle = "#d8faff";
                ctx.lineWidth = 1.8;
                ctx.stroke();

            }

        });

        // VÉRTICES

        if (mostrarVertices) {

            puntos.forEach(p => {

                const [x, y] = proyectar(p);

                ctx.beginPath();
                ctx.arc(x, y, 4.5, 0, Math.PI * 2);

                ctx.fillStyle = "#ffdf35";
                ctx.shadowColor = "#ffdf35";
                ctx.shadowBlur = 10;

                ctx.fill();

                ctx.shadowBlur = 0;

            });

        }

    }

    // CONTROLES DEL MOUSE Y PANTALLA TÁCTIL

    function activarControles() {

        document.getElementById("selector-solido")
            .addEventListener("change", e => {

                seleccionado = Number(e.target.value);

                actualizarInformacion();
                dibujar();

            });

        document.getElementById("longitud-arista")
            .addEventListener("input", e => {

                arista = Number(e.target.value);

                actualizarInformacion();
                dibujar();

            });

        document.getElementById("mostrar-vertices")
            .addEventListener("change", e => {
                mostrarVertices = e.target.checked;
                dibujar();
            });

        document.getElementById("mostrar-aristas")
            .addEventListener("change", e => {
                mostrarAristas = e.target.checked;
                dibujar();
            });

        document.getElementById("mostrar-caras")
            .addEventListener("change", e => {
                mostrarCaras = e.target.checked;
                dibujar();
            });

        const dedos = new Map();

        let ultimoToque = 0;

        const limitarZoom = valor =>
            Math.max(0.45, Math.min(2.8, valor));

        function distanciaDedos() {

            const p = [...dedos.values()];

            if (p.length !== 2) return 0;

            return Math.hypot(
                p[0].x - p[1].x,
                p[0].y - p[1].y
            );

        }

        function restablecer() {
            rotX = -0.35;
            rotY = 0.65;
            zoom = 1;
            dibujar();
        }

        canvas.addEventListener("pointerdown", e => {

            if (e.pointerType === "mouse" && e.button !== 0)
                return;

            canvas.setPointerCapture(e.pointerId);

            dedos.set(e.pointerId, {
                x: e.clientX,
                y: e.clientY
            });

        });

        canvas.addEventListener("pointermove", e => {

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

                rotY += dx * 0.009;
                rotX += dy * 0.009;

            } else if (dedos.size === 2) {

                const nuevaDistancia = distanciaDedos();

                if (distanciaAnterior > 0) {

                    zoom = limitarZoom(
                        zoom * nuevaDistancia /
                        distanciaAnterior
                    );

                }

            }

            dibujar();

        });

        canvas.addEventListener("pointerup", e => {

            dedos.delete(e.pointerId);

        });

        canvas.addEventListener("pointercancel", e => {

            dedos.delete(e.pointerId);

        });

        canvas.addEventListener("lostpointercapture", e => {

            dedos.delete(e.pointerId);

        });

        canvas.addEventListener("wheel", e => {

            e.preventDefault();

            zoom = limitarZoom(
                zoom * Math.exp(-e.deltaY * 0.001)
            );

            dibujar();

        }, { passive: false });

        canvas.addEventListener("dblclick", restablecer);

        canvas.addEventListener("pointerup", e => {

            if (e.pointerType !== "touch") return;

            if (dedos.size !== 0) return;

            const ahora = Date.now();

            if (ahora - ultimoToque < 280) {
                restablecer();
                ultimoToque = 0;
            } else {
                ultimoToque = ahora;
            }

        });

    }

function abrirTeoria() {

    const informacion = [
        {
            nombre: "Tetraedro regular",
            descripcion: "Formado por 4 triángulos equiláteros.",
            altura: fraccion("a√6", "3"),
            adicional: "Altura"
        },
        {
            nombre: "Hexaedro regular",
            descripcion: "Formado por 6 cuadrados iguales.",
            altura: "a√3",
            adicional: "Diagonal del cubo"
        },
        {
            nombre: "Octaedro regular",
            descripcion: "Formado por 8 triángulos equiláteros.",
            altura: "a√2",
            adicional: "Diagonal"
        },
        {
            nombre: "Dodecaedro regular",
            descripcion: "Formado por 12 pentágonos regulares.",
            altura: null
        },
        {
            nombre: "Icosaedro regular",
            descripcion: "Formado por 20 triángulos equiláteros.",
            altura: null
        }
    ];

    visor.innerHTML = `
        <div class="introduccion-teoria">

            <span class="etiqueta-teoria">
                CONCEPTOS FUNDAMENTALES
            </span>

            <h2>Poliedros regulares</h2>

            <p>
                Un poliedro es un sólido geométrico
                limitado completamente por regiones
                poligonales situadas en distintos planos.
            </p>

            <p>
                Un poliedro regular tiene caras que son
                polígonos regulares iguales entre sí,
                y en cada vértice concurre el mismo
                número de aristas.
            </p>

        </div>

        <div class="elementos-teoria">

            <div>
                <strong>Caras</strong>
                <p>Regiones poligonales que limitan el sólido.</p>
            </div>

            <div>
                <strong>Aristas</strong>
                <p>Segmentos donde se encuentran dos caras.</p>
            </div>

            <div>
                <strong>Vértices</strong>
                <p>Puntos donde concurren las aristas.</p>
            </div>

        </div>

        <div class="tarjetas-teoria">

            ${informacion.map((info, i) => `

                <article class="tarjeta-teoria"
                         style="--tono:${solidos[i].color}">

                    <span class="numero-solido">
                        0${i + 1}
                    </span>

                    <h2>${info.nombre}</h2>

                    <p>${info.descripcion}</p>

                    <canvas class="mini-poliedro"
                            data-solido="${i}">
                    </canvas>

                    <div class="datos-teoria">

                        <div>
                            <strong>${solidos[i].caras}</strong>
                            <span>Caras</span>
                        </div>

                        <div>
                            <strong>${solidos[i].vertices}</strong>
                            <span>Vértices</span>
                        </div>

                        <div>
                            <strong>${solidos[i].aristas}</strong>
                            <span>Aristas</span>
                        </div>

                    </div>

                    <div class="formula-teoria">
                        <span>Área total</span>
                        <strong>
                            A<sub>T</sub> =
                            ${solidos[i].formulaArea}
                        </strong>
                    </div>

                    <div class="formula-teoria">
                        <span>Volumen</span>
                        <strong>
                            V = ${solidos[i].formulaVolumen}
                        </strong>
                    </div>

                    ${info.altura ? `
                        <div class="formula-teoria">
                            <span>${info.adicional}</span>
                            <strong>${info.altura}</strong>
                        </div>
                    ` : ""}

                    <button class="explorar-solido"
                            data-indice="${i}">
                        Explorar en 3D →
                    </button>

                </article>

            `).join("")}

        </div>

        <div class="pie-teoria">
            👑 Prof. Myking
        </div>
    `;

    document.querySelectorAll(".mini-poliedro")
        .forEach(dibujarMiniatura);

    document.querySelectorAll(".explorar-solido")
        .forEach(boton => {

            boton.addEventListener("click", () => {

                seleccionado = Number(boton.dataset.indice);

                seleccionarPanel("explorador");

                window.scrollTo(0, 0);

            });

        });

}

function dibujarMiniatura(lienzo) {

    lienzo.width = 400;
    lienzo.height = 300;

    const c = lienzo.getContext("2d");
    const s = solidos[Number(lienzo.dataset.solido)];

    const puntos = s.puntos.map(p => {

        let [x, y, z] = p;

        const anguloY = 0.65;
        const anguloX = -0.35;

        [x, z] = [
            x * Math.cos(anguloY) + z * Math.sin(anguloY),
            -x * Math.sin(anguloY) + z * Math.cos(anguloY)
        ];

        [y, z] = [
            y * Math.cos(anguloX) - z * Math.sin(anguloX),
            y * Math.sin(anguloX) + z * Math.cos(anguloX)
        ];

        return [x, y, z];

    });

    const radio = Math.max(
        ...s.puntos.map(p => Math.hypot(...p))
    );

    const escala = 105 / radio;

    const caras = [...s.malla].sort((a, b) => {

        const za = a.reduce(
            (t, id) => t + puntos[id][2], 0
        ) / a.length;

        const zb = b.reduce(
            (t, id) => t + puntos[id][2], 0
        ) / b.length;

        return za - zb;

    });

    caras.forEach((cara, i) => {

        c.beginPath();

        cara.forEach((id, j) => {

            const p = puntos[id];

            const x = 200 + p[0] * escala;
            const y = 150 - p[1] * escala;

            if (j === 0) c.moveTo(x, y);
            else c.lineTo(x, y);

        });

        c.closePath();

        c.fillStyle =
            `hsl(${s.color + i * 4}, 75%, ${40 + i % 4 * 9}%)`;

        c.strokeStyle = "#e0faff";
        c.lineWidth = 2;

        c.fill();
        c.stroke();

    });

}

// DESARROLLO PLANO ANIMADO

let animacionDesarrollo = 0;

function abrirDesarrollo() {

    if (observador) observador.disconnect();

    cancelAnimationFrame(animacionDesarrollo);

    visor.innerHTML = `
        <div class="desarrollo-layout">

            <div class="panel-visor">

                <canvas id="canvas-desarrollo"></canvas>

                <div class="controles-desarrollo">

                    <button id="desplegar-solido">
                        Desplegar sólido
                    </button>

                    <button id="pausar-desarrollo">
                        ⏸ Pausar
                    </button>

                    <button id="reiniciar-desarrollo">
                        ↻ Reiniciar
                    </button>

                </div>

                <div class="ayuda-visor">
                    Arrastra la figura para cambiar
                    el ángulo de observación.
                </div>

            </div>

            <div class="panel-informacion">

                <h2>Desarrollo plano</h2>

                <select id="selector-desarrollo"
                        class="selector-solido">

                    ${solidos.map((s, i) => `
                        <option value="${i}">
                            ${s.nombre}
                        </option>
                    `).join("")}

                </select>

                <div class="control-arista">

                    <label>
                        Longitud de arista
                        <strong id="arista-desarrollo">
                            4 cm
                        </strong>
                    </label>

                    <input type="range"
                           id="lado-desarrollo"
                           min="1" max="10"
                           value="4">

                </div>

                <div id="calculos-desarrollo"></div>

                <div class="mensaje-desarrollo">
                    El área total de un poliedro regular
                    es la suma de las áreas de todas
                    sus caras.
                </div>

                <div class="pie-teoria">
                    👑 Prof. Myking
                </div>

            </div>

        </div>
    `;

    const lienzo =
        document.getElementById("canvas-desarrollo");

    const c = lienzo.getContext("2d");

    const selector =
        document.getElementById("selector-desarrollo");

    const boton =
        document.getElementById("desplegar-solido");

    let indice = 1;
    let lado = 4;
    let progreso = 0;
    let destino = 0;
    let pausado = false;

    let giroX = 0.55;
    let giroY = 0.55;

    let arrastre = null;
    let anterior = 0;

    selector.value = indice;

    const sumar = (a, b) =>
        a.map((x, i) => x + b[i]);

    const multiplicar = (a, k) =>
        a.map(x => x * k);

    const centro = puntos =>
        [0, 1, 2].map(i =>
            puntos.reduce(
                (s, p) => s + p[i], 0
            ) / puntos.length
        );

    // ROTACIÓN ALREDEDOR DE UNA ARISTA

    function rotarEje(p, origen, eje, angulo) {

        const v = resta(p, origen);
        const n = normalizar(eje);

        const cos = Math.cos(angulo);
        const sin = Math.sin(angulo);

        return sumar(origen, sumar(
            sumar(
                multiplicar(v, cos),
                multiplicar(cruz(n, v), sin)
            ),
            multiplicar(
                n,
                producto(n, v) * (1 - cos)
            )
        ));

    }

    // NORMAL EXTERIOR DE UNA CARA

    function normalCara(puntos) {

        return normalizar(cruz(
            resta(puntos[1], puntos[0]),
            resta(puntos[2], puntos[0])
        ));

    }

    // CONSTRUIR ÁRBOL DE BISAGRAS

    function construirBisagras(solido) {

        const caras = solido.malla;
        const puntos = solido.puntos;

        const visitadas = new Set([0]);

        const nodos = [{
            cara: 0,
            padre: null,
            arista: null,
            angulo: 0
        }];

        const cola = [0];

        while (cola.length) {

            const actual = cola.shift();

            caras.forEach((cara, i) => {

                if (visitadas.has(i)) return;

                const comunes = caras[actual]
                    .filter(v => cara.includes(v));

                if (comunes.length !== 2) return;

                const eje = normalizar(
                    resta(
                        puntos[comunes[1]],
                        puntos[comunes[0]]
                    )
                );

                const n1 = normalCara(
                    cara.map(j => puntos[j])
                );

                const n2 = normalCara(
                    caras[actual].map(j => puntos[j])
                );

                const angulo = Math.atan2(
                    producto(eje, cruz(n1, n2)),
                    producto(n1, n2)
                );

                nodos.push({
                    cara: i,
                    padre: actual,
                    arista: comunes,
                    angulo
                });

                visitadas.add(i);
                cola.push(i);

            });

        }

        return nodos;

    }

    const bisagras = solidos.map(construirBisagras);

    // TRANSFORMACIÓN PROGRESIVA DE LAS CARAS

    function obtenerCaras(t) {

        const s = solidos[indice];
        const nodos = bisagras[indice];

        const transformaciones = new Map();

        const resultado = [];

        nodos.forEach(nodo => {

            let transformar;

            if (nodo.padre === null) {

                transformar = p => [...p];

            } else {

                const padre =
                    transformaciones.get(nodo.padre);

                const origen =
                    s.puntos[nodo.arista[0]];

                const eje = resta(
                    s.puntos[nodo.arista[1]],
                    origen
                );

                transformar = p => padre(
                    rotarEje(
                        p,
                        origen,
                        eje,
                        nodo.angulo * t
                    )
                );

            }

            transformaciones.set(
                nodo.cara,
                transformar
            );

            resultado.push({
                numero: nodo.cara + 1,
                puntos: s.malla[nodo.cara].map(
                    j => transformar(s.puntos[j])
                )
            });

        });

        return resultado;

    }

    // ORIENTAR LA CARA PRINCIPAL

    function orientar(p) {

        const s = solidos[indice];

        const base = s.malla[0].map(
            j => s.puntos[j]
        );

        const origen = centro(base);

        const n = normalCara(base);

        const u = normalizar(
            resta(base[1], base[0])
        );

        const v = cruz(n, u);

        const q = resta(p, origen);

        return [
            producto(q, u),
            producto(q, v),
            producto(q, n)
        ];

    }

    function vista(p) {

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

    function animar(tiempo) {

        if (!lienzo.isConnected) return;

        const dt = anterior
            ? Math.min((tiempo - anterior) / 1000, .05)
            : 0;

        anterior = tiempo;

        if (!pausado) {

            progreso += Math.sign(destino - progreso) *
                Math.min(
                    Math.abs(destino - progreso),
                    dt / 3
                );

        }

        const t = progreso * progreso *
            (3 - 2 * progreso);

        const w = lienzo.clientWidth;
        const h = lienzo.clientHeight;

        const dpr = Math.min(
            window.devicePixelRatio || 1, 2
        );

        if (
            lienzo.width !== Math.round(w * dpr) ||
            lienzo.height !== Math.round(h * dpr)
        ) {

            lienzo.width = Math.round(w * dpr);
            lienzo.height = Math.round(h * dpr);

        }

        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.clearRect(0, 0, w, h);

        let caras = obtenerCaras(t);

        caras = caras.map(f => ({
            ...f,
            puntos: f.puntos.map(p =>
                vista(orientar(p))
            )
        }));

        const todos = caras.flatMap(f => f.puntos);

        const minX = Math.min(...todos.map(p => p[0]));
        const maxX = Math.max(...todos.map(p => p[0]));

        const minY = Math.min(...todos.map(p => p[1]));
        const maxY = Math.max(...todos.map(p => p[1]));

        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;

        const escala = Math.min(
            w * .76 / Math.max(maxX - minX, .01),
            h * .76 / Math.max(maxY - minY, .01)
        );

        const proyectar = p => [
            w / 2 + (p[0] - cx) * escala,
            h / 2 - (p[1] - cy) * escala
        ];

        caras.sort((a, b) =>
            centro(a.puntos)[2] -
            centro(b.puntos)[2]
        );

        caras.forEach(cara => {

            c.beginPath();

            cara.puntos.forEach((p, i) => {

                const [x, y] = proyectar(p);

                if (i === 0) c.moveTo(x, y);
                else c.lineTo(x, y);

            });

            c.closePath();

            c.fillStyle =
                `hsl(${cara.numero * 137.5 % 360},
                72%, 48%)`;

            c.strokeStyle = "#e0faff";
            c.lineWidth = 2;

            c.fill();
            c.stroke();

            if (progreso > .9) {

                const [x, y] = proyectar(
                    centro(cara.puntos)
                );

                c.font = "bold 18px Arial";
                c.textAlign = "center";
                c.textBaseline = "middle";
                c.fillStyle = "white";

                c.fillText(cara.numero, x, y);

            }

        });

        animacionDesarrollo =
            requestAnimationFrame(animar);

    }

    // CÁLCULOS DEL ÁREA

    function actualizarCalculos() {

        const s = solidos[indice];

        document.getElementById("arista-desarrollo")
            .textContent = `${lado} cm`;

        document.getElementById("calculos-desarrollo")
            .innerHTML = `

            <div class="formula-teoria">

                <span>Número de caras</span>

                <strong>${s.caras}</strong>

            </div>

            <div class="formula-teoria">

                <span>Área de una cara</span>

                <strong>
                    ≈ ${(s.area(lado) / s.caras)
                        .toFixed(2)} cm²
                </strong>

            </div>

            <div class="formula-teoria">

                <span>Área total</span>

                <strong>
                    A<sub>T</sub> =
                    ${s.formulaArea}
                </strong>

                <div class="resultado-poliedro">

                    ≈ ${s.area(lado).toFixed(2)} cm²

                </div>

            </div>

        `;

    }

    // BOTÓN DESPLEGAR Y PLEGAR

    boton.addEventListener("click", () => {

        destino = destino === 1 ? 0 : 1;

        boton.textContent = destino
            ? "Plegar sólido"
            : "Desplegar sólido";

    });

    // PAUSAR ANIMACIÓN

    document.getElementById("pausar-desarrollo")
        .addEventListener("click", e => {

            pausado = !pausado;

            e.target.textContent = pausado
                ? "▶ Continuar"
                : "⏸ Pausar";

        });

    // REINICIAR

    document.getElementById("reiniciar-desarrollo")
        .addEventListener("click", () => {

            progreso = 0;
            destino = 0;
            pausado = false;

            giroX = 0.55;
            giroY = 0.55;

            boton.textContent = "Desplegar sólido";

            document.getElementById("pausar-desarrollo")
                .textContent = "⏸ Pausar";

        });

    // CAMBIAR POLIEDRO

    selector.addEventListener("change", e => {

        indice = Number(e.target.value);

        progreso = 0;
        destino = 0;

        boton.textContent = "Desplegar sólido";

        actualizarCalculos();

    });

    document.getElementById("lado-desarrollo")
        .addEventListener("input", e => {

            lado = Number(e.target.value);

            actualizarCalculos();

        });

    // ROTACIÓN CON MOUSE O DEDO

    lienzo.addEventListener("pointerdown", e => {

        lienzo.setPointerCapture(e.pointerId);

        arrastre = {
            x: e.clientX,
            y: e.clientY
        };

    });

    lienzo.addEventListener("pointermove", e => {

        if (!arrastre) return;

        giroY += (e.clientX - arrastre.x) * .009;
        giroX += (e.clientY - arrastre.y) * .009;

        arrastre = {
            x: e.clientX,
            y: e.clientY
        };

    });

    lienzo.addEventListener("pointerup", () => {
        arrastre = null;
    });

    lienzo.addEventListener("pointercancel", () => {
        arrastre = null;
    });

    actualizarCalculos();

    animacionDesarrollo =
        requestAnimationFrame(animar);

}

    // NAVEGACIÓN ENTRE PANELES

    function seleccionarPanel(panel) {
        cancelAnimationFrame(animacionDesarrollo);

        document.querySelectorAll(".menu-poliedros button")
            .forEach(boton => {

                boton.classList.toggle(
                    "activo",
                    boton.dataset.panel === panel
                );

            });

        if (panel === "explorador") {

    abrirExplorador();

} else if (panel === "teoria") {

    if (observador) observador.disconnect();

    abrirTeoria();

} else if (panel === "desarrollo") {

    abrirDesarrollo();

} else {

            if (observador) observador.disconnect();

            const titulos = {
                teoria: "Teoría de poliedros regulares",
                desarrollo: "Desarrollo plano",
                ejercicios: "Ejercicios de repaso"
            };

            visor.innerHTML = `
                <div class="panel-informacion">
                    <h2>${titulos[panel]}</h2>
                    <p>Sección en preparación.</p>
                </div>
            `;

        }

    }

    document.querySelectorAll(".menu-poliedros button")
        .forEach(boton => {

            boton.addEventListener("click", () => {
                seleccionarPanel(boton.dataset.panel);
            });

        });

    window.abrirPoliedros = function () {

        document.getElementById("temario").hidden = true;

        modulo.hidden = false;

        seleccionarPanel("explorador");

        window.scrollTo(0, 0);

    };

    document.getElementById("volver-mapa")
        .addEventListener("click", () => {

            modulo.hidden = true;

            document.getElementById("temario").hidden = false;

            window.scrollTo(0, 0);

        });

})();
