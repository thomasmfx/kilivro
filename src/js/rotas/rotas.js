import Inicio from "../paginas/inicio/inicio.js";
import Resultados from "../paginas/resultados/resultados.js";
import Favoritos from "../paginas/favoritos/favoritos.js";
import Sobre from "../paginas/sobre/sobre.js";
import Detalhe from "../paginas/detalhe/detalhe.js";
import Autor from "../paginas/autor/autor.js";

const mapaDeRotas = [
    Inicio,
    Resultados,
    Favoritos,
    Sobre,
    Detalhe,
    Autor
]

const ROTA_PADRAO = "#/inicio"

export { mapaDeRotas, ROTA_PADRAO }
