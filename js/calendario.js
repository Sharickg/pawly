// ========================================
// 1. ELEMENTOS DEL HTML Y ESTADO
// ========================================

const gridDias = document.getElementById("grid-dias");
const mesActualTexto = document.getElementById("mes-actual");
const listaEventos = document.getElementById("lista-eventos");
const eventosVacio = document.getElementById("eventos-vacio");
const tituloLista = document.getElementById("titulo-lista-eventos");
const btnVerTodos = document.getElementById("btn-ver-todos");

const modalEvento = document.getElementById("modal-evento");
const formEvento = document.getElementById("form-evento");
const selectMascota = document.getElementById("evento-mascota");
const filtroMascotaSelect = document.getElementById("filtro-mascota");
const botonesCategoria = document.querySelectorAll(".leyenda-categorias .badge-cat");

let eventos = JSON.parse(localStorage.getItem("pawly_eventos")) || [];
let fechaNavegacion = new Date();
let fechaFiltro = null;
let categoriaFiltro = "Todas";
let mascotaFiltro = "Todas";

const meses = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

function guardarEventos() {
    localStorage.setItem("pawly_eventos", JSON.stringify(eventos));
}

function claseCategoria(categoria) {
    const mapa = {
        "Vacuna": "cat-vacuna",
        "Desparasitación": "cat-desparasitacion",
        "Veterinario": "cat-veterinario",
        "Higiene": "cat-higiene",
        "Otro": "cat-otro"
    };
    return mapa[categoria] || "cat-otro";
}

// ========================================
// 2. CARGAR MASCOTAS EN SELECTS
// ========================================

function cargarOpcionesMascotas() {
    const mascotasGuardadas = JSON.parse(localStorage.getItem("mascotas")) || [];

    // Select del modal
    selectMascota.innerHTML = '<option value="">Selecciona una mascota</option>';
    // Select del filtro superior
    filtroMascotaSelect.innerHTML = '<option value="Todas">Todas las mascotas</option>';

    if (mascotasGuardadas.length === 0) {
        const opcionGeneral = document.createElement("option");
        opcionGeneral.value = "Mi mascota";
        opcionGeneral.textContent = "Mi mascota (sin perfil creado aún)";
        selectMascota.appendChild(opcionGeneral);
        return;
    }

    mascotasGuardadas.forEach((m) => {
        const optModal = document.createElement("option");
        optModal.value = m.nombre;
        optModal.textContent = `${m.nombre} (${m.especie})`;
        selectMascota.appendChild(optModal);

        const optFiltro = document.createElement("option");
        optFiltro.value = m.nombre;
        optFiltro.textContent = m.nombre;
        filtroMascotaSelect.appendChild(optFiltro);
    });

    filtroMascotaSelect.value = mascotaFiltro;
}

// ========================================
// 3. FILTRADO COMBINADO
// ========================================

function obtenerEventosFiltrados({ incluirFecha = true } = {}) {
    return eventos
        .filter((ev) => {
            const coincideCategoria = categoriaFiltro === "Todas" || ev.categoria === categoriaFiltro;
            const coincideMascota = mascotaFiltro === "Todas" || ev.mascota === mascotaFiltro;
            const coincideFecha = !incluirFecha || !fechaFiltro || ev.fecha === fechaFiltro;
            return coincideCategoria && coincideMascota && coincideFecha;
        })
        .sort((a, b) => a.fecha.localeCompare(b.fecha));
}

// ========================================
// 4. DIBUJAR CALENDARIO CON PUNTOS DE COLOR
// ========================================

function formatoISO(anio, mes, dia) {
    const m = String(mes + 1).padStart(2, "0");
    const d = String(dia).padStart(2, "0");
    return `${anio}-${m}-${d}`;
}

