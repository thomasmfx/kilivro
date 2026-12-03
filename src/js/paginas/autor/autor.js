import "./autor.css";
import { createIcons, icons } from "lucide";
import { buscarAutor, buscarDoAutor } from "../../servicos/api.js";
import { Carregando, Erro, Vazio, SemInternet } from "../../componentes/estados.js";
import { TextoLongo, ligarLerMais } from "../../componentes/texto-longo.js";
import { carregarEstante } from "../../estante/estante.js";
import { escapar } from "../../utilitarios/escapar.js";

function voltar() {
    if (history.length > 1) history.back();
    else window.location.hash = "#/inicio";
}

// a API manda datas como "25 September 1964" ou só "1839"; o ano basta para a tela
function anoDe(data) {
    return data?.match(/\d{3,4}/)?.[0] ?? null;
}

function Vida(autor) {
    const nascimento = anoDe(autor.nascimento);
    const morte = anoDe(autor.morte);

    if (nascimento && morte) return `${nascimento} – ${morte}`;
    if (nascimento) return `Nascido em ${nascimento}`;
    return "";
}

function Iniciais(nome) {
    return nome
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(parte => parte[0].toUpperCase())
        .join("");
}

function Foto(autor) {
    return `
        <div class="autor-foto">
            <span>${escapar(Iniciais(autor.nome))}</span>
            ${autor.foto ? `<img src="${autor.foto}" alt="Foto de ${escapar(autor.nome)}">` : ""}
        </div>
    `;
}

function Autor(app, parametros) {
    const id = parametros.id;

    app.innerHTML = `
        <div class="barra-voltar">
            <button class="botao-redondo" type="button" data-acao="voltar" aria-label="Voltar"><i data-lucide="arrow-left"></i></button>
        </div>
        <section class="autor" aria-live="polite"></section>
    `;
    app.querySelector('[data-acao="voltar"]').addEventListener("click", voltar);

    const conteudo = app.querySelector(".autor");

    async function carregar() {
        conteudo.innerHTML = Carregando("Carregando autor...");

        try {
            const autor = await buscarAutor(id);
            if (conteudo.isConnected) desenharAutor(autor);
        } catch (erro) {
            if (!conteudo.isConnected) return;

            if (erro.status === 404) {
                conteudo.innerHTML = Vazio("Autor não encontrado na Open Library.");
                return;
            }

            conteudo.innerHTML = erro.tipo === "sem-internet" ? SemInternet(null) : Erro(escapar(erro.message));
            conteudo.querySelector('[data-acao="tentar-de-novo"]').addEventListener("click", carregar);
        }
    }

    function desenharAutor(autor) {
        conteudo.innerHTML = `
            <div class="autor-topo">
                ${Foto(autor)}
                <p class="sobretitulo">Autor</p>
                <h1 class="autor-nome">${escapar(autor.nome)}</h1>
                ${Vida(autor) ? `<p class="texto-fraco">${Vida(autor)}</p>` : ""}
            </div>

            <section class="bloco" id="bio">
                <h2 class="secao-titulo">Biografia</h2>
                ${autor.bio ? TextoLongo(autor.bio) : `<p class="texto-fraco">A Open Library ainda não tem biografia deste autor.</p>`}
            </section>

            <section class="bloco">
                <h2 class="secao-titulo">Livros mais procurados</h2>
                <div id="estante-obras"></div>
            </section>

            <a class="link-externo" href="https://openlibrary.org/authors/${encodeURIComponent(autor.id)}" target="_blank" rel="noopener">
                Ver na Open Library <i data-lucide="external-link"></i>
            </a>
        `;
        createIcons({ icons });
        ligarLerMais(conteudo.querySelector("#bio"));

        carregarEstante(conteudo.querySelector("#estante-obras"), {
            chave: `obras:${id}`,
            buscar: () => buscarDoAutor(id, 9),
            vazio: "Não achamos livros deste autor."
        });
    }

    carregar();
}

export default { url: "#/autor", comId: true, label: "", icon: "user-round", pagina: Autor };
