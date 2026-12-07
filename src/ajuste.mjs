/*
 * Ajuste sobre el resultado de ELD para textos cortos.
 * ELD decide por n-gramas y, con dos o tres palabras, el español, el portugués
 * y el catalán quedan casi empatados («hola mundo» salía portugués). Aquí se
 * suman pistas de palabras muy distintivas de cada idioma y una preferencia
 * mínima por el español (el público del sitio escribe en español), que solo
 * decide empates casi exactos.
 */

const LEXICO = {
  es: 'hola y muy los las gracias buenos buenas noches tardes estoy soy eres yo usted ustedes tengo tienes quiero mucho mucha muchos muchas hasta tambien adios senor senora manana nosotros ellos donde cuando ahora entonces vale chido oye',
  pt: 'voce voces nao obrigado obrigada tudo muito muita sim eu isso tambem bom boa ola oi estou sou fazer agora ate tchau beleza obrigadao entao',
  ca: 'molt molta moltes gracies adeu avui amb els aixo doncs estic ets jo nosaltres vosaltres perque tambe fins bona bones nit tarda',
  en: 'hi hello hey the and you are thanks thank what how good morning night my yes please love this with',
  it: 'ciao grazie sono stai buongiorno buonasera della questo questa molto anche gli perche',
  fr: 'bonjour salut merci oui je vous nous avec pour beaucoup suis bonsoir tres aujourd hui',
  de: 'hallo danke ich und nicht ist guten tag bitte das der ein eine wie geht',
};

const PALABRAS = new Map();
for (const [idioma, lista] of Object.entries(LEXICO)) {
  for (const p of lista.split(' ')) PALABRAS.set(p, idioma);
}

const PESO_PALABRA = 0.04;
const TOPE_PALABRAS = 0.12;
const PREFERENCIA_ES = 0.015;

const sinAcentos = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

export function palabrasDe(texto) {
  return sinAcentos(texto.toLowerCase()).split(/[^a-zñç]+/u).filter(Boolean);
}

/** Devuelve { idioma, puntuaciones: [[codigo, valor], ...], fiable, porPalabras } */
export function ajustar(texto, resultadoEld) {
  const palabras = palabrasDe(texto);
  const votos = {};
  for (const p of palabras) {
    const idioma = PALABRAS.get(p);
    if (idioma) votos[idioma] = (votos[idioma] || 0) + 1;
  }
  if (/[¿¡ñ]/u.test(texto)) votos.es = (votos.es || 0) + 1;
  if (/[ãõ]/u.test(texto)) votos.pt = (votos.pt || 0) + 1;
  if (/l·l/u.test(texto)) votos.ca = (votos.ca || 0) + 1;

  const base = resultadoEld.getScores();
  const valores = Object.values(base);
  const suelo = valores.length ? Math.min(...valores) : 0.5;
  const ajustadas = { ...base };

  for (const [idioma, n] of Object.entries(votos)) {
    ajustadas[idioma] = (ajustadas[idioma] ?? suelo) + Math.min(TOPE_PALABRAS, n * PESO_PALABRA);
  }
  if (ajustadas.es !== undefined) ajustadas.es += PREFERENCIA_ES;

  // Con una a tres palabras, si el vocabulario apunta claramente a un idioma, manda el vocabulario.
  const ordenVotos = Object.entries(votos).sort((a, b) => b[1] - a[1]);
  let porPalabras = false;
  if (palabras.length <= 3 && ordenVotos.length && (ordenVotos.length === 1 || ordenVotos[0][1] > ordenVotos[1][1])) {
    const [ganador] = ordenVotos[0];
    const maximo = Math.max(0, ...Object.values(ajustadas));
    if (ajustadas[ganador] < maximo + 0.01) ajustadas[ganador] = maximo + 0.01;
    porPalabras = true;
  }

  const puntuaciones = Object.entries(ajustadas).sort((a, b) => b[1] - a[1]);
  if (!puntuaciones.length) return { idioma: '', puntuaciones, fiable: false, porPalabras };

  const [idioma, primero] = puntuaciones[0];
  const margen = puntuaciones[1] ? primero - puntuaciones[1][1] : 1;
  const fiable = palabras.length >= 3 && margen >= 0.02
    && (resultadoEld.isReliable() || (votos[idioma] || 0) >= 2);
  return { idioma, puntuaciones, fiable, porPalabras };
}
