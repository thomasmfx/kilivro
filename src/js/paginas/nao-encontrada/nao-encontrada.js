function NaoEncontrada(app) {
    app.innerHTML = `
        <header class="cabecalho"><h1 class="titulo-tela">P?gina n?o encontrada</h1></header>
        <section class="conteudo"><p>N?o encontramos esta p?gina.</p><p><a href="#/inicio">Voltar ao in?cio</a></p></section>
    `;
}

export default { pagina: NaoEncontrada };
