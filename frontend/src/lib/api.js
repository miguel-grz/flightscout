// Cliente del backend de FlightScout. Los errores de red o inesperados se
// lanzan con códigos sentinela ('__network__', '__generic__') que la UI
// traduce al idioma activo; los detalles del backend se muestran tal cual.

async function handleResponse(response) {
  let body = null
  try {
    body = await response.json()
  } catch {
    /* respuesta sin JSON */
  }
  if (!response.ok) {
    const detail = body?.detail
    const message =
      typeof detail === 'string'
        ? detail
        : Array.isArray(detail)
          ? detail.map((d) => d.msg).join(' · ')
          : '__generic__'
    throw new Error(message)
  }
  return body
}

export async function suggestPlaces(query, signal) {
  const response = await fetch(`/api/places?query=${encodeURIComponent(query)}`, { signal })
  const body = await handleResponse(response)
  return body.places
}

export async function searchFlights(params) {
  let response
  try {
    response = await fetch('/api/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    })
  } catch {
    throw new Error('__network__')
  }
  return handleResponse(response)
}
