import "./inicio.css";
import { buscarEmAlta, buscarLivros } from "../../servicos/api.js";
import { lerBusca, listarBuscasRecentes } from "../../servicos/cache.js";
import { listarFavoritos } from "../../servicos/favoritos.js";
import { ASSUNTOS, ChipsAssuntos, ChipsBuscasRecentes, linkDaBusca } from "../../assuntos/assuntos.js";
import { Estante, carregarEstante } from "../../estante/estante.js";

const CHAVE_EM_ALTA = "estante:em-alta";
const CHAVE_BRASIL = "estante:literatura-brasileira";

function sortear(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
}

function escolherLivro(livros) {
    const comCapa = livros.filter(livro => livro.capa);
    return sortear(comCapa.length ? comCapa : livros);
}

// sorteia um assunto e uma das três primeiras páginas dos mais procurados dele
async function sortearLivro() {
    const assunto = sortear(ASSUNTOS);
    const pagina = 1 + Math.floor(Math.random() * 3);
    const { livros } = await buscarLivros(assunto.termo, { campo: "assunto", pagina });
    return escolherLivro(livros);
}

function Inicio(app) {
    const recentes = listarBuscasRecentes(5);

    app.innerHTML = `
        <section class="inicio-topo">
            <h1 class="inicio-pergunta">O que eu leio <em>agora?</em></h1>
            <p class="inicio-apoio">Busque um assunto, um título ou um autor. Ou deixe o KiLivro escolher por você.</p>

            <form class="inicio-busca" role="search">
                <label class="so-leitor" for="termo-busca">Assunto, título ou autor</label>
                <input id="termo-busca" name="termo" type="search" enterkeyhint="search" required placeholder="Ex.: astronomia, Clarice Lispector">
                <button class="inicio-buscar" type="submit" aria-label="Buscar livros"><i data-lucide="search"></i></button>
            </form>

            <button class="botao botao-surpresa" type="button" data-acao="surpresa">
                <i data-lucide="dices"></i> Me surpreenda
            </button>
            <p class="inicio-aviso-surpresa" role="status"></p>
        </section>

        <section class="secao">
            <h2 class="secao-titulo">Explore por assunto</h2>
            ${ChipsAssuntos()}
        </section>

        <section class="secao" id="secao-lendo" hidden>
            <div class="secao-topo">
                <h2 class="secao-titulo">Continue lendo</h2>
                <a class="secao-link" href="#/favoritos?estado=lendo">Minha estante <i data-lucide="chevron-right"></i></a>
            </div>
            <div id="estante-lendo"></div>
        </section>

        <section class="secao" ${recentes.length ? "" : "hidden"}>
            <h2 class="secao-titulo">Suas últimas buscas</h2>
            ${ChipsBuscasRecentes(recentes)}
        </section>

        <section class="secao">
            <div class="secao-topo">
                <h2 class="secao-titulo">Em alta hoje</h2>
                <span class="pilula"><i data-lucide="flame"></i> Open Library</span>
            </div>
            <div id="estante-em-alta"></div>
        </section>

        <section class="secao inicio-ultima-secao">
            <div class="secao-topo">
                <h2 class="secao-titulo">Literatura brasileira</h2>
                <a class="secao-link" href="${linkDaBusca("brazilian literature", "assunto")}">Ver tudo <i data-lucide="chevron-right"></i></a>
            </div>
            <div id="estante-brasil"></div>
        </section>
    `;

    app.querySelector("form").addEventListener("submit", evento => {
        evento.preventDefault();
        const termo = app.querySelector("#termo-busca").value.trim();
        if (termo) window.location.hash = linkDaBusca(termo);
    });

    const botaoSurpresa = app.querySelector('[data-acao="surpresa"]');
    const avisoSurpresa = app.querySelector(".inicio-aviso-surpresa");

    botaoSurpresa.addEventListener("click", async () => {
        const conteudoOriginal = botaoSurpresa.innerHTML;
        botaoSurpresa.disabled = true;
        botaoSurpresa.innerHTML = `<span class="giro-pequeno" aria-hidden="true"></span> Sorteando um livro...`;
        avisoSurpresa.textContent = "";

        try {
            const livro = await sortearLivro();
            if (botaoSurpresa.isConnected) window.location.hash = `#/detalhe/${livro.id}`;
        } catch (erro) {
            if (!botaoSurpresa.isConnected) return;

            // sem internet, o sorteio sai dos livros "em alta" guardados da última visita
            const guardado = erro.tipo === "sem-internet" ? lerBusca(CHAVE_EM_ALTA) : null;
            if (guardado?.livros.length) {
                window.location.hash = `#/detalhe/${escolherLivro(guardado.livros).id}`;
                return;
            }

            avisoSurpresa.textContent = `Não deu para sortear agora. ${erro.message}`;
            botaoSurpresa.disabled = false;
            botaoSurpresa.innerHTML = conteudoOriginal;
        }
    });

    mostrarLendoAgora(app);

    carregarEstante(app.querySelector("#estante-em-alta"), {
        chave: CHAVE_EM_ALTA,
        buscar: () => buscarEmAlta(6)
    });

    carregarEstante(app.querySelector("#estante-brasil"), {
        chave: CHAVE_BRASIL,
        buscar: async () => (await buscarLivros("brazilian literature", { campo: "assunto" })).livros.slice(0, 6)
    });
}

async function mostrarLendoAgora(app) {
    try {
        const lendo = (await listarFavoritos())
            .filter(livro => livro.estado === "lendo")
            .sort((a, b) => b.salvoEm - a.salvoEm)
            .slice(0, 3);

        const secao = app.querySelector("#secao-lendo");
        if (!secao || !lendo.length) return;

        secao.querySelector("#estante-lendo").innerHTML = Estante(lendo);
        secao.hidden = false;
    } catch {
        // a seção é um atalho; se o Preferences falhar, a Início segue sem ela
    }
}

export default { url: "#/inicio", label: "Início", icon: "house", pagina: Inicio };
