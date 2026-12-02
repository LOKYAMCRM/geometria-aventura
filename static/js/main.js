
const temas = [
    {
        numero: "01",
        titulo: "Poliedros regulares",
        escenario: "La cueva de los cristales",
        icono: "💎",
        color: "#c4b5fd"
    },
    {
        numero: "02",
        titulo: "Clasificación de prismas",
        escenario: "La ciudad perdida",
        icono: "🏙️",
        color: "#93c5fd"
    },
    {
        numero: "03",
        titulo: "Área del prisma",
        escenario: "Los grandes constructores",
        icono: "🏗️",
        color: "#fde68a"
    },
    {
        numero: "04",
        titulo: "Volumen del prisma",
        escenario: "La fábrica misteriosa",
        icono: "📦",
        color: "#fdba74"
    },
    {
        numero: "05",
        titulo: "Área del cilindro",
        escenario: "El planeta de los robots",
        icono: "🤖",
        color: "#a5f3fc"
    },
    {
        numero: "06",
        titulo: "Volumen del cilindro",
        escenario: "La aventura submarina",
        icono: "🌊",
        color: "#86efac"
    },
    {
        numero: "07",
        titulo: "Pirámides",
        escenario: "Exploradores de Egipto",
        icono: "🏜️",
        color: "#fcd34d"
    },
    {
        numero: "08",
        titulo: "Conos",
        escenario: "La isla volcánica",
        icono: "🌋",
        color: "#fda4af"
    }
];

const portada = document.getElementById("portada");
const temario = document.getElementById("temario");
const mundos = document.getElementById("mundos");

// GENERAR LOS OCHO MUNDOS


// NAVEGACIÓN DEL MAPA INTERACTIVO

document.querySelectorAll(".zona-mundo")
    .forEach((boton) => {

        boton.addEventListener("click", () => {

            const numero =
                Number(boton.dataset.mundo);

            const tema = temas[numero - 1];

            
if (numero === 1) {

    window.abrirPoliedros();

} else if ([2, 3, 4].includes(numero)) {

    window.abrirPrismas(numero);

} else if ([5, 6].includes(numero)) {

    window.abrirCilindros(numero);

} else if (numero === 7) {

    window.abrirPiramides();

} else {

    alert(
        tema.titulo + "\n" +
        tema.escenario
    );

}


        });

    });


// COMENZAR LA CLASE

document.getElementById("comenzar")
    .addEventListener("click", () => {

        portada.hidden = true;
        temario.hidden = false;

        window.scrollTo(0, 0);
    });

// REGRESAR A LA PORTADA

document.getElementById("volver")
    .addEventListener("click", () => {

        temario.hidden = true;
        portada.hidden = false;

        window.scrollTo(0, 0);
    });

// PANTALLA COMPLETA CON LA TECLA F

document.addEventListener("keydown", (event) => {

    if (event.key.toLowerCase() === "f") {

        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }

    }

});

const estudiantes = [
    "Daniel Darío",
    "Abdiel Bryan",
    "Dhayiro Fernando",
    "Jhade Brianna",
    "Jhamir Jheremy",
    "Marcia Aracelli",
    "Jheyson",
    "Hannah Jatressi",
    "Yuliet Camila",
    "Sonia Isabel",
    "Greiss Jimena",
    "Dayiro Schneider",
    "Álvaro Nahuel",
    "Alizeé Fátima",
    "Cristofer Mauricio",
    "Maili Esperanza",
    "Stefano Valentino",
    "Samir Eddy",
    "Frank Diego",
    "Samira Aiza",
    "Jack Kaled",
    "Alexis Eyhal",
    "Thiago Sebastián",
    "Xandria Aleshka"
];

const coloresEstudiantes = [
    "#dbeafe",
    "#fce7f3",
    "#fef3c7",
    "#dcfce7",
    "#ede9fe",
    "#ffedd5"
];

const listaEstudiantes =
    document.getElementById("lista-estudiantes");

estudiantes.forEach((nombre, i) => {

    const tarjeta = document.createElement("div");

    tarjeta.className = "tarjeta-estudiante";

    tarjeta.style.background =
        coloresEstudiantes[i % coloresEstudiantes.length];

    tarjeta.style.animationDelay = `${i * 0.07}s`;

    tarjeta.innerHTML = `
        <div class="estrella-estudiante">★</div>
        <h3>${nombre}</h3>
    `;

    listaEstudiantes.appendChild(tarjeta);

});

const seccionEstudiantes =
    document.getElementById("estudiantes");

document.getElementById("ver-estudiantes")
    .addEventListener("click", () => {

        portada.hidden = true;
        temario.hidden = true;
        seccionEstudiantes.hidden = false;

        window.scrollTo(0, 0);

    });

document.getElementById("regresar-estudiantes")
    .addEventListener("click", () => {

        seccionEstudiantes.hidden = true;
        portada.hidden = false;

        window.scrollTo(0, 0);

    });
