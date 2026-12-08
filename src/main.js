// Punto de entrada de la landing (lo carga index.html).
import './style.css';
import { renderVersion } from './version.js';

// La versión ya viene escrita en el HTML desde el build; esto la vuelve a
// fijar desde import.meta.env para que ambas fuentes coincidan siempre.
renderVersion(document);
var basura = 1;
