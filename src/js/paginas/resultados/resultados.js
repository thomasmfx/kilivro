import "./resultados.css";
import { Cabecalho } from "../../cabecalho/cabecalho.js";
import { Chips } from "../../chip/chip.js";
import { CartaoLivro } from "../../cartao-livro/cartao-livro.js";
import { Carregando, Erro, Vazio, SemInternet } from "../../componentes/estados.js";
import { buscarLivros } from "../../servicos/api.js";
import { guardarBusca, lerBusca } from "../../servicos/cache.js";

const ORDENS = [
    { valor: "relevancia", rotulo: "Relevância" },
    { valor: "ano", rotulo: "Mais recentes" },
    { valor: "titulo", rotulo: "Título A–Z" }
];

// relevância devolve 0 e mantém a ordem da API, porque o sort do JavaScript é estável
const ORDENADORES = {
    relevancia: () => 0,
    ano: (a, b) => (b.ano ?? 0) - (a.ano ?? 0),
    titulo: (a, b) => a.titulo.localeCompare(b.titulo, "pt-BR")
};

function escapar(texto) {
    const elemento = document.createElement("span");
    elemento.textContent = texto;
    return elemento.innerHTML.replaceAll('"', "&quot;");
}

function Resultados(app, parametros = {}) {
    const termo = (parametros.termo || "").trim();

    app.innerHTML = `
        ${Cabecalho({ termo: escapar(termo) })}

        <div class="faixa-titulo">
            <h1 class="titulo-tela">${termo ? escapar(termo) : "Buscar livros"}</h1>
            <p class="subtitulo" id="resumo-busca"></p>
        </div>

        ${termo ? `
            ${Chips(ORDENS, "relevancia")}
            <label class="filtro-capa">
                <input id="so-com-capa" type="checkbox">
                Mostrar só livros com capa
            </label>
        ` : ""}

        <div id="aviso-busca"></div>
        <section class="conteudo" id="lista-resultados" aria-live="polite"></section>
    `;

    const busca = app.querySelector("#busca-input");
    const resumo = app.querySelector("#resumo-busca");
    const aviso = app.querySelector("#aviso-busca");
    const conteudo = app.querySelector("#lista-resultados");

    busca.addEventListener("change", () => {
        const novoTermo = busca.value.trim();
        if (novoTermo) {
            window.location.hash = `#/resultados?${new URLSearchParams({ termo: novoTermo })}`;
        }
    });

    if (!termo) {
        conteudo.innerHTML = Vazio("Digite um assunto, título ou autor no campo acima.");
        return;
    }

    let livros = null;
    let momentoGuardado = null;
    let ordem = "relevancia";
    let soComCapa = false;

    function desenharLista() {
        if (livros === null) return;

        const visiveis = livros
            .filter(livro => !soComCapa || livro.capa)
            .sort(ORDENADORES[ordem]);

        resumo.textContent = `${visiveis.length} de ${livros.length} livros`;
        aviso.innerHTML = momentoGuardado ? SemInternet(momentoGuardado) : "";

        if (!livros.length) {
            conteudo.innerHTML = Vazio(`Nenhum livro encontrado para “${escapar(termo)}”.`);
            return;
        }

        if (!visiveis.length) {
            conteudo.innerHTML = Vazio("Nenhum livro desta busca tem capa.");
            return;
        }

        const cartoes = visiveis.map(livro => CartaoLivro({
            ...livro,
            titulo: escapar(livro.titulo),
            autores: escapar(livro.autores)
        }));

        conteudo.innerHTML = `<ul class="lista-livros">${cartoes.join("")}</ul>`;
    }

    function mostrarFalha(html) {
        conteudo.innerHTML = html;
        conteudo.querySelector('[data-acao="tentar-de-novo"]').addEventListener("click", carregar);
    }

    async function carregar() {
        livros = null;
        resumo.textContent = "";
        aviso.innerHTML = "";
        conteudo.innerHTML = Carregando("Buscando livros...");

        try {
            livros = await buscarLivros(termo);
            momentoGuardado = null;
            guardarBusca(termo, livros);
        } catch (erro) {
            // a resposta pode chegar depois que o usuário já trocou de tela
            if (!conteudo.isConnected) return;

            const guardado = erro.tipo === "sem-internet" ? lerBusca(termo) : null;

            if (!guardado) {
                mostrarFalha(erro.tipo === "sem-internet" ? SemInternet(null) : Erro(escapar(erro.message)));
                return;
            }

            livros = guardado.livros;
            momentoGuardado = guardado.momento;
        }

        if (!conteudo.isConnected) return;
        desenharLista();
    }

    app.querySelectorAll("[data-ordem]").forEach(chip => {
        chip.addEventListener("click", () => {
            ordem = chip.dataset.ordem;
            app.querySelectorAll("[data-ordem]").forEach(outro => {
                outro.classList.toggle("ativo", outro === chip);
            });
            desenharLista();
        });
    });

    app.querySelector("#so-com-capa").addEventListener("change", evento => {
        soComCapa = evento.target.checked;
        desenharLista();
    });

    // sem await: o main.js espera a página terminar para desenhar os ícones do menu
    carregar();
}

export default {
    url: "#/resultados",
    label: "",
    icon: "search",
    pagina: Resultados
}
