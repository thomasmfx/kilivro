import Inicio from "../paginas/inicio/inicio.js";
import Resultados from "../paginas/resultados/resultados.js";
import Detalhe from "../paginas/detalhe/detalhe.js";
import Favoritos from "../paginas/favoritos/favoritos.js";
import Sobre from "../paginas/sobre/sobre.js";

const mapaDeRotas = [
    Inicio,
    Resultados,
    Detalhe,
    Favoritos,
    Sobre
]

const ROTA_PADRAO = "#/inicio"

export { mapaDeRotas, ROTA_PADRAO }
