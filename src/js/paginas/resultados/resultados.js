import "./resultados.css";
import { Cabecalho } from "../../cabecalho/cabecalho.js";
import { Chips } from "../../chip/chip.js";
import { CartaoLivro, EsqueletoLista } from "../../cartao-livro/cartao-livro.js";
import { Estante } from "../../estante/estante.js";
import { Erro, Vazio, SemInternet } from "../../componentes/estados.js";
import { ChipsAssuntos, ChipsBuscasRecentes, linkDaBusca, rotuloDoAssunto } from "../../assuntos/assuntos.js";
import { buscarLivros } from "../../servicos/api.js";
import { guardarBusca, lerBusca, listarBuscasRecentes } from "../../servicos/cache.js";
import { escapar } from "../../utilitarios/escapar.js";

const MODOS = [
    { valor: "tudo", rotulo: "Tudo", dica: "Assunto, título ou autor" },
    { valor: "titulo", rotulo: "Título", dica: "Ex.: Dom Casmurro" },
    { valor: "autor", rotulo: "Autor", dica: "Ex.: Clarice Lispector" }
];

const SOBRETITULOS = { tudo: "Busca", titulo: "Título", autor: "Autor", assunto: "Assunto" };

const ORDENS = [
    { valor: "relevancia", rotulo: "Relevância" },
    { valor: "ano", rotulo: "Recentes" },
    { valor: "titulo", rotulo: "A–Z" }
];

// relevância devolve 0 e mantém a ordem da API, porque o sort do JavaScript é estável
const ORDENADORES = {
    relevancia: () => 0,
    ano: (a, b) => (b.ano ?? 0) - (a.ano ?? 0),
    titulo: (a, b) => a.titulo.localeCompare(b.titulo, "pt-BR")
};

function juntarSemRepetir(livros, novos) {
    const ids = new Set(livros.map(livro => livro.id));
    return [...livros, ...novos.filter(livro => !ids.has(livro.id))];
}

function ModosDeBusca(termo, campo) {
    const links = MODOS.map(modo => `
        <a class="chip${modo.valor === campo ? " ativo" : ""}" href="${linkDaBusca(termo, modo.valor)}">${modo.rotulo}</a>
    `);

    return `<nav class="modos-busca" aria-label="Buscar por">${links.join("")}</nav>`;
}

function Descoberta() {
    const recentes = listarBuscasRecentes(6);

    return `
        <section class="secao">
            <h1 class="titulo-tela">Buscar livros</h1>
            <p class="texto-fraco">Digite no campo acima ou comece por um assunto.</p>
            ${ChipsAssuntos()}
        </section>
        <section class="secao" ${recentes.length ? "" : "hidden"}>
            <h2 class="secao-titulo">Suas últimas buscas</h2>
            ${ChipsBuscasRecentes(recentes)}
        </section>
    `;
}

