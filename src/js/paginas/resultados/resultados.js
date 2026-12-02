async function Resultados(app) {
    app.innerHTML = `
        <header class="cabecalho">
            <h1 class="titulo-tela">Resultados</h1>
        </header>
    `;
}

export default {
    url: "#/resultados",
    label: "",
    icon: "search",
    pagina: Resultados
}
