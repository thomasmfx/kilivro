import "./sobre.css";
import logo from "../../../assets/imgs/logo.svg";

function Sobre(app) {
    app.innerHTML = `
        <header class="sobre-topo">
            <img class="sobre-logo" src="${logo}" alt="">
            <h1 class="titulo-tela">KiLivro</h1>
            <p class="texto-fraco">Que livros existem sobre o assunto que eu quero?</p>
        </header>

        <div class="sobre-pagina">
        <section class="conteudo sobre">
            <section class="bloco">
                <h2 class="secao-titulo">De onde vêm os dados</h2>
                <p>
                    Livros, capas, sinopses e autores vêm da Open Library, um catálogo aberto mantido
                    pelo Internet Archive. A API é pública e não pede chave.
                </p>
                <ul class="sobre-links">
                    <li><a href="https://openlibrary.org/developers/api" target="_blank" rel="noopener">openlibrary.org/developers/api</a></li>
                    <li><a href="https://openlibrary.org/dev/docs/api/search" target="_blank" rel="noopener">API de busca</a></li>
                    <li><a href="https://openlibrary.org/dev/docs/api/covers" target="_blank" rel="noopener">API de capas</a></li>
                </ul>
                <p class="texto-fraco">A sua estante não vem da API: fica guardada no próprio aparelho, com o Preferences do Capacitor.</p>
            </section>

        </section>
        </div>
    `;
}

export default {
    url: "#/sobre",
    label: "Sobre",
    icon: "info",
    pagina: Sobre
}
