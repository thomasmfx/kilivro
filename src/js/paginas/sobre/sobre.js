async function Sobre(app) {
    app.innerHTML = `
        <header class="cabecalho">
            <h1 class="titulo-tela">Sobre</h1>
        </header>
    `;
}

export default {
    url: "#/sobre",
    label: "Sobre",
    icon: "info",
    pagina: Sobre
}
