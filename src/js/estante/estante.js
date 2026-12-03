import { Capa } from "../cartao-livro/cartao-livro.js";
import { Erro, Vazio, SemInternet } from "../componentes/estados.js";
import { guardarBusca, lerBusca } from "../servicos/cache.js";
import { escapar } from "../utilitarios/escapar.js";

function Estante(livros) {
    const itens = livros.map(livro => `
        <li class="estante-item">
            <a href="#/detalhe/${encodeURIComponent(livro.id)}">
                ${Capa(livro)}
                <span class="estante-titulo">${escapar(livro.titulo)}</span>
                <span class="estante-autor">${escapar(livro.autores)}</span>
            </a>
        </li>
    `);

    return `<ul class="estante">${itens.join("")}</ul>`;
}

function EsqueletoEstante(texto = "Carregando livros...", quantidade = 6) {
    const item = `
        <li class="estante-item" aria-hidden="true">
            <div class="capa esqueleto"></div>
            <span class="linha-esqueleto esqueleto"></span>
        </li>
    `;

    return `
        <p class="texto-carregando" role="status">${texto}</p>
        <ul class="estante">${item.repeat(quantidade)}</ul>
    `;
}

// uma estante que busca na API tem os quatro estados da tela inteira e também usa o cache:
// sem internet, mostra a última resposta guardada com o aviso da hora
async function carregarEstante(lugar, opcoes) {
    const { chave, buscar, vazio = "Nenhum livro por aqui." } = opcoes;

    function desenhar(livros, momento) {
        if (!livros.length) {
            lugar.innerHTML = Vazio(vazio);
            return;
        }
        lugar.innerHTML = `${momento ? SemInternet(momento) : ""}${Estante(livros)}`;
    }

    lugar.innerHTML = EsqueletoEstante();

    try {
        const livros = await buscar();
        guardarBusca(chave, livros);
        if (lugar.isConnected) desenhar(livros, null);
    } catch (erro) {
        if (!lugar.isConnected) return;

        const guardado = erro.tipo === "sem-internet" ? lerBusca(chave) : null;

        if (guardado) {
            desenhar(guardado.livros, guardado.momento);
            return;
        }

        lugar.innerHTML = erro.tipo === "sem-internet" ? SemInternet(null) : Erro(escapar(erro.message));
        lugar.querySelector('[data-acao="tentar-de-novo"]').addEventListener("click", () => carregarEstante(lugar, opcoes));
    }
}

export { Estante, EsqueletoEstante, carregarEstante };
