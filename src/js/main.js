import { createIcons, icons } from "lucide";
import { mapaDeRotas, ROTA_PADRAO } from "./rotas/rotas.js";
import { Navbar } from "./navbar/navbar.js";
import NaoEncontrada from "./paginas/nao-encontrada/nao-encontrada.js";

const app = document.getElementById("app");

function lerHash() {
    const hash = window.location.hash || ROTA_PADRAO;
    const [url, query = ""] = hash.split("?");
    return { url, parametros: Object.fromEntries(new URLSearchParams(query)) };
}

async function renderizarPagina() {
    const { url, parametros } = lerHash();
    const detalhe = /^#\/detalhe\/([^/]+)$/.exec(url);
    const rota = mapaDeRotas.find(item => (item.url === url && item.url !== "#/detalhe") || (detalhe && item.url === "#/detalhe"));
    if (detalhe) parametros.id = detalhe[1];

    Navbar(mapaDeRotas, url);
    await (rota || NaoEncontrada).pagina(app, parametros);
    createIcons({ icons });
}

window.addEventListener("DOMContentLoaded", renderizarPagina);
window.addEventListener("hashchange", renderizarPagina);
