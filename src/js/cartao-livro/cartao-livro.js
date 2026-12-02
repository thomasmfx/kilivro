function Capa(livro) {
    if (!livro.capa) {
        return `<div class="capa sem-capa">sem capa</div>`;
    }

    return `<img class="capa" src="${livro.capa}" alt="Capa de ${livro.titulo}" loading="lazy">`;
}

function CartaoLivro(livro) {
    return `
        <li class="cartao-livro">
            <a href="#/detalhe/${livro.id}">
                ${Capa(livro)}
                <div class="dados">
                    <h2 class="nome">${livro.titulo}</h2>
                    <p class="meta">${livro.autores}</p>
                    <p class="meta">${livro.ano ?? "ano desconhecido"}</p>
                </div>
            </a>
        </li>
    `;
}

export { CartaoLivro };
