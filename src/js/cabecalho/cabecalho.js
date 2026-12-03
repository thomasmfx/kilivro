function Cabecalho({ termo = "", voltarPara = "#/inicio", dica = "Assunto, título ou autor" } = {}) {
    return `
        <header class="cabecalho">
            <a class="botao-redondo" href="${voltarPara}" aria-label="Voltar"><i data-lucide="arrow-left"></i></a>
            <label class="campo-busca">
                <i data-lucide="search"></i>
                <span class="so-leitor">Buscar livros</span>
                <input id="busca-input" type="search" enterkeyhint="search" value="${termo}" placeholder="${dica}">
            </label>
        </header>
    `;
}

export { Cabecalho };
