
// =========================================
// CONFIGURACIÓN Y ELEMENTOS DEL DOM
// =========================================

const API_URL = "https://pokeapi.co/api/v2/pokemon";

const LIMITE_POKEMON = 151;
const POKEMON_POR_PAGINA = 20;

const buscarPokemon = document.querySelector("#buscarPokemon");
const tipoPokemon = document.querySelector("#tipoPokemon");
const contadorPokemon = document.querySelector("#contadorPokemon");
const cargando = document.querySelector("#cargando");
const sinResultados = document.querySelector("#sinResultados");
const contenedorPokemon = document.querySelector("#contenedorPokemon");
const cargarMas = document.querySelector("#cargarMas");

const mostrarFavoritos = document.querySelector("#mostrarFavoritos");
const contadorFavoritos = document.querySelector("#contadorFavoritos");

let listaPokemon = [];
let pokemonFiltrados = [];

let cantidadVisible = POKEMON_POR_PAGINA;

let soloFavoritos = false;
let favoritos = cargarFavoritos();

let audioPokemon = null;


// =========================================
// TRADUCCIONES
// =========================================

const tiposTraducidos = {
    normal: "Normal",
    fire: "Fuego",
    water: "Agua",
    grass: "Planta",
    electric: "Eléctrico",
    ice: "Hielo",
    fighting: "Lucha",
    poison: "Veneno",
    ground: "Tierra",
    flying: "Volador",
    psychic: "Psíquico",
    bug: "Bicho",
    rock: "Roca",
    ghost: "Fantasma",
    dragon: "Dragón",
    dark: "Siniestro",
    steel: "Acero",
    fairy: "Hada"
};

const estadisticasTraducidas = {
    hp: "Vida",
    attack: "Ataque",
    defense: "Defensa",
    "special-attack": "Ataque especial",
    "special-defense": "Defensa especial",
    speed: "Velocidad"
};


// =========================================
// FUNCIONES AUXILIARES
// =========================================

function capitalizar(texto) {

    return texto.charAt(0).toUpperCase() +
           texto.slice(1);

}


function formatearNumero(id) {

    return String(id).padStart(3, "0");

}


function mostrarNotificacion(titulo, mensaje, icono) {

    Swal.fire({

        title: titulo,
        text: mensaje,
        icon: icono,
        confirmButtonColor: "#e3350d"

    });

}


// =========================================
// OBTENER IMAGEN NORMAL
// =========================================

function imagenPokemon(pokemon) {

    return pokemon.sprites.other?.["official-artwork"]?.front_default
        || pokemon.sprites.front_default;

}


// =========================================
// OBTENER IMAGEN SHINY
// =========================================

function imagenPokemonShiny(pokemon) {

    return pokemon.sprites.other?.["official-artwork"]?.front_shiny
        || pokemon.sprites.front_shiny;

}


// =========================================
// GENERAR ETIQUETAS DE TIPOS
// =========================================

function generarTipos(pokemon) {

    return pokemon.types.map(({ type }) => {

        return `

            <span class="tipo ${type.name}">

                ${tiposTraducidos[type.name] || type.name}

            </span>

        `;

    }).join("");

}


// =========================================
// REPRODUCIR SONIDO DEL POKÉMON
// =========================================

function reproducirSonidoPokemon(pokemon) {

    const sonido =
        pokemon.cries?.latest ||
        pokemon.cries?.legacy;

    // Detener el sonido anterior

    if (audioPokemon) {

        audioPokemon.pause();

        audioPokemon.currentTime = 0;

        audioPokemon = null;

    }

    // Comprobar si existe un sonido

    if (!sonido) return;

    // Crear audio

    audioPokemon = new Audio(sonido);

    // Volumen al 25%

    audioPokemon.volume = 0.25;

    // Reproducir sonido

    audioPokemon.play().catch(error => {

        if (error.name !== "AbortError") {

            console.warn(

                "No se pudo reproducir el sonido:",

                error

            );

        }

    });

}


// =========================================
// CONFIGURAR VERSIÓN SHINY
// =========================================

