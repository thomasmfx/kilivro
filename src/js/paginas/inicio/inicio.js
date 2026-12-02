async function Inicio(app) {
    app.innerHTML = `
        <header class="cabecalho">
            <h1 class="titulo-tela">O que eu leio agora?</h1>
        </header>
    `;
}

export default {
    url: "#/inicio",
    label: "Início",
    icon: "house",
    pagina: Inicio
}
