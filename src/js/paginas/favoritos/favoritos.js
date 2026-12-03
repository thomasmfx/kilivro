import { listarFavoritos } from "../../servicos/favoritos.js";
import { CartaoLivro } from "../../cartao-livro/cartao-livro.js";
import { Carregando, Erro, Vazio } from "../../componentes/estados.js";
import "./favoritos.css";

function escapar(valor) {
    const elemento = document.createElement("span");
    elemento.textContent = String(valor);
    return elemento.innerHTML.replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function Favoritos(app) {
    app.innerHTML = `<header class="cabecalho"><h1 class="titulo-tela">Favoritos</h1></header><section class="conteudo favoritos"></section>`;
    const conteudo = app.querySelector(".favoritos");
    async function carregar() {
        conteudo.innerHTML = Carregando("Carregando favoritos...");
        try {
            const livros = await listarFavoritos();
            if (!conteudo.isConnected) return;
            if (!livros.length) {
                conteudo.innerHTML = Vazio("Você ainda não salvou nenhum livro.");
                return;
            }
            const cartoes = livros.map(livro => CartaoLivro({
                ...livro,
                id: encodeURIComponent(livro.id),
                titulo: escapar(livro.titulo),
                autores: escapar(livro.autores),
                ano: livro.ano == null ? null : escapar(livro.ano),
                capa: livro.capa == null ? null : escapar(livro.capa)
            })).join("");
            conteudo.innerHTML = `<ul class="lista-favoritos">${cartoes}</ul>`;
        } catch {
            if (!conteudo.isConnected) return;
            conteudo.innerHTML = Erro("Não foi possível carregar os favoritos.");
            conteudo.querySelector('[data-acao="tentar-de-novo"]').addEventListener("click", carregar);
        }
    }
    carregar();
}

export default { url: "#/favoritos", label: "Favoritos", icon: "bookmark", pagina: Favoritos };
