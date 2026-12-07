/*
 * Detector de idioma de El Oráculo IA.
 * Todo ocurre en el navegador: el texto no se envía a ningún servidor.
 * Usa Efficient Language Detector (ELD) de Nito T.M., licencia Apache 2.0:
 * https://github.com/nitotm/efficient-language-detector-js
 */
import { eld } from 'eld/extrasmall';
import { ajustar } from './ajuste.mjs';

const nombres = new Intl.DisplayNames(['es'], { type: 'language' });
const nombre = (codigo) => {
  let n = codigo;
  try { n = nombres.of(codigo) || codigo; } catch (e) { /* código desconocido */ }
  return n.charAt(0).toUpperCase() + n.slice(1);
};

const EJEMPLOS = [
  'Obrigado por tudo, foi um prazer conhecer você.',
  'Bon dia! Avui fa un sol esplèndid a la platja.',
  'Ich habe keine Ahnung, wo ich meine Schlüssel gelassen habe.',
  'Je voudrais un café et un croissant, s’il vous plaît.',
  'Kaixo! Zer moduz zaude gaur?',
  'Ci vediamo domani sera davanti al cinema.',
  'Het weer is vandaag erg mooi in Amsterdam.',
  'Dziękuję bardzo za pomoc, to było bardzo miłe.',
  'Bugün hava çok güzel, parka gidelim mi?',
  'Привет! Как у тебя дела?',
  'Σας ευχαριστώ πολύ για τη βοήθεια.',
  'Tack så mycket för hjälpen i går.',
];

function contar(texto) {
  const palabras = texto.trim() ? texto.trim().split(/\s+/u).length : 0;
  return `${texto.length} caracteres · ${palabras} ${palabras === 1 ? 'palabra' : 'palabras'}`;
}

function iniciar(raiz) {
  const campo = raiz.querySelector('[data-di-texto]');
  const salida = raiz.querySelector('[data-di-resultado]');
  const contador = raiz.querySelector('[data-di-contador]');
  const ejemplo = raiz.querySelector('[data-di-ejemplo]');
  const borrar = raiz.querySelector('[data-di-borrar]');
  let ultimoEjemplo = -1;
  let espera;

  function pintar() {
    const texto = campo.value;
    contador.textContent = contar(texto);
    const limpio = texto.trim();

    if (!limpio) {
      salida.innerHTML = '<p class="di-vacio">Escribe o pega un texto y aquí aparecerá su idioma.</p>';
      return;
    }

    const a = ajustar(limpio, eld.detect(limpio));
    const puntuaciones = a.puntuaciones.slice(0, 4);

    if (!a.idioma || !puntuaciones.length) {
      salida.innerHTML = '<p class="di-vacio">No hay suficiente texto para saberlo. Prueba con una frase completa: '
        + 'con una sola palabra muy corta casi ningún detector puede decidir.</p>';
      return;
    }

    const maximo = puntuaciones[0][1] || 1;
    const segundo = puntuaciones[1];
    const cerca = segundo && segundo[1] / maximo > 0.93;
    let aviso;
    if (a.porPalabras && !a.fiable) {
      aviso = 'Con tan poco texto es una suposición basada en palabras típicas de cada idioma. Escribe una frase completa para confirmarlo.';
    } else if (!a.fiable) {
      aviso = 'Resultado poco fiable: el texto es corto o se parece a varios idiomas. Añade más texto para confirmarlo.';
    } else if (cerca) {
      aviso = `Resultado fiable, aunque ${nombre(segundo[0]).toLowerCase()} también encaja bastante: son idiomas con mucho vocabulario en común.`;
    } else {
      aviso = 'Resultado fiable.';
    }

    const barras = puntuaciones.map(([codigo, valor], i) => `
      <li${i === 0 ? ' class="es-primero"' : ''}>
        <span class="di-nombre">${nombre(codigo)} <code>${codigo}</code></span>
        <span class="di-barra"><span style="width:${Math.max(4, Math.round((valor / maximo) * 100))}%"></span></span>
      </li>`).join('');

    salida.innerHTML = `
      <p class="di-etiqueta">// idioma detectado</p>
      <p class="di-idioma">${nombre(a.idioma)} <code>${a.idioma}</code></p>
      <p class="di-aviso${a.fiable ? '' : ' es-dudoso'}">${aviso}</p>
      <p class="di-etiqueta">// idiomas más parecidos</p>
      <ol class="di-lista">${barras}</ol>`;
  }

  campo.addEventListener('input', () => {
    clearTimeout(espera);
    espera = setTimeout(pintar, 200);
  });
  ejemplo.addEventListener('click', () => {
    let i;
    do { i = Math.floor(Math.random() * EJEMPLOS.length); } while (i === ultimoEjemplo);
    ultimoEjemplo = i;
    campo.value = EJEMPLOS[i];
    pintar();
    campo.focus();
  });
  borrar.addEventListener('click', () => {
    campo.value = '';
    pintar();
    campo.focus();
  });
  raiz.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    pintar();
  });
  raiz.classList.add('esta-listo');
  pintar();
}

document.querySelectorAll('[data-detector-idioma]').forEach(iniciar);
