import "./nao-encontrada.css";

function NaoEncontrada(app) {
    app.innerHTML = `
        <section class="nao-encontrada">
            <span class="nao-encontrada-icone"><i data-lucide="book-x"></i></span>
            <p class="sobretitulo">Página não encontrada</p>
            <h1 class="titulo-tela">Esta página não está na estante</h1>
            <p class="texto-fraco">O endereço que você abriu não existe no KiLivro.</p>
            <div class="nao-encontrada-acoes">
                <a class="botao" href="#/inicio"><i data-lucide="house"></i> Voltar ao início</a>
                <a class="botao botao-claro" href="#/resultados"><i data-lucide="search"></i> Buscar um livro</a>
            </div>
        </section>
    `;
}

export default { pagina: NaoEncontrada };
