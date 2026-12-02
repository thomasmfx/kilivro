async function Detalhe(app) {
    app.innerHTML = `
        <header class="cabecalho">
            <h1 class="titulo-tela">Detalhe do livro</h1>
        </header>
    `;
}

export default {
    url: "#/detalhe",
    label: "",
    icon: "book-open",
    pagina: Detalhe
}
