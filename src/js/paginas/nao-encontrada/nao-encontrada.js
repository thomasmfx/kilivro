function NaoEncontrada(app) {
    app.innerHTML = `
        <header class="cabecalho"><h1 class="titulo-tela">Página não encontrada</h1></header>
        <section class="conteudo"><p>Não encontramos esta página.</p><p><a href="#/inicio">Voltar ao início</a></p></section>
    `;
}

export default { pagina: NaoEncontrada };
