import "./detalhe.css";
import { createIcons, icons } from "lucide";
import { buscarLivro, buscarSinopse, buscarDoAutor } from "../../servicos/api.js";
import { ESTADOS_DE_LEITURA, listarFavoritos, salvarFavorito, removerFavorito } from "../../servicos/favoritos.js";
import { procurarLivroGuardado } from "../../servicos/cache.js";
import { Carregando, Erro, Vazio, SemInternet } from "../../componentes/estados.js";
import { TextoLongo, ligarLerMais } from "../../componentes/texto-longo.js";
import { Capa, formatarNota } from "../../cartao-livro/cartao-livro.js";
import { carregarEstante } from "../../estante/estante.js";
import { linkDaBusca } from "../../assuntos/assuntos.js";
import { escapar } from "../../utilitarios/escapar.js";

const ASSUNTOS_VISIVEIS = 10;

// o livro guardado veio de uma lista e não tem os campos que só a busca do detalhe traz
function completarDetalhe(livro) {
    return { paginas: null, assuntos: [], edicoes: null, avaliacoes: 0, autoresComId: [], ...livro };
}

// aberto direto pelo endereço (F5, link colado) não há tela anterior no app para onde voltar
function voltar() {
    if (history.length > 1) history.back();
    else window.location.hash = "#/inicio";
}

function Autores(livro) {
    if (!livro.autoresComId.length) return escapar(livro.autores);

    return livro.autoresComId
        .map(autor => autor.id
            ? `<a href="#/autor/${encodeURIComponent(autor.id)}">${escapar(autor.nome)}</a>`
            : escapar(autor.nome))
        .join(", ");
}

function Fichas(livro) {
    const fichas = [
        livro.ano && `<span class="pilula"><i data-lucide="calendar"></i> ${livro.ano}</span>`,
        livro.paginas && `<span class="pilula"><i data-lucide="file-text"></i> ${livro.paginas} páginas</span>`,
        livro.edicoes && `<span class="pilula"><i data-lucide="layers"></i> ${livro.edicoes} edições</span>`,
        livro.nota && `<span class="pilula pilula-nota">★ ${formatarNota(livro.nota)}${livro.avaliacoes ? ` <small>(${livro.avaliacoes} notas)</small>` : ""}</span>`
    ];

    return `<div class="detalhe-fichas">${fichas.filter(Boolean).join("")}</div>`;
}

function EscolhaDeEstado() {
    const botoes = ESTADOS_DE_LEITURA.map(estado => `
        <button class="escolha" type="button" data-estado="${estado.valor}" aria-pressed="false">
            <i data-lucide="${estado.icone}"></i>
            ${estado.rotulo}
        </button>
    `);

    return `
        <section class="detalhe-estante">
            <p class="detalhe-rotulo">Guardar na minha estante</p>
            <div class="escolhas" role="group" aria-label="Guardar na minha estante">${botoes.join("")}</div>
            <div class="detalhe-estante-rodape">
                <p class="mensagem-favoritos" role="status"></p>
                <button class="botao-texto" type="button" data-acao="remover" hidden>
                    <i data-lucide="trash-2"></i> Remover
                </button>
            </div>
        </section>
    `;
}

function Assuntos(assuntos) {
    if (!assuntos.length) return "";

    const chips = assuntos.slice(0, ASSUNTOS_VISIVEIS).map(assunto => `
        <a class="assunto" href="${linkDaBusca(assunto, "assunto")}">${escapar(assunto)}</a>
    `);

    return `
        <section class="bloco">
            <h2 class="secao-titulo">Assuntos</h2>
            <div class="assuntos">${chips.join("")}</div>
        </section>
    `;
}

function MaisDoAutor(autor) {
    if (!autor) return "";

    return `
        <section class="bloco">
            <div class="secao-topo">
                <h2 class="secao-titulo">Mais de ${escapar(autor.nome)}</h2>
                <a class="secao-link" href="#/autor/${encodeURIComponent(autor.id)}">Ver autor <i data-lucide="chevron-right"></i></a>
            </div>
            <div id="estante-autor"></div>
        </section>
    `;
}

