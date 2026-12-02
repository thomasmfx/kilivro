import { createIcons, icons } from "lucide";
import { mapaDeRotas, ROTA_PADRAO } from "./rotas/rotas.js";
import { Navbar } from "./navbar/navbar.js";

const app = document.getElementById("app");

function lerHash() {
    const hash = window.location.hash || ROTA_PADRAO;
    const [url, query = ""] = hash.split("?");

    return {
        url,
        parametros: Object.fromEntries(new URLSearchParams(query))
    };
}

async function renderizarPagina() {
    const { url, parametros } = lerHash();

    const rota = mapaDeRotas.find(
        rota => rota.url === url
    );

    Navbar(mapaDeRotas, url);

    if (rota) {
        await rota.pagina(app, parametros);
    } else {
        app.innerHTML = `
            <h1>Página não encontrada</h1>
        `;
    }

    // navbar e página são redesenhadas a cada rota, então os <i data-lucide> novos precisam ser convertidos de novo
    createIcons({ icons });
}

window.addEventListener("DOMContentLoaded", renderizarPagina);

window.addEventListener("hashchange", renderizarPagina);