function configurarShiny(pokemon, popup) {

    const boton = popup.querySelector("#btnShiny");

    const imagen = popup.querySelector(".swal2-image");

    const indicador = popup.querySelector("#indicadorShiny");

    const imagenShiny = imagenPokemonShiny(pokemon);

    let modoShiny = false;

    if (!boton || !imagen || !indicador) return;

    // Comprobar disponibilidad

    if (!imagenShiny) {

        boton.disabled = true;

        boton.textContent = "Shiny no disponible";

        return;

    }

    // Alternar entre normal y Shiny

    boton.addEventListener("click", () => {

        modoShiny = !modoShiny;

        imagen.src = modoShiny

            ? imagenShiny

            : imagenPokemon(pokemon);

        imagen.alt = capitalizar(pokemon.name)
            + (modoShiny ? " Shiny" : "");

        boton.classList.toggle(

            "shiny-activo",

            modoShiny

        );

        boton.setAttribute(

            "aria-pressed",

            String(modoShiny)

        );

        popup.classList.toggle(

            "pokemon-shiny",

            modoShiny

        );

        indicador.hidden = !modoShiny;

        boton.textContent = modoShiny

            ? "Volver a versión normal"

            : "✦ Ver versión Shiny";

        // Reiniciar animación

        imagen.classList.remove("animacion-shiny");

        // Activar efectos Shiny

        if (modoShiny) {

            reproducirSonidoPokemon(pokemon);

            void imagen.offsetWidth;

            imagen.classList.add("animacion-shiny");

            crearDestellosShiny(popup);

        }

    });

}


// =========================================
// CREAR DESTELLOS DORADOS
// =========================================

function crearDestellosShiny(popup) {

    const anteriores = popup.querySelector(
        ".destellos-shiny"
    );

    if (anteriores) {

        anteriores.remove();

    }

    const contenedor = document.createElement("div");

    contenedor.className = "destellos-shiny";

    contenedor.setAttribute("aria-hidden", "true");

    const cantidadDestellos = 12;

    for (let i = 0; i < cantidadDestellos; i++) {

        const estrella = document.createElement("span");

        estrella.className = "destello-shiny";

        estrella.textContent = i % 2 === 0 ? "✦" : "✧";

        estrella.style.setProperty(

            "--posicion-x",

            `${Math.random() * 90 + 5}%`

        );

        estrella.style.setProperty(

            "--posicion-y",

            `${Math.random() * 85 + 5}%`

        );

        estrella.style.setProperty(

            "--retraso",

            `${Math.random() * 0.35}s`

        );

        estrella.style.setProperty(

            "--tamano",

            `${Math.random() * 18 + 12}px`

        );

        contenedor.appendChild(estrella);

    }

    popup.appendChild(contenedor);

    setTimeout(() => {

        contenedor.remove();

    }, 1500);

}


// =========================================
// PETICIONES A LA API
// =========================================

async function obtenerDatos(url) {

    const respuesta = await fetch(url);

    if (!respuesta.ok) {

        throw new Error(

            `Error HTTP: ${respuesta.status}`

        );

    }

    return await respuesta.json();

}


// =========================================
// OBTENER LOS 151 POKÉMON
// =========================================

async function obtenerPokemon() {

    cargando.hidden = false;

    buscarPokemon.disabled = true;
    tipoPokemon.disabled = true;
    mostrarFavoritos.disabled = true;

    cargarMas.hidden = true;
    sinResultados.hidden = true;

    try {

        const datos = await obtenerDatos(

            `${API_URL}?limit=${LIMITE_POKEMON}`

        );

        const resultados = [];

        for (
            let i = 0;
            i < datos.results.length;
            i += 20
        ) {

            const grupo = datos.results.slice(

                i,

                i + 20

            );

            const detalles = await Promise.all(

                grupo.map(pokemon =>

                    obtenerDatos(pokemon.url)

                )

            );

            resultados.push(...detalles);

            cargando.querySelector("p").textContent =
                `Cargando Pokémon... ${resultados.length} de ${LIMITE_POKEMON}`;

        }

        listaPokemon = resultados.sort(

            (a, b) => a.id - b.id

        );

        pokemonFiltrados = [...listaPokemon];

        filtrarPokemon();

        mostrarNotificacion(

            "¡Pokédex lista!",

            "Los Pokémon se cargaron correctamente.",

            "success"

        );

    } catch (error) {

        console.error(error);

        contadorPokemon.textContent =
            "No se pudo cargar el catálogo.";

        mostrarNotificacion(

            "Error",

            "No se pudieron cargar los Pokémon. Intentá nuevamente.",

            "error"

        );

    } finally {

        cargando.hidden = true;

        buscarPokemon.disabled = false;
        tipoPokemon.disabled = false;
        mostrarFavoritos.disabled = false;

    }

}


