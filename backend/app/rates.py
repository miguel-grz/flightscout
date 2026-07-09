"""Tipos de cambio para mostrar precios en otras divisas.

Usa la API abierta de exchangerate-api (sin clave, datos diarios). Las
conversiones son aproximadas y solo para visualización: el precio real de la
oferta es siempre el de la divisa original de Duffel.
"""
from typing import Dict

import httpx

RATES_URL = "https://open.er-api.com/v6/latest/USD"


class RatesError(Exception):
    pass


async def fetch_rates() -> Dict[str, float]:
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.get(RATES_URL)
        response.raise_for_status()
        data = response.json()
        if data.get("result") != "success" or not data.get("rates"):
            raise RatesError()
        return data["rates"]
    except (httpx.HTTPError, ValueError, KeyError):
        raise RatesError()
