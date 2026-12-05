// 1. ELEMENTOS DEL HTML

const listaMascotas = document.getElementById("lista-mascotas");
const mensajeVacio = document.getElementById("mensaje-vacio");

const modalFormulario = document.getElementById("modal-formulario");
const modalDetalle = document.getElementById("modal-detalle");

const formulario = document.getElementById("form-mascota");
const tituloFormulario = document.getElementById("titulo-formulario");

const contenidoDetalle = document.getElementById("contenido-detalle");

const inputFoto = document.getElementById("foto");
const vistaPrevia = document.getElementById("vista-previa");


// 2. VARIABLES

// Recuperamos las mascotas guardadas.
// Si todavía no hay registros, comenzamos con un array vacío.

let mascotas = JSON.parse(localStorage.getItem("mascotas")) || [];

let idEditando = null;
let fotoActual = "";


// 3. GUARDAR EN LOCALSTORAGE

function guardarMascotas() {
    localStorage.setItem("mascotas", JSON.stringify(mascotas));
}


// 4. ACTUALIZAR LOS CONTADORES

function actualizarContadores() {

    const total = mascotas.length;

    const perros = mascotas.filter(mascota =>
        mascota.especie === "Perro"
    ).length;

    const gatos = mascotas.filter(mascota =>
        mascota.especie === "Gato"
    ).length;

    const otros = mascotas.filter(mascota =>
        mascota.especie === "Otro"
    ).length;

    document.getElementById("total-mascotas").textContent = total;
    document.getElementById("total-perros").textContent = perros;
    document.getElementById("total-gatos").textContent = gatos;
    document.getElementById("total-otros").textContent = otros;
}


// 5. CALCULAR LA EDAD

function calcularEdad(fecha) {

    if (!fecha) {
        return "Edad no registrada";
    }

    const nacimiento = new Date(fecha + "T00:00:00");
    const hoy = new Date();

    let edad = hoy.getFullYear() - nacimiento.getFullYear();

    const diferenciaMeses = hoy.getMonth() - nacimiento.getMonth();

    if (
        diferenciaMeses < 0 ||
        (diferenciaMeses === 0 && hoy.getDate() < nacimiento.getDate())
    ) {
        edad--;
    }

    if (edad < 0) {
        return "Fecha no válida";
    }

    return edad === 1 ? "1 año" : `${edad} años`;
}


// 6. MOSTRAR LAS TARJETAS

function mostrarMascotas() {

    listaMascotas.replaceChildren();

    actualizarContadores();

    if (mascotas.length === 0) {
        mensajeVacio.style.display = "block";
        return;
    }

    mensajeVacio.style.display = "none";

    mascotas.forEach(mascota => {

        const tarjeta = document.createElement("article");
        tarjeta.classList.add("tarjeta-mascota");

        const foto = document.createElement("img");
        foto.classList.add("foto-mascota");
        foto.alt = `Fotografía de ${mascota.nombre}`;

        if (mascota.foto) {
            foto.src = mascota.foto;
        } else {
            foto.src = "img/sin-foto.png";
        }

        const informacion = document.createElement("div");
        informacion.classList.add("info-mascota");

        const nombre = document.createElement("h3");
        nombre.textContent = mascota.nombre;

        const especie = document.createElement("span");
        especie.classList.add("etiqueta-especie");
        especie.textContent = mascota.especie;

        const sexo = document.createElement("p");
        sexo.textContent = mascota.sexo || "Sexo no registrado";

        const edad = document.createElement("p");
        edad.textContent = calcularEdad(mascota.nacimiento);

        const botonVer = document.createElement("button");
        botonVer.classList.add("btn-ver");
        botonVer.textContent = "Ver perfil";

        botonVer.addEventListener("click", () => {
            verDetalle(mascota.id);
        });

        informacion.append(
            nombre,
            especie,
            sexo,
            edad,
            botonVer
        );

        tarjeta.append(foto, informacion);

        listaMascotas.appendChild(tarjeta);
    });

    lucide.createIcons();
}


// 7. ABRIR FORMULARIO PARA AGREGAR

document.getElementById("btn-agregar").addEventListener("click", () => {

    formulario.reset();

    idEditando = null;
    fotoActual = "";

    vistaPrevia.src = "";
    vistaPrevia.style.display = "none";

    tituloFormulario.textContent = "Agregar mascota";

    modalFormulario.showModal();
});


// 8. MOSTRAR VISTA PREVIA DE LA FOTO

inputFoto.addEventListener("change", () => {

    const archivo = inputFoto.files[0];

    if (!archivo) {
        return;
    }

    if (!archivo.type.startsWith("image/")) {
        alert("Selecciona un archivo de imagen válido.");
        inputFoto.value = "";
        return;
    }

    // Evitamos imágenes demasiado grandes.
    if (archivo.size > 2 * 1024 * 1024) {
        alert("La imagen debe pesar menos de 2 MB.");
        inputFoto.value = "";
        return;
    }

    const lector = new FileReader();

    lector.onload = () => {
        fotoActual = lector.result;
        vistaPrevia.src = fotoActual;
        vistaPrevia.style.display = "block";
    };

    lector.readAsDataURL(archivo);
});


// 9. AGREGAR O MODIFICAR MASCOTA

