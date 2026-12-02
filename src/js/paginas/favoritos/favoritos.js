async function Favoritos(app) {
    app.innerHTML = `
        <header class="cabecalho">
            <h1 class="titulo-tela">Favoritos</h1>
        </header>
    `;
}

export default {
    url: "#/favoritos",
    label: "Favoritos",
    icon: "bookmark",
    pagina: Favoritos
}
