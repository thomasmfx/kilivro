function Cabecalho({ termo = "", voltarPara = "#/inicio" } = {}) {
    return `
        <header class="cabecalho">
            <a class="botao-redondo" href="${voltarPara}" aria-label="Voltar">&lsaquo;</a>
            <div class="campo-busca">
                <input id="busca-input" type="search" value="${termo}" placeholder="Assunto, título ou autor">
            </div>
        </header>
    `;
}

export { Cabecalho };