function renderizarCalendario() {
    gridDias.replaceChildren();

    const anio = fechaNavegacion.getFullYear();
    const mes = fechaNavegacion.getMonth();
    mesActualTexto.textContent = `${meses[mes]} ${anio}`;

    const primerDiaSemana = (new Date(anio, mes, 1).getDay() + 6) % 7;
    const totalDiasMes = new Date(anio, mes + 1, 0).getDate();

    const hoy = new Date();
    const hoyISO = formatoISO(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

    // Eventos que cumplen el filtro de categoría y mascota para pintar los puntos del mes
    const eventosVisiblesMes = obtenerEventosFiltrados({ incluirFecha: false });

    for (let i = 0; i < primerDiaSemana; i++) {
        const vacio = document.createElement("div");
        vacio.classList.add("dia-celda", "vacio");
        gridDias.appendChild(vacio);
    }

    for (let dia = 1; dia <= totalDiasMes; dia++) {
        const fechaISO = formatoISO(anio, mes, dia);
        const celda = document.createElement("button");
        celda.type = "button";
        celda.classList.add("dia-celda");

        if (fechaISO === hoyISO) celda.classList.add("hoy");
        if (fechaISO === fechaFiltro) celda.classList.add("seleccionado");

        const numero = document.createElement("span");
        numero.textContent = dia;

        const puntos = document.createElement("div");
        puntos.classList.add("puntos-evento");

        const eventosDelDia = eventosVisiblesMes.filter((ev) => ev.fecha === fechaISO);
        eventosDelDia.slice(0, 4).forEach((ev) => {
            const punto = document.createElement("span");
            punto.classList.add("punto", claseCategoria(ev.categoria));
            puntos.appendChild(punto);
        });

        celda.append(numero, puntos);

        celda.addEventListener("click", () => {
            fechaFiltro = fechaFiltro === fechaISO ? null : fechaISO;
            renderizarCalendario();
            renderizarListaEventos();
        });

        gridDias.appendChild(celda);
    }
}

// ========================================
// 5. LISTA LATERAL DE EVENTOS
// ========================================

function renderizarListaEventos() {
    listaEventos.replaceChildren();

    const filtrados = obtenerEventosFiltrados({ incluirFecha: true });
    const hayAlgunFiltro = Boolean(fechaFiltro || categoriaFiltro !== "Todas" || mascotaFiltro !== "Todas");

    if (fechaFiltro) {
        tituloLista.textContent = `Cuidados del ${fechaFiltro}`;
    } else if (mascotaFiltro !== "Todas") {
        tituloLista.textContent = `Cuidados de ${mascotaFiltro}`;
    } else if (categoriaFiltro !== "Todas") {
        tituloLista.textContent = `Cuidados · ${categoriaFiltro}`;
    } else {
        tituloLista.textContent = "Próximos cuidados";
    }

    btnVerTodos.hidden = !hayAlgunFiltro;

    if (filtrados.length === 0) {
        eventosVacio.style.display = "block";
        return;
    }

    eventosVacio.style.display = "none";

    filtrados.forEach((ev) => {
        const card = document.createElement("article");
        card.classList.add("item-evento");
        if (ev.completado) card.classList.add("completado");

        const top = document.createElement("div");
        top.classList.add("item-evento__top");

        const badge = document.createElement("span");
        badge.classList.add("badge-cat", claseCategoria(ev.categoria));
        badge.textContent = ev.categoria;

        const fechaTxt = document.createElement("small");
        fechaTxt.textContent = ev.hora ? `${ev.fecha} · ${ev.hora}` : ev.fecha;

        top.append(badge, fechaTxt);

        const titulo = document.createElement("h4");
        titulo.textContent = `${ev.titulo} — ${ev.mascota}`;

        const notas = document.createElement("p");
        notas.textContent = ev.notas || "Sin notas adicionales";

        const acciones = document.createElement("div");
        acciones.classList.add("item-evento__acciones");

        const btnCheck = document.createElement("button");
        btnCheck.type = "button";
        btnCheck.classList.add("btn-mini", "btn-completar");
        btnCheck.textContent = ev.completado ? "Reabrir" : "Completado";
        btnCheck.addEventListener("click", () => {
            ev.completado = !ev.completado;
            guardarEventos();
            renderizarListaEventos();
        });

        const btnDel = document.createElement("button");
        btnDel.type = "button";
        btnDel.classList.add("btn-mini", "btn-borrar-ev");
        btnDel.textContent = "Eliminar";
        btnDel.addEventListener("click", () => {
            eventos = eventos.filter((item) => item.id !== ev.id);
            guardarEventos();
            renderizarCalendario();
            renderizarListaEventos();
        });

        acciones.append(btnCheck, btnDel);
        card.append(top, titulo, notas, acciones);
        listaEventos.appendChild(card);
    });
}

// ========================================
// 6. EVENTOS DE FILTROS, NAVEGACIÓN Y MODAL
// ========================================

botonesCategoria.forEach((boton) => {
    boton.addEventListener("click", () => {
        botonesCategoria.forEach((b) => b.classList.remove("activo"));
        boton.classList.add("activo");
        categoriaFiltro = boton.dataset.categoria;
        renderizarCalendario();
        renderizarListaEventos();
    });
});

filtroMascotaSelect.addEventListener("change", () => {
    mascotaFiltro = filtroMascotaSelect.value;
    renderizarCalendario();
    renderizarListaEventos();
});

btnVerTodos.addEventListener("click", () => {
    fechaFiltro = null;
    categoriaFiltro = "Todas";
    mascotaFiltro = "Todas";
    filtroMascotaSelect.value = "Todas";
    botonesCategoria.forEach((b) => {
        b.classList.toggle("activo", b.dataset.categoria === "Todas");
    });
    renderizarCalendario();
    renderizarListaEventos();
});

document.getElementById("mes-anterior").addEventListener("click", () => {
    fechaNavegacion.setMonth(fechaNavegacion.getMonth() - 1);
    renderizarCalendario();
});

document.getElementById("mes-siguiente").addEventListener("click", () => {
    fechaNavegacion.setMonth(fechaNavegacion.getMonth() + 1);
    renderizarCalendario();
});

document.getElementById("btn-nuevo-evento").addEventListener("click", () => {
    formEvento.reset();
    cargarOpcionesMascotas();
    if (fechaFiltro) {
        document.getElementById("evento-fecha").value = fechaFiltro;
    }
    if (mascotaFiltro !== "Todas") {
        selectMascota.value = mascotaFiltro;
    }
    modalEvento.showModal();
});

document.getElementById("cerrar-modal-evento").addEventListener("click", () => {
    modalEvento.close();
});

modalEvento.addEventListener("click", (e) => {
    if (e.target === modalEvento) modalEvento.close();
});

formEvento.addEventListener("submit", (e) => {
    e.preventDefault();

    const nuevoEvento = {
        id: Date.now(),
        titulo: document.getElementById("evento-titulo").value.trim(),
        mascota: selectMascota.value,
        categoria: document.getElementById("evento-categoria").value,
        fecha: document.getElementById("evento-fecha").value,
        hora: document.getElementById("evento-hora").value,
        notas: document.getElementById("evento-notas").value.trim(),
        completado: false
    };

    eventos.push(nuevoEvento);
    guardarEventos();
    modalEvento.close();
    renderizarCalendario();
    renderizarListaEventos();
});

// ========================================
// 7. INICIALIZAR
// ========================================

cargarOpcionesMascotas();
renderizarCalendario();
renderizarListaEventos();
lucide.createIcons();