function Resultados(app, parametros = {}) {
    const termo = (parametros.termo || "").trim();
    const campo = Object.hasOwn(SOBRETITULOS, parametros.campo ?? "") ? parametros.campo : "tudo";
    const modo = MODOS.find(item => item.valor === campo) ?? MODOS[0];
    const titulo = campo === "assunto" ? rotuloDoAssunto(termo) : termo;

    app.innerHTML = `
        ${Cabecalho({ termo: campo === "assunto" ? "" : escapar(termo), dica: modo.dica })}
        ${ModosDeBusca(termo, campo)}
        ${termo ? `
            <div class="faixa-titulo">
                <p class="sobretitulo">${SOBRETITULOS[campo]}</p>
                <h1 class="titulo-tela">${escapar(titulo)}</h1>
                <p class="subtitulo" id="resumo-busca"></p>
            </div>

            ${Chips(ORDENS, "relevancia")}

            <div class="barra-resultados">
                <label class="filtro-capa">
                    <input id="so-com-capa" type="checkbox">
                    Só com capa
                </label>
                <div class="alternar-vista" role="group" aria-label="Ver como">
                    <button class="chip ativo" type="button" data-vista="lista" aria-pressed="true" aria-label="Lista"><i data-lucide="list"></i></button>
                    <button class="chip" type="button" data-vista="grade" aria-pressed="false" aria-label="Grade"><i data-lucide="layout-grid"></i></button>
                </div>
            </div>

            <section class="conteudo" aria-live="polite">
                <div id="aviso-busca"></div>
                <div id="lista-resultados"></div>
                <div class="mais-resultados" id="mais-resultados"></div>
            </section>
        ` : Descoberta()}
    `;

    const busca = app.querySelector("#busca-input");

    busca.addEventListener("keydown", evento => {
        const novoTermo = busca.value.trim();
        if (evento.key !== "Enter" || !novoTermo) return;
        // quem chegou por um assunto e digitou outra coisa quer uma busca comum
        window.location.hash = linkDaBusca(novoTermo, campo === "assunto" ? "tudo" : campo);
    });

    if (!termo) return;

    const resumo = app.querySelector("#resumo-busca");
    const aviso = app.querySelector("#aviso-busca");
    const lista = app.querySelector("#lista-resultados");
    const mais = app.querySelector("#mais-resultados");
    const chaveDoCache = `${campo}:${termo}`;

    let livros = null;
    let total = 0;
    let pagina = 1;
    let momentoGuardado = null;
    let ordem = "relevancia";
    let soComCapa = false;
    let vista = "lista";

    function guardar() {
        guardarBusca(chaveDoCache, livros, { termo, campo, total });
    }

    function desenharMais() {
        // com dados guardados (sem internet) não há como buscar a próxima página
        if (!momentoGuardado && livros.length < total) {
            mais.innerHTML = `<button class="botao botao-claro" type="button" data-acao="carregar-mais">Carregar mais livros</button>`;
            mais.querySelector("button").addEventListener("click", carregarMais);
            return;
        }
        mais.innerHTML = livros.length > 4 ? `<p class="fim-da-lista">Esses são todos os livros carregados.</p>` : "";
    }

    function desenharLista() {
        if (livros === null) return;

        const visiveis = livros
            .filter(livro => !soComCapa || livro.capa)
            .sort(ORDENADORES[ordem]);

        resumo.textContent = livros.length
            ? `${total.toLocaleString("pt-BR")} livros encontrados · ${visiveis.length} na tela`
            : "";
        aviso.innerHTML = momentoGuardado ? SemInternet(momentoGuardado) : "";

        if (!livros.length) {
            lista.innerHTML = Vazio(`Nenhum livro encontrado para “${escapar(titulo)}”. Tente outra palavra ou busque por autor.`);
            mais.innerHTML = "";
            return;
        }

        if (!visiveis.length) {
            lista.innerHTML = Vazio("Nenhum livro carregado desta busca tem capa.");
        } else if (vista === "grade") {
            lista.innerHTML = Estante(visiveis);
        } else {
            lista.innerHTML = `<ul class="lista-livros">${visiveis.map(livro => CartaoLivro(livro)).join("")}</ul>`;
        }

        desenharMais();
    }

    async function carregar() {
        livros = null;
        pagina = 1;
        momentoGuardado = null;
        resumo.textContent = "";
        aviso.innerHTML = "";
        mais.innerHTML = "";
        lista.innerHTML = EsqueletoLista("Buscando livros...");

        try {
            const resposta = await buscarLivros(termo, { campo });
            livros = resposta.livros;
            total = resposta.total;
            guardar();
        } catch (erro) {
            // a resposta pode chegar depois que o usuário já trocou de tela
            if (!lista.isConnected) return;

            const guardado = erro.tipo === "sem-internet" ? lerBusca(chaveDoCache) : null;

            if (!guardado) {
                lista.innerHTML = erro.tipo === "sem-internet" ? SemInternet(null) : Erro(escapar(erro.message));
                lista.querySelector('[data-acao="tentar-de-novo"]').addEventListener("click", carregar);
                return;
            }

            livros = guardado.livros;
            total = guardado.total ?? guardado.livros.length;
            momentoGuardado = guardado.momento;
        }

        if (lista.isConnected) desenharLista();
    }

    async function carregarMais() {
        const botao = mais.querySelector("button");
        botao.disabled = true;
        botao.innerHTML = `<span class="giro-pequeno" aria-hidden="true"></span> Carregando...`;

        try {
            const resposta = await buscarLivros(termo, { campo, pagina: pagina + 1 });
            const antes = livros.length;

            pagina += 1;
            livros = juntarSemRepetir(livros, resposta.livros);
            // a API às vezes promete mais livros do que entrega; página sem novidade encerra a lista
            total = livros.length === antes ? livros.length : resposta.total;
            guardar();
        } catch (erro) {
            if (!mais.isConnected) return;
            mais.innerHTML = `
                <p class="texto-fraco">${escapar(erro.message)}</p>
                <button class="botao botao-claro" type="button">Tentar de novo</button>
            `;
            mais.querySelector("button").addEventListener("click", carregarMais);
            return;
        }

        if (mais.isConnected) desenharLista();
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

    app.querySelectorAll("[data-vista]").forEach(botao => {
        botao.addEventListener("click", () => {
            vista = botao.dataset.vista;
            app.querySelectorAll("[data-vista]").forEach(outro => {
                outro.classList.toggle("ativo", outro === botao);
                outro.setAttribute("aria-pressed", String(outro === botao));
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
    label: "Buscar",
    icon: "search",
    pagina: Resultados
}
