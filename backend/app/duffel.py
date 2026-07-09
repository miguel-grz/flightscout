"""Cliente mínimo para la API de Duffel (Offer Requests, Offers y Place Suggestions)."""
from typing import Any, Dict, List

import httpx

from . import config


class DuffelError(Exception):
    """Error al comunicarse con Duffel, con el código HTTP a propagar."""

    def __init__(self, status_code: int, message: str):
        super().__init__(message)
        self.status_code = status_code
        self.message = message


def _headers() -> Dict[str, str]:
    return {
        "Authorization": f"Bearer {config.DUFFEL_ACCESS_TOKEN}",
        "Duffel-Version": "v2",
        "Accept": "application/json",
        "Content-Type": "application/json",
    }


def _extract_error(response: httpx.Response) -> str:
    try:
        errors = response.json().get("errors", [])
        if errors:
            return errors[0].get("message") or errors[0].get("title") or "Error de Duffel"
    except Exception:
        pass
    return f"Duffel respondió con estado {response.status_code}"


async def _request(method: str, path: str, **kwargs) -> Dict[str, Any]:
    url = f"{config.DUFFEL_API_BASE}{path}"
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=10.0)) as client:
            response = await client.request(method, url, headers=_headers(), **kwargs)
    except httpx.TimeoutException:
        raise DuffelError(504, "Duffel tardó demasiado en responder. Inténtalo de nuevo.")
    except httpx.HTTPError:
        raise DuffelError(502, "No se pudo conectar con Duffel. Revisa tu conexión.")

    if response.status_code == 401:
        raise DuffelError(502, "Token de Duffel inválido o caducado. Revisa DUFFEL_ACCESS_TOKEN.")
    if response.status_code == 429:
        raise DuffelError(429, "Se alcanzó el límite de peticiones de Duffel. Espera unos segundos.")
    if response.status_code >= 400:
        raise DuffelError(502, _extract_error(response))

    return response.json()


async def suggest_places(query: str) -> List[Dict[str, Any]]:
    body = await _request("GET", "/places/suggestions", params={"query": query})
    return body.get("data", [])


async def create_offer_request(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Crea un Offer Request con return_offers=true y devuelve la respuesta con offers incluidas."""
    body = await _request(
        "POST",
        "/air/offer_requests",
        params={"return_offers": "true"},
        json={"data": payload},
    )
    return body.get("data", {})
