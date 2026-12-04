// ELEMENTOS DEL MODAL

const modal = document.getElementById('modal-consejo');

const titulo = document.getElementById('modal-titulo');
const categoria = document.getElementById('modal-categoria');
const texto = document.getElementById('modal-texto');

const cerrar = document.getElementById('cerrar-modal');


// ABRIR MODAL

document.querySelectorAll('.btn-consejo').forEach(boton => {

    boton.addEventListener('click', () => {

        titulo.textContent = boton.dataset.title;

        categoria.textContent = boton.dataset.category;

        texto.textContent = boton.dataset.content;

        modal.showModal();

    });

});


// CERRAR MODAL

cerrar.addEventListener('click', () => {

    modal.close();

});

// CERRAR MODAL AL HACER CLIC FUERA

modal.addEventListener('click', (e) => {

    if (e.target === modal) {
        modal.close();
    }

});