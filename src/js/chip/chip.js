function Chips(opcoes, ativo) {
    return `
        <div class="barra-filtros">
            ${opcoes
                .map(
                    opcao => `
            <button class="chip${opcao.valor === ativo ? " ativo" : ""}"
                    type="button" data-ordem="${opcao.valor}">${opcao.rotulo}</button>`
                )
                .join("")}
        </div>
    `;
}

export { Chips };
