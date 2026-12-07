import { eld } from 'eld/extrasmall';
import { ajustar } from '../src/ajuste.mjs';

const casos = {
  es: ['hola', 'Hola', 'hola como estas', 'hola que tal', 'hola, como estas?', 'hola soy hector', 'hola buenas tardes',
    'hola amigo', 'hola como estan todos', 'hola mundo', 'buenas noches', 'que onda', 'te quiero mucho',
    'hola como estas, estoy probando la pagina', 'hola mi nombre es hector y me gusta programar',
    'hola, estoy escribiendo un texto en espanol para probar si lo detecta bien',
    'esto es una prueba', 'no se que poner aqui', 'donde esta el bano', 'mañana vamos al cine con mis amigos',
    'el perro come croquetas', 'la casa es grande', 'tengo hambre', 'quiero aprender ingles', 'me duele la cabeza',
    'hola como estas yo estoy bien gracias', 'buenos dias a todos', 'feliz navidad', 'que hora es', 'gracias',
    'hola amigo como estas', 'hola mundo esto es una prueba', 'hola que tal estas', 'hi hola', 'hola hola hola',
    'La inteligencia artificial está cambiando la forma en que trabajamos.', 'Mi mamá cocina muy rico',
    'Pega un texto y descubre en qué idioma está.', 'vamos a la playa', 'que bonito dia', 'yo tambien'],
  pt: ['ola tudo bem', 'bom dia', 'obrigado', 'eu gosto de voce', 'onde fica a praia', 'nao sei o que fazer', 'olá', 'oi',
    'Obrigado por tudo, foi um prazer conhecer você.', 'Obrigado por tudo', 'boa noite', 'tudo bem com voce?',
    'A inteligência artificial está mudando a forma como trabalhamos.', 'vamos para a praia amanha'],
  en: ['hi', 'hello', 'hey', 'hi how are you', 'good morning', 'thank you very much', 'where is the bathroom', 'i love you',
    'Artificial intelligence is changing the way we work.'],
  fr: ['bonjour', 'merci beaucoup', 'je t aime', 'comment allez vous', 'Je voudrais un café et un croissant, s’il vous plaît.', 'salut'],
  it: ['ciao come stai', 'grazie mille', 'ciao', 'Ci vediamo domani sera davanti al cinema.', 'buongiorno'],
  ca: ['bon dia', 'moltes gracies', 'Bon dia! Avui fa un sol esplèndid a la platja.', 'com estàs?', 'bona nit', 'avui fa molt de fred'],
  de: ['hallo', 'danke', 'Ich habe keine Ahnung, wo ich meine Schlüssel gelassen habe.', 'guten tag', 'wie geht es dir'],
  eu: ['Kaixo! Zer moduz zaude gaur?'],
  nl: ['Het weer is vandaag erg mooi in Amsterdam.'],
  sv: ['Tack så mycket för hjälpen i går.'],
  gl: [],
};

let antes = 0, despues = 0, total = 0;
for (const [esperado, frases] of Object.entries(casos)) {
  for (const f of frases) {
    total++;
    const r = eld.detect(f);
    const a = ajustar(f, r);
    if (r.language === esperado) antes++;
    if (a.idioma === esperado) despues++;
    const marca = a.idioma === esperado ? (r.language === esperado ? '  ' : '+ ') : (r.language === esperado ? '- ' : '✗ ');
    const top = a.puntuaciones.slice(0, 3).map(([k, v]) => k + ':' + v.toFixed(3)).join(' ');
    console.log(marca + esperado + ' ' + JSON.stringify(f).padEnd(72) + (r.language || '--').padEnd(3) + '→ ' + (a.idioma || '--').padEnd(3) + (a.fiable ? 'fiable ' : 'dudoso ') + top);
  }
}
console.log(`ELD solo: ${antes}/${total}   con ajuste: ${despues}/${total}`);
