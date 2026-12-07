# Detector de idioma (JavaScript, en el navegador)

Detecta en qué idioma está un texto sin enviarlo a ningún servidor. Reconoce 60 idiomas y está afinado para frases cortas en español.

**Pruébalo online:** [Detector de idioma gratis en El Oráculo IA](https://eloraculoia.com/detector-de-idioma/)

![Detector de idioma detectando un texto en portugués, con los idiomas más parecidos debajo](docs/captura.jpg)

## Qué hace

- Detecta el idioma mientras escribes y muestra los cuatro idiomas más parecidos con su puntuación.
- Avisa cuando el resultado no es fiable: textos muy cortos o idiomas con mucho vocabulario en común (español, portugués, catalán, italiano).
- Funciona entero en el navegador. El texto no sale del dispositivo.

## Cómo funciona

La detección base la hace [Efficient Language Detector (ELD)](https://github.com/nitotm/efficient-language-detector-js), de Nito T.M., que compara las secuencias de letras del texto (n-gramas) con perfiles de 60 idiomas. Usa la base de datos más pequeña (`eld/extrasmall`), que cabe en una página web.

Con dos o tres palabras, ELD deja casi empatados el español, el portugués y el catalán: «hola mundo» o «hola amigo» salían como portugués. `src/ajuste.mjs` corrige esos casos:

1. Suma puntos por palabras muy características de cada idioma («hola», «muy», «gracias» en español; «você», «não», «obrigado» en portugués; «molt», «avui» en catalán…) y por signos como `¿`, `¡`, `ñ` o `ã`.
2. Da una ventaja mínima al español, que solo decide empates casi exactos.
3. Con tres palabras o menos, si el vocabulario apunta claramente a un idioma, manda el vocabulario, y la interfaz lo presenta como una suposición.

En el conjunto de prueba (`test/pruebas.mjs`, 89 frases cortas y largas en 10 idiomas), ELD solo acierta 71 y con el ajuste acierta 87, sin empeorar ningún caso que ya acertaba.

## Uso

```bash
npm install
npm test        # compara ELD solo y ELD con ajuste
npm run build   # genera dist/detector-idioma.js
```

La página necesita un contenedor con estos atributos:

```html
<section data-detector-idioma>
  <form>
    <textarea data-di-texto maxlength="5000"></textarea>
    <span data-di-contador></span>
    <button type="button" data-di-ejemplo>Probar un ejemplo</button>
    <button type="button" data-di-borrar>Borrar</button>
    <button type="submit">Detectar idioma</button>
  </form>
  <div data-di-resultado aria-live="polite"></div>
</section>
<script src="dist/detector-idioma.js" defer></script>
```

Para usar solo la lógica en tu código:

```js
import { eld } from 'eld/extrasmall';
import { ajustar } from './src/ajuste.mjs';

const r = ajustar('hola mundo', eld.detect('hola mundo'));
// r.idioma → 'es', r.fiable → false, r.puntuaciones → [['es', 0.816], ['pt', 0.755], …]
```

## Limitaciones

- Con una sola palabra cualquier detector adivina. Con una frase de cinco o seis palabras el resultado ya suele ser fiable.
- No reconoce gallego, indonesio ni lenguas indígenas americanas como náhuatl, quechua o guaraní, porque ELD no las incluye.

Si vas a detectar el idioma de los mensajes de tus usuarios para responderles en el mismo idioma, en El Oráculo IA hay una guía sobre [cómo detectar el idioma y responder en el del usuario](https://eloraculoia.com/detectar-idioma-y-responder-en-el-del-usuario/).

## Licencia

Apache 2.0. Incluye ELD de Nito T.M. (Apache 2.0); ver `NOTICE`.
