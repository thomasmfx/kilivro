import "./favoritos.css";
import { ESTADOS_DE_LEITURA, listarFavoritos } from "../../servicos/favoritos.js";
import { CartaoLivro } from "../../cartao-livro/cartao-livro.js";
import { Carregando, Erro, Vazio } from "../../componentes/estados.js";

const ABAS = [{ valor: "todos", rotulo: "Todos" }, ...ESTADOS_DE_LEITURA];

const DICAS_DE_VAZIO = {
    "todos": "Sua estante está vazia. Abra um livro e toque em “Quero ler”, “Lendo” ou “Lido”.",
    "quero-ler": "Nenhum livro em “Quero ler” ainda.",
    "lendo": "Você não marcou nenhum livro como “Lendo”.",
    "lido": "Nenhum livro marcado como “Lido” ainda."
};

function Abas(livros, filtro) {
    const links = ABAS.map(aba => {
        const quantidade = aba.valor === "todos"
            ? livros.length
            : livros.filter(livro => livro.estado === aba.valor).length;

        return `
            <a class="aba${aba.valor === filtro ? " ativa" : ""}" href="#/favoritos?estado=${aba.valor}"
               ${aba.valor === filtro ? 'aria-current="true"' : ""}>
                ${aba.rotulo} <span class="aba-numero">${quantidade}</span>
            </a>
        `;
    });

    return `<nav class="abas" aria-label="Filtrar estante">${links.join("")}</nav>`;
}

function EtiquetaDoEstado(estado) {
    const rotulo = ESTADOS_DE_LEITURA.find(item => item.valor === estado)?.rotulo ?? "Quero ler";
    return `<span class="pilula etiqueta-${estado}">${rotulo}</span>`;
}

function Favoritos(app, parametros = {}) {
    const filtro = ABAS.some(aba => aba.valor === parametros.estado) ? parametros.estado : "todos";

    app.innerHTML = `
        <header class="favoritos-topo">
            <p class="sobretitulo">Favoritos</p>
            <h1 class="titulo-tela">Minha estante</h1>
            <p class="subtitulo">Guardada neste aparelho: funciona até sem internet.</p>
        </header>
        <div id="abas-estante"></div>
        <section class="conteudo favoritos" aria-live="polite"></section>
    `;

    const abas = app.querySelector("#abas-estante");
    const conteudo = app.querySelector(".favoritos");

    async function carregar() {
        conteudo.innerHTML = Carregando("Abrindo sua estante...");

        try {
            const livros = (await listarFavoritos()).sort((a, b) => b.salvoEm - a.salvoEm);
            if (!conteudo.isConnected) return;

            abas.innerHTML = Abas(livros, filtro);

            const visiveis = filtro === "todos" ? livros : livros.filter(livro => livro.estado === filtro);

            if (!visiveis.length) {
                conteudo.innerHTML = `
                    ${Vazio(DICAS_DE_VAZIO[filtro])}
                    <a class="botao botao-claro favoritos-explorar" href="#/inicio">Descobrir livros</a>
                `;
                return;
            }

            const cartoes = visiveis.map(livro => CartaoLivro(livro, EtiquetaDoEstado(livro.estado)));
            conteudo.innerHTML = `<ul class="lista-livros">${cartoes.join("")}</ul>`;
        } catch {
            if (!conteudo.isConnected) return;
            conteudo.innerHTML = Erro("Não foi possível abrir a sua estante.");
            conteudo.querySelector('[data-acao="tentar-de-novo"]').addEventListener("click", carregar);
        }
    }

    carregar();
}

export default { url: "#/favoritos", label: "Favoritos", icon: "library", pagina: Favoritos };
