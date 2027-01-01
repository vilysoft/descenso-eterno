# Descenso Eterno

ARPG isométrico de fútbol e infierno, para un jugador, en el navegador. El presidente firmó un contrato con el Diablo y tu club se va al descenso. Para volver a Primera hay que tocar fondo: bajá categoría por categoría, juntá equipo y rompé ese papel.

Nace de [Picado Eterno](https://github.com/vilysoft/picado-eterno): comparte el 10, los sonidos y varias técnicas, pero acá los ataques los ejecutás vos y los rivales de cada nivel están contados.

<p align="center"><a href="https://vilysoft.github.io/descenso-eterno/"><img src="jugar.svg" alt="Jugar ahora" width="280"></a></p>

Funciona en compu y en celular, sin descargar nada.

## Cómo se juega

| | Compu | Celular |
| --- | --- | --- |
| Moverse | WASD o flechas | Arrastrar el dedo |
| Pase | Clic | Botón grande |
| Barrida | Espacio | Su botón |
| Técnicas elegidas | Clic derecho, Q y E | Tocar para apuntar solo, arrastrar para apuntar vos |
| Bidón | F | Su botón |
| Equipo, Pizarra, Técnicas | I, T, R | Botones de arriba y pausa |
| Pausa | Esc | Botón II |

## Qué tiene

- **4 categorías** con mapas al azar y un jefe cada una, y después un Subsuelo sin final.
- **6 técnicas** para elegir al subir de nivel (niveles 3, 5, 8, 11, 14 y 17); se llevan 3 a la vez.
- **Pizarra** de talentos con dos pestañas: el esquema general y una rama por técnica.
- **Equipo** en 6 lugares y 4 rarezas, con legendarios que cambian las reglas. Se ve puesto en el jugador.
- **4 tipos de pelota**, que son el arma y cambian cómo pega el Pase.

El progreso se guarda por nivel en el navegador de cada dispositivo.

## Código

El juego es un solo archivo, `index.html`, sin dependencias (solo carga dos tipografías de Google Fonts). Se arma a partir de `src/`:

- `src/pagina.html`: estructura y estilos.
- `src/juego.js`: datos, generación de mapas, combate y rivales.
- `src/escenarios.js`: aspecto de cada categoría (pisos, paredes, techos, arcos y objetos).
- `src/dibujo.js`: dibujo, menús e interfaz.

Editá en `src/` y corré `./armar.sh`; no edites `index.html` a mano. Abriendo `index.html#prueba` queda disponible `window.__d` para probar desde la consola.

Los cambios de cada versión están en el [changelog](CHANGELOG.md).
