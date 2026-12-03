import "./inicio.css";

function Inicio(app) {
    app.innerHTML = `
        <header class="cabecalho"><h1 class="titulo-tela">O que eu leio agora?</h1></header>
        <section class="conteudo inicio">
            <p>Que livros existem sobre o assunto que eu quero?</p>
            <form class="formulario-busca">
                <label for="termo-busca">Busque um assunto, título ou autor</label>
                <input id="termo-busca" name="termo" type="search" required placeholder="Ex.: astronomia">
                <button type="submit">Buscar livros</button>
            </form>
        </section>
    `;
    app.querySelector("form").addEventListener("submit", evento => {
        evento.preventDefault();
        const termo = app.querySelector("#termo-busca").value.trim();
        if (termo) window.location.hash = `#/resultados?${new URLSearchParams({ termo })}`;
    });
}

export default { url: "#/inicio", label: "Início", icon: "house", pagina: Inicio };
