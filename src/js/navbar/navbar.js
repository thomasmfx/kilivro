function Navbar(rotas, atual) {
    const nav = document.getElementById("navbar");

    const itens = rotas
        .filter(rota => rota.label !== "")
        .map(rota => {
            const ativo = rota.url === atual;

            return `
                <li>
                    <a
                        class="item${ativo ? " ativo" : ""}"
                        href="${rota.url}"
                        ${ativo ? 'aria-current="page"' : ""}
                    >
                        <i data-lucide="${rota.icon}"></i>
                        ${rota.label}
                    </a>
                </li>
            `;
        })
        .join("");

    nav.innerHTML = `
        <nav class="menu">
            <ul>
                ${itens}
            </ul>
        </nav>
    `;
}

export { Navbar };
