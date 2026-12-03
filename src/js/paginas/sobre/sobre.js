import "./sobre.css";
import { formatarHora } from "../../componentes/estados.js";
import { ultimaAtualizacao } from "../../servicos/cache.js";

function textoDaAtualizacao() {
    const momento = ultimaAtualizacao();

    if (!momento) {
        return "Nenhuma busca foi feita neste aparelho ainda.";
    }

    const dia = new Date(momento).toLocaleDateString("pt-BR");
    return `A última busca chegou da API em ${dia}, às ${formatarHora(momento)}.`;
}

function Sobre(app) {
    app.innerHTML = `
        <header class="cabecalho">
            <h1 class="titulo-tela">Sobre</h1>
        </header>

        <section class="conteudo sobre">
            <h2>De onde vêm os dados</h2>
            <p>
                Os livros vêm da Open Library, um catálogo aberto mantido pelo Internet Archive.
                A API é pública e não pede chave.
            </p>
            <p>
                <a href="https://openlibrary.org/developers/api" target="_blank" rel="noopener">
                    openlibrary.org/developers/api
                </a>
            </p>
            <p>Os favoritos não vêm da API: ficam guardados no próprio aparelho.</p>

            <h2>Última atualização</h2>
            <p>${textoDaAtualizacao()}</p>
            <p>Sem internet, o app mostra a última resposta guardada de cada busca, com a hora em que ela chegou.</p>
        </section>
    `;
}

export default {
    url: "#/sobre",
    label: "Sobre",
    icon: "info",
    pagina: Sobre
}
