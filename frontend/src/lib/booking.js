// Enlaces de reserva. Las aerolíneas no ofrecen un estándar de deep-linking a
// un vuelo concreto, así que se enlaza a su web oficial (mapa por código IATA,
// con búsqueda en Google como respaldo) y a Google Flights con la ruta y
// fechas precargadas, donde sí se puede llegar hasta el vuelo exacto.

const AIRLINE_SITES = {
  AA: 'https://www.aa.com',
  AC: 'https://www.aircanada.com',
  AD: 'https://www.voeazul.com.br',
  AF: 'https://www.airfrance.com',
  AM: 'https://www.aeromexico.com',
  AR: 'https://www.aerolineas.com.ar',
  AS: 'https://www.alaskaair.com',
  AV: 'https://www.avianca.com',
  AY: 'https://www.finnair.com',
  AZ: 'https://www.ita-airways.com',
  B6: 'https://www.jetblue.com',
  BA: 'https://www.britishairways.com',
  CM: 'https://www.copaair.com',
  DL: 'https://www.delta.com',
  EK: 'https://www.emirates.com',
  EY: 'https://www.etihad.com',
  F9: 'https://www.flyfrontier.com',
  FR: 'https://www.ryanair.com',
  G3: 'https://www.voegol.com.br',
  H2: 'https://www.skyairline.com',
  IB: 'https://www.iberia.com',
  KL: 'https://www.klm.com',
  LA: 'https://www.latamairlines.com',
  LH: 'https://www.lufthansa.com',
  LX: 'https://www.swiss.com',
  NK: 'https://www.spirit.com',
  OS: 'https://www.austrian.com',
  QR: 'https://www.qatarairways.com',
  SK: 'https://www.flysas.com',
  SN: 'https://www.brusselsairlines.com',
  TK: 'https://www.turkishairlines.com',
  TP: 'https://www.flytap.com',
  U2: 'https://www.easyjet.com',
  UA: 'https://www.united.com',
  UX: 'https://www.aireuropa.com',
  VB: 'https://www.vivaaerobus.com',
  VS: 'https://www.virginatlantic.com',
  VY: 'https://www.vueling.com',
  WN: 'https://www.southwest.com',
  Y4: 'https://www.volaris.com',
  ZZ: 'https://duffel.com', // Duffel Airways (aerolínea de pruebas)
}

export function airlineSiteUrl(airline) {
  if (airline?.iata_code && AIRLINE_SITES[airline.iata_code]) {
    return AIRLINE_SITES[airline.iata_code]
  }
  if (airline?.name) {
    return `https://www.google.com/search?q=${encodeURIComponent(`${airline.name} booking`)}`
  }
  return null
}

export function googleFlightsUrl(offer) {
  const outbound = offer.slices[0]
  if (!outbound) return null
  const from = outbound.origin.iata_code
  const to = outbound.destination.iata_code
  const date = outbound.departing_at?.slice(0, 10)
  let query = `flights from ${from} to ${to} on ${date}`
  const inbound = offer.slices[1]
  if (inbound) {
    query += ` through ${inbound.departing_at?.slice(0, 10)}`
  } else {
    query += ' one way'
  }
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(query)}`
}