function Detalhe(app, parametros) {
    const id = parametros.id;

    app.innerHTML = `
        <div class="barra-voltar">
            <button class="botao-redondo" type="button" data-acao="voltar" aria-label="Voltar"><i data-lucide="arrow-left"></i></button>
        </div>
        <section class="detalhe" aria-live="polite"></section>
    `;
    app.querySelector('[data-acao="voltar"]').addEventListener("click", voltar);

    const conteudo = app.querySelector(".detalhe");
    const aindaEstaNaTela = () => conteudo.isConnected && window.location.hash.split("?")[0] === `#/detalhe/${id}`;

    async function carregar() {
        conteudo.innerHTML = Carregando("Carregando livro...");
        try {
            const livro = await buscarLivro(id);
            if (!aindaEstaNaTela()) return;
            if (!livro) {
                conteudo.innerHTML = Vazio("Livro não encontrado. Confira o endereço ou faça uma nova busca.");
                return;
            }
            desenharLivro(livro);
        } catch (erro) {
            if (!aindaEstaNaTela()) return;

            const guardado = erro.tipo === "sem-internet" ? await livroGuardado() : null;
            if (!aindaEstaNaTela()) return;

            if (guardado) {
                desenharLivro(completarDetalhe(guardado.livro), guardado.momento);
                return;
            }

            conteudo.innerHTML = erro.tipo === "sem-internet" ? SemInternet(null) : Erro(escapar(erro.message || "Não foi possível carregar o livro."));
            conteudo.querySelector('[data-acao="tentar-de-novo"]')?.addEventListener("click", carregar);
        }
    }

    // sem internet: o livro pode estar numa lista guardada no cache ou na estante do aparelho
    async function livroGuardado() {
        const doCache = procurarLivroGuardado(id);
        if (doCache) return doCache;

        try {
            const favorito = (await listarFavoritos()).find(item => item.id === id);
            return favorito ? { livro: favorito, momento: favorito.salvoEm } : null;
        } catch {
            return null;
        }
    }

    function desenharLivro(livro, momentoGuardado = null) {
        const primeiroAutor = livro.autoresComId.find(autor => autor.id);

        conteudo.innerHTML = `
            ${momentoGuardado ? SemInternet(momentoGuardado) : ""}
            <div class="detalhe-topo">
                ${Capa(livro, "detalhe-capa")}
                <h1 class="detalhe-titulo">${escapar(livro.titulo)}</h1>
                <p class="detalhe-autores">${Autores(livro)}</p>
                ${Fichas(livro)}
            </div>

            ${EscolhaDeEstado()}

            <section class="bloco">
                <h2 class="secao-titulo">Sinopse</h2>
                <div id="sinopse"></div>
            </section>

            ${Assuntos(livro.assuntos)}
            ${MaisDoAutor(primeiroAutor)}

            <a class="link-externo" href="https://openlibrary.org/works/${encodeURIComponent(livro.id)}" target="_blank" rel="noopener">
                Ver na Open Library <i data-lucide="external-link"></i>
            </a>
        `;
        createIcons({ icons });

        ligarEstante(livro);
        carregarSinopse(conteudo.querySelector("#sinopse"));

        if (primeiroAutor) {
            carregarEstante(conteudo.querySelector("#estante-autor"), {
                chave: `mais-do-autor:${primeiroAutor.id}`,
                buscar: async () => (await buscarDoAutor(primeiroAutor.id, 7))
                    .filter(outro => outro.id !== livro.id)
                    .slice(0, 6),
                vazio: "Não achamos outros livros deste autor."
            });
        }
    }

    // a sinopse vem de outro endereço (/works/{id}.json); se falhar, o resto do livro continua na tela
    async function carregarSinopse(lugar) {
        lugar.innerHTML = `<p class="texto-fraco">Carregando sinopse...</p>`;
        try {
            const sinopse = await buscarSinopse(id);
            if (!lugar.isConnected) return;
            lugar.innerHTML = sinopse
                ? TextoLongo(sinopse)
                : `<p class="texto-fraco">A Open Library ainda não tem sinopse deste livro.</p>`;
            ligarLerMais(lugar);
        } catch (erro) {
            if (!lugar.isConnected) return;
            lugar.innerHTML = erro.tipo === "sem-internet"
                ? `<p class="texto-fraco">Sem internet: a sinopse aparece quando a conexão voltar.</p>`
                : `<p class="texto-fraco">Não foi possível carregar a sinopse.</p>`;
        }
    }

    async function ligarEstante(livro) {
        const botoes = [...conteudo.querySelectorAll("[data-estado]")];
        const remover = conteudo.querySelector('[data-acao="remover"]');
        const mensagem = conteudo.querySelector(".mensagem-favoritos");
        let estadoAtual = null;

        function atualizar() {
            botoes.forEach(botao => {
                const ativo = botao.dataset.estado === estadoAtual;
                botao.classList.toggle("ativo", ativo);
                botao.setAttribute("aria-pressed", String(ativo));
            });
            remover.hidden = !estadoAtual;
        }

        function travar(travado) {
            [...botoes, remover].forEach(botao => { botao.disabled = travado; });
        }

        try {
            estadoAtual = (await listarFavoritos()).find(item => item.id === livro.id)?.estado ?? null;
        } catch {
            mensagem.textContent = "Não foi possível abrir a sua estante. Recarregue a tela para tentar de novo.";
            travar(true);
            return;
        }
        if (!aindaEstaNaTela()) return;
        atualizar();

        async function alterar(acao, textoDeSucesso) {
            travar(true);
            try {
                await acao();
                mensagem.textContent = textoDeSucesso;
            } catch {
                mensagem.textContent = "Não foi possível alterar a estante. Tente de novo.";
            } finally {
                travar(false);
                atualizar();
            }
        }

        botoes.forEach(botao => {
            botao.addEventListener("click", () => {
                const estado = ESTADOS_DE_LEITURA.find(item => item.valor === botao.dataset.estado);
                alterar(async () => {
                    await salvarFavorito(livro, estado.valor);
                    estadoAtual = estado.valor;
                }, `Guardado em “${estado.rotulo}” neste aparelho.`);
            });
        });

        remover.addEventListener("click", () => {
            alterar(async () => {
                await removerFavorito(livro.id);
                estadoAtual = null;
            }, "Removido da sua estante.");
        });
    }

    carregar();
}

export default { url: "#/detalhe", comId: true, label: "", icon: "book-open", pagina: Detalhe };
