# FlightScout ✈️

FlightScout es un buscador de vuelos con una interfaz rápida, limpia y visual, inspirada en Google Flights y Skyscanner. Permite buscar vuelos de ida o de ida y vuelta entre cualquier par de ciudades o aeropuertos del mundo, comparar las ofertas por precio, duración o número de escalas, y explorar los resultados con filtros en tiempo real.

## Qué hace

- **Búsqueda estilo Google Flights**: origen y destino con autocompletado de ciudades y aeropuertos, calendario visual para elegir fechas, selector de pasajeros y clase de cabina.
- **Resultados comparables**: cada oferta muestra aerolínea (con logo), horarios de salida y llegada, duración, escalas y precio total. Las tarjetas se expanden para ver el detalle de cada segmento (número de vuelo, aeropuertos, condiciones de cambio y reembolso).
- **Ordenación y filtros**: pestañas de orden (mejor, más barato, más rápido, menos escalas) y filtros laterales por precio máximo, aerolínea, escalas y franja horaria de salida. Los vuelos destacados llevan insignias de «Mejor opción», «Más barato» y «Más rápido».
- **Reserva externa**: cada oferta enlaza a la web oficial de la aerolínea y a Google Flights con la ruta y fechas precargadas (no existe un estándar de deep-linking al vuelo exacto, así que se lleva al usuario lo más cerca posible del proceso de compra).
- **Idioma y divisa**: interfaz en español o inglés, y precios convertibles a otras monedas (COP, MXN, EUR…) usando tipos de cambio diarios; la conversión es aproximada y solo visual, el precio real es siempre el de la divisa original de la oferta.
- **Cuidado visual**: skeletons animados durante la carga, animaciones de entrada en los resultados, diseño responsive y modo oscuro con persistencia.

## Cómo funciona (a alto nivel)

```
Navegador (React)  →  Backend (FastAPI)  →  Duffel API
       ↑                    │
       └── ofertas ◄── normalización + cache
```

1. El frontend envía la búsqueda al backend (`POST /api/search`) y las consultas de autocompletado (`GET /api/places`).
2. El backend crea un **Offer Request** en Duffel con `return_offers=true`, que devuelve las **Offers** disponibles para esa ruta, fechas, pasajeros y cabina.
3. La respuesta de Duffel se **normaliza** a un formato compacto y agnóstico: el frontend nunca ve la estructura interna de Duffel, solo un JSON estable con precios, horarios, duraciones y escalas ya calculados. Esto hace trivial migrar a datos reales (o incluso a otro proveedor) sin tocar la interfaz.
4. Un **cache TTL en memoria** (5 minutos) evita repetir llamadas a Duffel para búsquedas idénticas; el autocompletado de lugares se cachea durante 1 hora.
5. El frontend ordena, filtra y pagina las ofertas **en el cliente**, por lo que jugar con los filtros es instantáneo y no genera más llamadas a la API.

Los rangos de precio, aerolíneas y horarios se derivan siempre de los resultados recibidos —nada está hardcodeado—, de modo que la aplicación funciona igual con los datos simulados del modo test de Duffel («Duffel Airways» y aerolíneas ficticias) que con inventario real en producción.

## Stack y por qué

| Capa | Tecnología | Motivo |
|------|-----------|--------|
| Backend | **Python + FastAPI** | Async nativo (las llamadas a Duffel tardan segundos y no deben bloquear), validación automática con Pydantic y muy poco boilerplate. |
| Datos | **Duffel API** (test) | API moderna de contenido aéreo con flujo claro de Offer Requests → Offers y endpoint de sugerencias de lugares para el autocompletado. |
| HTTP | **httpx** | Cliente async con timeouts finos, encaja con FastAPI. |
| Cache | **En memoria (TTL)** | Suficiente para un solo proceso local; sin dependencias externas. Si algún día hay varios workers, se sustituye por Redis sin tocar los endpoints. |
| Frontend | **React + Vite** | Componentes con estado (autocompletado, calendario, filtros) y arranque/HMR instantáneos. |
| Estilos | **Tailwind CSS v4** | Iteración visual rápida, dark mode por clase y un bundle final mínimo. |
| Iconos | **lucide-react** | Set consistente y ligero. |

## Estructura

```
backend/
  app/
    main.py        # Endpoints: /api/search, /api/places, /api/rates, /api/health
    duffel.py      # Cliente de la API de Duffel + manejo de errores
    normalize.py   # Duffel → formato propio (duraciones, escalas, logos…)
    schemas.py     # Validación de la búsqueda (fechas, cabina, pasajeros)
    cache.py       # Cache TTL en memoria
  .env             # DUFFEL_ACCESS_TOKEN (nunca en el repo)
frontend/
  src/
    components/    # SearchForm, DatePicker, AirportInput, Results, filtros…
    lib/           # Cliente API, formato de fechas/horas/moneda
```

## Notas sobre el modo test de Duffel

El token `duffel_test_…` devuelve inventario simulado: precios, horarios y disponibilidad no son reales, y aparece la aerolínea ficticia *Duffel Airways*. La aplicación no asume nada de esos datos, así que pasar a producción consiste en cambiar el token del `.env` por uno live (y, llegado el caso, implementar la creación de órdenes para reservar de verdad).
