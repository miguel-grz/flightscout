from datetime import date

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from . import config, duffel, normalize, rates
from .cache import TTLCache
from .schemas import SearchRequest

app = FastAPI(title="FlightScout API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_OFFERS = 200

search_cache = TTLCache(ttl_seconds=config.CACHE_TTL_SECONDS)
places_cache = TTLCache(ttl_seconds=3600, max_items=256)
rates_cache = TTLCache(ttl_seconds=43200, max_items=2)


@app.get("/api/health")
async def health():
    return {"status": "ok", "duffel_token_configured": bool(config.DUFFEL_ACCESS_TOKEN)}


@app.get("/api/places")
async def places(query: str = Query(default="", max_length=80)):
    query = query.strip()
    if len(query) < 2:
        return {"places": []}

    cache_key = TTLCache.make_key({"places": query.lower()})
    cached = places_cache.get(cache_key)
    if cached is not None:
        return {"places": cached, "cached": True}

    try:
        raw = await duffel.suggest_places(query)
    except duffel.DuffelError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)

    result = [normalize.normalize_place(p) for p in raw]
    places_cache.set(cache_key, result)
    return {"places": result}


@app.get("/api/rates")
async def exchange_rates():
    cached = rates_cache.get("usd")
    if cached is not None:
        return {"base": "USD", "rates": cached}
    try:
        result = await rates.fetch_rates()
    except rates.RatesError:
        raise HTTPException(status_code=502, detail="No se pudieron obtener los tipos de cambio.")
    rates_cache.set("usd", result)
    return {"base": "USD", "rates": result}


@app.post("/api/search")
async def search(request: SearchRequest):
    if request.origin == request.destination:
        raise HTTPException(status_code=422, detail="El origen y el destino no pueden ser iguales.")
    if request.departure_date < date.today():
        raise HTTPException(status_code=422, detail="La fecha de salida no puede estar en el pasado.")
    if request.return_date and request.return_date < request.departure_date:
        raise HTTPException(status_code=422, detail="La fecha de vuelta debe ser posterior a la de ida.")

    payload = request.to_duffel_payload()
    cache_key = TTLCache.make_key(payload)
    cached = search_cache.get(cache_key)
    if cached is not None:
        return {**cached, "cached": True}

    try:
        offer_request = await duffel.create_offer_request(payload)
    except duffel.DuffelError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)

    offers = normalize.normalize_offers(offer_request)
    # Ya vienen ordenadas por precio: se acota el payload a las 200 más baratas
    result = {"offers": offers[:MAX_OFFERS], "total_found": len(offers)}
    search_cache.set(cache_key, result)
    return {**result, "cached": False}
