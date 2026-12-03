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

// "#/detalhe/OL1003040W" vira caminho "#/detalhe" e id "OL1003040W"; só rotas com comId aceitam id
function separarId(url) {
    const [, caminho = url, id = null] = /^(#\/[^/]*)(?:\/([^/]+))?$/.exec(url) ?? [];
    return { caminho, id };
}

async function renderizarPagina() {
    const { url, parametros } = lerHash();
    const { caminho, id } = separarId(url);
    const rota = mapaDeRotas.find(item => item.url === caminho && Boolean(item.comId) === Boolean(id));
    if (id) parametros.id = id;

    Navbar(mapaDeRotas, caminho);
    window.scrollTo(0, 0);
    await (rota || NaoEncontrada).pagina(app, parametros);
    createIcons({ icons });
}

// o evento de erro da imagem não sobe pelo DOM, por isso a captura. Sem a <img> quebrada
// (capa que não existe ou sem internet), aparece a capa desenhada que está atrás dela
document.addEventListener("error", evento => {
    if (evento.target.tagName === "IMG") evento.target.remove();
}, true);

window.addEventListener("DOMContentLoaded", renderizarPagina);
window.addEventListener("hashchange", renderizarPagina);