// =========================================
// RENDERIZAR TARJETAS
// =========================================

function renderizarPokemon() {

    contenedorPokemon.innerHTML = "";

    const visibles = pokemonFiltrados.slice(

        0,

        cantidadVisible

    );

    visibles.forEach(pokemon => {

        const tarjeta = document.createElement("article");

        tarjeta.className =
            `pokemon-card ${pokemon.types[0].type.name}`;

        const favorito = esFavorito(pokemon.id);

        tarjeta.innerHTML = `

            <div class="pokemon-card-superior">

                <button
                    type="button"
                    class="btn-corazon ${favorito ? "favorito-activo" : ""}"
                    aria-label="${favorito ? "Quitar de favoritos" : "Añadir a favoritos"}: ${capitalizar(pokemon.name)}"
                    aria-pressed="${favorito}"
                    title="${favorito ? "Quitar de favoritos" : "Añadir a favoritos"}"
                >

                    ${favorito ? "♥" : "♡"}

                </button>

                <span class="pokemon-numero">

                    #${formatearNumero(pokemon.id)}

                </span>

            </div>

            <img
                class="pokemon-imagen"
                src="${imagenPokemon(pokemon)}"
                alt="${capitalizar(pokemon.name)}"
                loading="lazy"
            >

            <h3 class="pokemon-nombre">

                ${capitalizar(pokemon.name)}

            </h3>

            <div class="pokemon-tipos">

                ${generarTipos(pokemon)}

            </div>

            <button
                type="button"
                class="btn-detalles"
            >

                Ver detalles

            </button>

        `;

        // Abrir detalles

        tarjeta.querySelector(".btn-detalles")
            .addEventListener("click", () => {

                mostrarDetalles(pokemon.id);

            });

        // Añadir o quitar favoritos

        tarjeta.querySelector(".btn-corazon")
            .addEventListener("click", () => {

                alternarFavorito(pokemon.id);

            });

        contenedorPokemon.appendChild(tarjeta);

    });

    contadorPokemon.textContent =
        `Mostrando ${visibles.length} de ${pokemonFiltrados.length} Pokémon`;

    sinResultados.hidden =
        pokemonFiltrados.length !== 0;

    sinResultados.textContent = soloFavoritos

        ? "No se encontraron Pokémon favoritos con estos filtros."

        : "No se encontraron Pokémon con estos filtros.";

    cargarMas.hidden =
        visibles.length >= pokemonFiltrados.length;

}


// =========================================
// BUSCADOR Y FILTROS
// =========================================

function filtrarPokemon() {

    const busqueda = buscarPokemon.value
        .trim()
        .toLowerCase();

    const tipo = tipoPokemon.value;

    pokemonFiltrados = listaPokemon.filter(pokemon => {

        const coincideNombre =
            pokemon.name.includes(busqueda);

        const coincideNumero =
            /^\d+$/.test(busqueda) &&
            pokemon.id === Number(busqueda);

        const coincideTipo =
            !tipo ||
            tipo === "todos" ||
            tipo === "all" ||
            pokemon.types.some(

                ({ type }) => type.name === tipo

            );

        const coincideFavorito =
            !soloFavoritos ||
            esFavorito(pokemon.id);

        return (

            (coincideNombre || coincideNumero) &&

            coincideTipo &&

            coincideFavorito

        );

    });

    cantidadVisible = POKEMON_POR_PAGINA;

    renderizarPokemon();

}


// =========================================
// CARGAR MÁS POKÉMON
// =========================================

function mostrarMasPokemon() {

    cantidadVisible += POKEMON_POR_PAGINA;

    renderizarPokemon();

}


// =========================================
// VENTANA DE DETALLES
// =========================================

