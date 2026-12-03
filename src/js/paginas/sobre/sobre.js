import "./sobre.css";
import logo from "../../../assets/imgs/logo.svg";
import { formatarHora } from "../../componentes/estados.js";
import { apagarBuscas, contarBuscasGuardadas, ultimaAtualizacao } from "../../servicos/cache.js";
import { listarFavoritos } from "../../servicos/favoritos.js";

function textoDaAtualizacao() {
    const momento = ultimaAtualizacao();

    if (!momento) {
        return "Nenhuma busca foi feita neste aparelho ainda.";
    }

    const dia = new Date(momento).toLocaleDateString("pt-BR");
    return `A última resposta chegou da API em ${dia}, às ${formatarHora(momento)}.`;
}

function Numero(valor, singular, plural) {
    return `
        <div class="sobre-numero">
            <strong>${valor}</strong>
            <span>${valor === 1 ? singular : plural}</span>
        </div>
    `;
}

function Sobre(app) {
    app.innerHTML = `
        <header class="sobre-topo">
            <img class="sobre-logo" src="${logo}" alt="">
            <h1 class="titulo-tela">KiLivro</h1>
            <p class="texto-fraco">Que livros existem sobre o assunto que eu quero?</p>
        </header>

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

            <section class="bloco">
                <h2 class="secao-titulo">Última atualização</h2>
                <p id="ultima-atualizacao">${textoDaAtualizacao()}</p>
                <p class="texto-fraco">
                    Sem internet, o app mostra a última resposta guardada de cada busca e de cada estante,
                    com a hora em que ela chegou.
                </p>
            </section>

            <section class="bloco">
                <h2 class="secao-titulo">Neste aparelho</h2>
                <div class="sobre-numeros" id="sobre-numeros"></div>
                <button class="botao botao-claro" type="button" data-acao="apagar">
                    <i data-lucide="trash-2"></i> Apagar buscas guardadas
                </button>
                <p class="texto-fraco" id="mensagem-apagar" role="status"></p>
            </section>

            <p class="sobre-creditos">
                Feito por Thomas Moisés Fernandes e Andrey Marques Alves Menezes<br>
                Fatec Mogi das Cruzes · Programação para Dispositivos Móveis
            </p>
        </section>
    `;

    const numeros = app.querySelector("#sobre-numeros");

    async function desenharNumeros() {
        let livros = [];
        try {
            livros = await listarFavoritos();
        } catch {
            // sem acesso à estante, os números dela ficam zerados e a tela continua
        }
        if (!numeros.isConnected) return;

        numeros.innerHTML = [
            Numero(contarBuscasGuardadas(), "resposta guardada", "respostas guardadas"),
            Numero(livros.length, "livro na estante", "livros na estante"),
            Numero(livros.filter(livro => livro.estado === "lido").length, "livro lido", "livros lidos")
        ].join("");
    }

    app.querySelector('[data-acao="apagar"]').addEventListener("click", () => {
        if (!confirm("Apagar todas as buscas guardadas? A sua estante continua salva.")) return;

        apagarBuscas();
        app.querySelector("#ultima-atualizacao").textContent = textoDaAtualizacao();
        app.querySelector("#mensagem-apagar").textContent = "Buscas apagadas. Sem internet, só a estante continua disponível.";
        desenharNumeros();
    });

    desenharNumeros();
}

export default {
    url: "#/sobre",
    label: "Sobre",
    icon: "info",
    pagina: Sobre
}
