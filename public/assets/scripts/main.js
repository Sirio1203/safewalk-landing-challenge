document.addEventListener("DOMContentLoaded", () => {
    console.log("SafeWalk Perú Landing Page cargado correctamente");

    const buttons = document.querySelectorAll(".btn-orange, .community-btn");

    buttons.forEach((button) => {
        button.addEventListener("click", () => {
            console.log("Botón de llamada a la acción seleccionado");
        });
    });
});