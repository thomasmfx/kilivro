import { escapar } from "../utilitarios/escapar.js";

const TONS_DE_CAPA = 4;

// o mesmo livro sempre cai no mesmo tom, então a capa desenhada não muda de cor entre as telas
function tomDaCapa(id) {
    let soma = 0;
    for (const letra of id) soma += letra.charCodeAt(0);
    return soma % TONS_DE_CAPA;
}

// a capa desenhada fica atrás da <img>: se a imagem não vier (livro sem capa, sem internet),
// o main.js remove a <img> quebrada e o título desenhado aparece no lugar
function Capa(livro, classeExtra = "") {
    return `
        <div class="capa capa-tom-${tomDaCapa(livro.id)} ${classeExtra}">
            <span class="capa-titulo">${escapar(livro.titulo)}</span>
            ${livro.capa ? `<img src="${livro.capa}" alt="" loading="lazy">` : ""}
        </div>
    `;
}

function formatarNota(nota) {
    return nota.toLocaleString("pt-BR", { minimumFractionDigits: 1 });
}

function Nota(nota) {
    return nota ? `<span class="nota" aria-label="nota ${formatarNota(nota)} de 5">★ ${formatarNota(nota)}</span>` : "";
}

function CartaoLivro(livro, etiqueta = "") {
    return `
        <li class="cartao-livro">
            <a href="#/detalhe/${encodeURIComponent(livro.id)}">
                ${Capa(livro)}
                <div class="dados">
                    <h2 class="nome">${escapar(livro.titulo)}</h2>
                    <p class="meta">${escapar(livro.autores)}</p>
                    <p class="meta">${livro.ano ?? "ano desconhecido"} ${Nota(livro.nota)}</p>
                    ${etiqueta}
                </div>
            </a>
        </li>
    `;
}

function EsqueletoLista(texto, quantidade = 4) {
    const cartao = `
        <li class="cartao-livro cartao-esqueleto" aria-hidden="true">
            <div class="capa esqueleto"></div>
            <div class="dados">
                <span class="linha-esqueleto esqueleto"></span>
                <span class="linha-esqueleto linha-curta esqueleto"></span>
            </div>
        </li>
    `;

    return `
        <p class="texto-carregando" role="status">${texto}</p>
        <ul class="lista-livros">${cartao.repeat(quantidade)}</ul>
    `;
}

export { Capa, Nota, CartaoLivro, EsqueletoLista, formatarNota };