formulario.addEventListener("submit", (evento) => {

    evento.preventDefault();

    const mascota = {

        id: idEditando || Date.now(),

        nombre: document.getElementById("nombre").value.trim(),

        especie: document.getElementById("especie").value,

        sexo: document.getElementById("sexo").value,

        raza: document.getElementById("raza").value.trim(),

        nacimiento: document.getElementById("nacimiento").value,

        peso: document.getElementById("peso").value,

        alimentacion: document.getElementById("alimentacion").value.trim(),

        descripcion: document.getElementById("descripcion").value.trim(),

        foto: fotoActual
    };

    if (idEditando) {

        mascotas = mascotas.map(m =>
            m.id === idEditando ? mascota : m
        );

    } else {

        mascotas.push(mascota);

    }

    try {

        guardarMascotas();

        modalFormulario.close();

        mostrarMascotas();

        alert(
            idEditando
                ? "¡Mascota modificada correctamente!"
                : "¡Mascota agregada correctamente!"
        );

    } catch (error) {

        alert("No se pudieron guardar los datos. Intenta usar una imagen más pequeña.");

    }

});


// 10. VER PERFIL DETALLADO

function verDetalle(id) {

    const mascota = mascotas.find(m => m.id === id);

    if (!mascota) {
        return;
    }

    contenidoDetalle.replaceChildren();

    const titulo = document.createElement("h2");
    titulo.textContent = mascota.nombre;

    const foto = document.createElement("img");
    foto.classList.add("detalle-foto");
    foto.alt = `Fotografía de ${mascota.nombre}`;
    foto.src = mascota.foto || "img/sin-foto.png";

    const datos = document.createElement("div");
    datos.classList.add("detalle-datos");

    const campos = [
        ["Especie", mascota.especie],
        ["Sexo", mascota.sexo],
        ["Raza", mascota.raza],
        ["Edad", calcularEdad(mascota.nacimiento)],
        ["Peso", mascota.peso ? `${mascota.peso} kg` : ""],
        ["Alimentación", mascota.alimentacion],
        ["Fecha de nacimiento", mascota.nacimiento],
        ["Características y observaciones", mascota.descripcion]
    ];

    campos.forEach(([etiqueta, valor]) => {

        const contenedor = document.createElement("div");
        contenedor.classList.add("dato-mascota");

        const nombreDato = document.createElement("strong");
        nombreDato.textContent = etiqueta;

        const contenidoDato = document.createElement("span");
        contenidoDato.textContent = valor || "No registrado";

        contenedor.append(nombreDato, contenidoDato);
        datos.appendChild(contenedor);

    });

    const acciones = document.createElement("div");
    acciones.classList.add("acciones-detalle");

    const botonEditar = document.createElement("button");
    botonEditar.classList.add("btn-editar");
    botonEditar.textContent = "Editar";

    botonEditar.addEventListener("click", () => {
        modalDetalle.close();
        editarMascota(id);
    });

    const botonEliminar = document.createElement("button");
    botonEliminar.classList.add("btn-eliminar");
    botonEliminar.textContent = "Eliminar";

    botonEliminar.addEventListener("click", () => {
        eliminarMascota(id);
    });

    acciones.append(botonEditar, botonEliminar);

    contenidoDetalle.append(titulo, foto, datos, acciones);

    modalDetalle.showModal();

}


// 11. EDITAR MASCOTA

function editarMascota(id) {

    const mascota = mascotas.find(m => m.id === id);

    if (!mascota) {
        return;
    }

    idEditando = id;

    fotoActual = mascota.foto || "";

    document.getElementById("nombre").value = mascota.nombre;
    document.getElementById("especie").value = mascota.especie;
    document.getElementById("sexo").value = mascota.sexo;
    document.getElementById("raza").value = mascota.raza;
    document.getElementById("nacimiento").value = mascota.nacimiento;
    document.getElementById("peso").value = mascota.peso;
    document.getElementById("alimentacion").value = mascota.alimentacion;
    document.getElementById("descripcion").value = mascota.descripcion;

    inputFoto.value = "";

    if (fotoActual) {
        vistaPrevia.src = fotoActual;
        vistaPrevia.style.display = "block";
    } else {
        vistaPrevia.src = "";
        vistaPrevia.style.display = "none";
    }

    tituloFormulario.textContent = "Modificar mascota";

    modalFormulario.showModal();

}


// 12. ELIMINAR MASCOTA

function eliminarMascota(id) {

    const confirmar = confirm(
        "¿Estás segura de que deseas eliminar esta mascota?"
    );

    if (!confirmar) {
        return;
    }

    mascotas = mascotas.filter(m => m.id !== id);

    guardarMascotas();

    modalDetalle.close();

    mostrarMascotas();

}


// 13. CERRAR MODALES

document.getElementById("cerrar-formulario").addEventListener("click", () => {
    modalFormulario.close();
});

document.getElementById("cerrar-detalle").addEventListener("click", () => {
    modalDetalle.close();
});


// CERRAR MODALES CON CONFIRMACIÓN

modalFormulario.addEventListener("click", evento => {

    if (evento.target === modalFormulario) {

        const confirmar = confirm(
            "¿Estás segura de que deseas salir? Los cambios que no hayas guardado se perderán."
        );

        if (confirmar) {
            modalFormulario.close();
        }

    }

});


modalDetalle.addEventListener("click", evento => {

    if (evento.target === modalDetalle) {
        modalDetalle.close();
    }

});


// 14. INICIAR LA PÁGINA

mostrarMascotas();
