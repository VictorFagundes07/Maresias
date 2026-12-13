(() => {
const business = Object.freeze({
  name: 'Maresias Barbearia',
  whatsapp: '5517996562457',
  address: 'Avenida Líbero de Almeida Silvares, 2448, Fernandópolis, SP, 15603-087',
  bookingUrl: 'https://sites.appbarber.com.br/maresiasbarbearia',
  instagramUrl: 'https://www.instagram.com/maresiasbarbearia/',
  facebookUrl: 'https://www.facebook.com/maresiasbarbearia/',
  playUrl: 'https://play.google.com/store/apps/details?id=br.com.starapp.appbarbercli&hl=pt_BR',
  appleUrl: 'https://apps.apple.com/br/app/appbarber-cliente/id6450795073',
});

const services = Object.freeze([
  { name: 'Corte de Cabelo', detail: 'Corte clássico ou moderno, degradê impecável e lavagem.' },
  { name: 'Barba Completa', detail: 'Alinhamento, toalha quente, hidratação e navalha.' },
  { name: 'Corte + Barba', detail: 'O combo completo: cabelo e barba com atendimento premium.' },
  { name: 'Sobrancelha', detail: 'Alinhamento preciso na navalha ou pinça, harmonizando o rosto.' },
  { name: 'Acabamento / Pezinho', detail: 'Manutenção rápida de contornos e pezinho para manter o visual em dia.' },
]);

const team = Object.freeze([
  { name: 'Adryan', image: './assets/images/adryan.webp' },
  { name: 'João', image: './assets/images/joao.webp' },
  { name: 'Lennon', image: './assets/images/lennon.webp' },
  { name: 'Lirio', image: './assets/images/lirio.webp' },
  { name: 'Narita', image: './assets/images/narita.webp' },
]);

const gallery = Object.freeze([
  { name: 'Ambiente', image: './assets/images/interior.webp', alt: 'Área de atendimento da Maresias Barbearia' },
  { name: 'Detalhes', image: './assets/images/interior3.webp', alt: 'Cadeira de barbeiro e identidade visual da Maresias' },
  { name: 'Fachada', image: './assets/images/exterior.webp', alt: 'Fachada azul da Maresias Barbearia' },
]);

window.Maresias = Object.freeze({ business, services, team, gallery });
})();