function mostrarDetalles(id) {

    const pokemon = listaPokemon.find(

        pokemon => pokemon.id === id

    );

    if (!pokemon) return;

    // Reproducir sonido

    reproducirSonidoPokemon(pokemon);

    // Obtener habilidades

    const habilidades = pokemon.abilities.map(

        ({ ability }) => {

            return capitalizar(

                ability.name.replaceAll("-", " ")

            );

        }

    ).join(", ");

    // Generar estadísticas

    const estadisticas = pokemon.stats.map(

        ({ stat, base_stat }) => {

            const porcentaje = Math.min(

                100,

                base_stat / 255 * 100

            );

            return `

                <div class="estadistica">

                    <div class="estadistica-info">

                        <strong>

                            ${estadisticasTraducidas[stat.name] || stat.name}

                        </strong>

                        <span>${base_stat}</span>

                    </div>

                    <div class="estadistica-fondo">

                        <div
                            class="estadistica-barra"
                            style="width: ${porcentaje}%"
                        ></div>

                    </div>

                </div>

            `;

        }

    ).join("");

    // Mostrar detalles

    Swal.fire({

        title: capitalizar(pokemon.name),

        imageUrl: imagenPokemon(pokemon),

        imageWidth: 180,

        imageHeight: 180,

        imageAlt: capitalizar(pokemon.name),

        width: 750,

        html: `

            <div class="pokemon-detalles">

                <!-- VERSIÓN SHINY -->

                <div class="controles-shiny">

                    <span
                        id="indicadorShiny"
                        class="indicador-shiny"
                        aria-live="polite"
                        hidden
                    >

                        ✦ Pokémon variocolor ✦

                    </span>

                    <button
                        type="button"
                        id="btnShiny"
                        class="btn-shiny"
                        aria-pressed="false"
                    >

                        ✦ Ver versión Shiny

                    </button>

                </div>

                <!-- INFORMACIÓN -->

                <p>

                    <strong>Número:</strong>

                    #${formatearNumero(pokemon.id)}

                </p>

                <div class="detalles-tipos">

                    <strong>Tipo:</strong>

                    ${generarTipos(pokemon)}

                </div>

                <p>

                    <strong>Altura:</strong>

                    ${pokemon.height / 10} m

                </p>

                <p>

                    <strong>Peso:</strong>

                    ${pokemon.weight / 10} kg

                </p>

                <p>

                    <strong>Habilidades:</strong>

                    ${habilidades}

                </p>

                <!-- ESTADÍSTICAS -->

                <h3>Estadísticas</h3>

                ${estadisticas}

                <!-- EVOLUCIONES -->

                <h3>Cadena evolutiva</h3>

                <div
                    id="contenedorEvoluciones"
                    class="cadena-evolutiva"
                    aria-live="polite"
                ></div>

            </div>

        `,

        confirmButtonText: "Cerrar",

        confirmButtonColor: "#e3350d",

        didOpen: (popup) => {

            // Configurar botón Shiny

            configurarShiny(pokemon, popup);

            // Cargar evoluciones

            const contenedor = popup.querySelector(

                "#contenedorEvoluciones"

            );

            cargarEvoluciones(pokemon, contenedor);

        }

    });

}


// =========================================
// OBTENER CADENA EVOLUTIVA
// =========================================

async function obtenerEvoluciones(pokemon) {

    const especie = await obtenerDatos(

        pokemon.species.url

    );

    const evolucion = await obtenerDatos(

        especie.evolution_chain.url

    );

    return evolucion.chain;

}


// =========================================
// GENERAR TARJETAS DE EVOLUCIONES
// =========================================

