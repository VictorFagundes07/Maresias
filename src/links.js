(() => {
const { business } = window.Maresias;

const approvedHosts = Object.freeze({
  appbarber: new Set(['sites.appbarber.com.br', 'appbarber.com.br']),
  play: new Set(['play.google.com']),
  apple: new Set(['apps.apple.com']),
  whatsapp: new Set(['wa.me']),
  instagram: new Set(['www.instagram.com']),
  facebook: new Set(['www.facebook.com']),
  map: new Set(['www.google.com']),
  route: new Set(['www.google.com']),
});

function officialUrl(raw, channel) {
  const url = new URL(raw);
  if (url.protocol !== 'https:' || !approvedHosts[channel]?.has(url.hostname)) {
    throw new Error(`Destino externo inválido para ${channel}`);
  }
  return url;
}

function buildLinks() {
  const appbarber = officialUrl(business.bookingUrl, 'appbarber');
  const play = officialUrl(business.playUrl, 'play');
  const apple = officialUrl(business.appleUrl, 'apple');
  const instagram = officialUrl(business.instagramUrl, 'instagram');
  const facebook = officialUrl(business.facebookUrl, 'facebook');

  if (!/^55\d{10,11}$/.test(business.whatsapp)) {
    throw new Error('Número de WhatsApp inválido');
  }
  const whatsapp = officialUrl(`https://wa.me/${business.whatsapp}`, 'whatsapp');
  whatsapp.searchParams.set('text', 'Olá! Vim pelo site da Maresias Barbearia e gostaria de tirar uma dúvida.');

  const map = officialUrl('https://www.google.com/maps/search/', 'map');
  map.searchParams.set('api', '1');
  map.searchParams.set('query', `${business.name}, ${business.address}`);

  const route = officialUrl('https://www.google.com/maps/dir/', 'route');
  route.searchParams.set('api', '1');
  route.searchParams.set('destination', business.address);

  return Object.freeze({ appbarber, play, apple, whatsapp, instagram, facebook, map, route });
}

function applyLinks(links) {
  for (const anchor of document.querySelectorAll('a[data-link]')) {
    const url = links[anchor.dataset.link];
    if (!url) continue;
    anchor.href = url.toString();
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
  }
}

window.MaresiasLinks = Object.freeze({ buildLinks, applyLinks });
})();
