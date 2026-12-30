# Bingo 2027

Un bingo de predicciones para tres amigos. Cada uno escribe 5 cosas sobre cada uno de los otros dos y, a final de 2027, se comprueba cuáles se han cumplido.

## Cómo se juega

1. Uno entra con Google, escribe los tres nombres e invita a los otros por WhatsApp.
2. Cada uno entra con su cuenta, elige su nombre y rellena 10 predicciones y 3 objetivos. Se guardan solos y se pueden editar hasta que se crea el tablero.
3. Cuando los tres están listos, cualquiera crea el tablero de 5×6.
4. Al tocar una casilla se marca como cumplida, no cumplida o pendiente. Los tres lo ven al momento.
5. Una fila, una columna, una diagonal de cinco o las cuatro esquinas sacan un objetivo al azar, que se cumple entre los tres.

## Conectar Firebase

1. En [console.firebase.google.com](https://console.firebase.google.com), crea un proyecto con el plan gratuito (Spark). Google Analytics no hace falta.
2. **Authentication** → Comenzar → activa **Google**.
3. **Authentication** → Configuración → Dominios autorizados → añade `sirjavs.github.io`.
4. **Firestore Database** → crea la base de datos en modo producción, en una región europea.
5. **Firestore Database** → Reglas → pega el contenido de `firestore.rules` y publica.
6. **Configuración del proyecto** → Tus apps → Web → registra la app y copia `firebaseConfig` en `config.js`.

La configuración de `config.js` no es secreta. Los datos los protegen las reglas: solo los tres jugadores ven el tablero, y nadie ve las tarjetas de otro hasta que se crea.
