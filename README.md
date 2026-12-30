# Bingo 2027

Un bingo de predicciones para tres amigos. Cada uno escribe 5 cosas sobre los otros dos y, a final de 2027, se comprueba cuáles se han cumplido.

## Cómo se juega

1. Uno abre la web, escribe los tres nombres y manda a cada amigo su enlace.
2. Cada amigo escribe 5 predicciones y 3 objetivos, y devuelve el enlace que le da la web.
3. Con las 15 predicciones se crea un tablero de 4×4 con un comodín.
4. Al tocar una casilla se marca como cumplida, no cumplida o pendiente.
5. Una fila, una columna, una diagonal o las cuatro esquinas sacan un objetivo al azar, que se cumple entre los tres.

## Dónde se guarda

No hay servidor. El tablero se guarda en `tablero.json`, en la raíz de este repositorio:

- **Primera vez:** pulsa «Guardar en GitHub» en la web, pega el contenido en el archivo nuevo y haz commit.
- **Cambios:** el mismo botón abre el archivo para sustituir su contenido.

Hasta que se guarda, el tablero solo existe en el navegador de quien lo creó y en el enlace que comparta.

El repositorio es público, así que cualquiera puede leer `tablero.json`. Si preferís que no se vea, no lo guardéis aquí y conservad el enlace del tablero, que lo lleva dentro.

## Probarlo en local

```
python3 -m http.server
```