function generarCadenaEvolutiva(cadena, idActual) {

    const id = Number(

        cadena.species.url
            .split("/")
            .filter(Boolean)
            .pop()

    );

    const nombre = capitalizar(

        cadena.species.name

    );

    const imagen =
        `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

    const seleccionado = id === idActual

        ? "evolucion-actual"

        : "";

    let contenido = `

        <div class="evolucion-rama">

            <div class="evolucion-card ${seleccionado}">

                <img
                    src="${imagen}"
                    alt="${nombre}"
                    loading="lazy"
                >

                <span class="evolucion-numero">

                    #${formatearNumero(id)}

                </span>

                <strong>${nombre}</strong>

            </div>

    `;

    if (cadena.evolves_to.length > 0) {

        contenido += `

            <div
                class="evolucion-flecha"
                aria-hidden="true"
            >

                ↓

            </div>

            <div class="evolucion-hijos">

        `;

        cadena.evolves_to.forEach(evolucion => {

            contenido += generarCadenaEvolutiva(

                evolucion,

                idActual

            );

        });

        contenido += `</div>`;

    }

    contenido += `</div>`;

    return contenido;

}


// =========================================
// CARGAR EVOLUCIONES
// =========================================

async function cargarEvoluciones(pokemon, contenedor) {

    if (!contenedor) return;

    contenedor.innerHTML = `

        <div class="evolucion-cargando">

            <div
                class="spinner"
                aria-hidden="true"
            ></div>

            <p>Cargando evoluciones...</p>

        </div>

    `;

    try {

        const cadena = await obtenerEvoluciones(pokemon);

        if (cadena.evolves_to.length === 0) {

            contenedor.innerHTML = `

                <p class="sin-evoluciones">

                    Este Pokémon no tiene evoluciones.

                </p>

            `;

        } else {

            contenedor.innerHTML = generarCadenaEvolutiva(

                cadena,

                pokemon.id

            );

        }

    } catch (error) {

        console.error(

            "Error al obtener evoluciones:",

            error

        );

        contenedor.innerHTML = `

            <p class="error-evoluciones">

                No se pudieron cargar las evoluciones.

            </p>

        `;

    }

}


// =========================================
// CARGAR FAVORITOS DESDE LOCALSTORAGE
// =========================================

function cargarFavoritos() {

    try {

        const datos = JSON.parse(

            localStorage.getItem("pokedexFavoritos") || "[]"

        );

        if (!Array.isArray(datos)) {

            return [];

        }

        return [...new Set(datos.filter(id =>

            Number.isInteger(id) &&
            id >= 1 &&
            id <= LIMITE_POKEMON

        ))];

    } catch (error) {

        console.error(

            "Error al cargar favoritos:",

            error

        );

        return [];

    }

}


// =========================================
// GUARDAR FAVORITOS
// =========================================

function guardarFavoritos() {

    localStorage.setItem(

        "pokedexFavoritos",

        JSON.stringify(favoritos)

    );

}


// =========================================
// COMPROBAR SI ES FAVORITO
// =========================================

function esFavorito(id) {

    return favoritos.includes(id);

}


// =========================================
// ACTUALIZAR CONTADOR DE FAVORITOS
// =========================================

function actualizarContadorFavoritos() {

    contadorFavoritos.textContent = favoritos.length;

}


// =========================================
// AÑADIR O QUITAR FAVORITO
// =========================================

function alternarFavorito(id) {

    const pokemon = listaPokemon.find(

        pokemon => pokemon.id === id

    );

    if (!pokemon) return;

    const favoritosAnteriores = [...favoritos];

    let mensaje;

    let nuevoFavorito = false;

    // Quitar de favoritos

    if (esFavorito(id)) {

        favoritos = favoritos.filter(

            favorito => favorito !== id

        );

        mensaje =
            `${capitalizar(pokemon.name)} eliminado de favoritos`;

    } else {

        // Añadir a favoritos

        favoritos.push(id);

        nuevoFavorito = true;

        mensaje =
            `${capitalizar(pokemon.name)} añadido a favoritos`;

    }

    // Guardar cambios

    try {

        guardarFavoritos();

    } catch (error) {

        favoritos = favoritosAnteriores;

        console.error(error);

        mostrarNotificacion(

            "Error",

            "No se pudieron guardar los favoritos.",

            "error"

        );

        return;

    }

    // Reproducir sonido al añadir

    if (nuevoFavorito) {

        reproducirSonidoPokemon(pokemon);

    }

    actualizarContadorFavoritos();

    // Actualizar catálogo de favoritos

    if (soloFavoritos) {

        pokemonFiltrados = pokemonFiltrados.filter(

            pokemon => esFavorito(pokemon.id)

        );

    }

    renderizarPokemon();

    // Notificación

    Swal.fire({

        toast: true,

        position: "top-end",

        icon: "success",

        title: mensaje,

        showConfirmButton: false,

        timer: 1800,

        timerProgressBar: true

    });

}


// =========================================
// MOSTRAR SOLAMENTE FAVORITOS
// =========================================

function alternarFiltroFavoritos() {

    soloFavoritos = !soloFavoritos;

    mostrarFavoritos.classList.toggle(

        "activo",

        soloFavoritos

    );

    mostrarFavoritos.setAttribute(

        "aria-pressed",

        String(soloFavoritos)

    );

    filtrarPokemon();

}


// =========================================
// EVENTOS
// =========================================

buscarPokemon.addEventListener(

    "input",

    filtrarPokemon

);

tipoPokemon.addEventListener(

    "change",

    filtrarPokemon

);

cargarMas.addEventListener(

    "click",

    mostrarMasPokemon

);

mostrarFavoritos.addEventListener(

    "click",

    alternarFiltroFavoritos

);


// =========================================
// INICIAR POKÉDEX
// =========================================

actualizarContadorFavoritos();

obtenerPokemon();
