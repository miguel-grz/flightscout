"""Transforma las respuestas de Duffel en un formato compacto y agnóstico
de la aerolínea, pensado para que el frontend no dependa de la estructura
completa de Duffel ni de datos concretos del modo test."""
import re
from datetime import datetime
from typing import Any, Dict, List, Optional

_DURATION_RE = re.compile(r"P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?")


def iso_duration_to_minutes(value: Optional[str]) -> Optional[int]:
    if not value:
        return None
    match = _DURATION_RE.match(value)
    if not match:
        return None
    days, hours, minutes = (int(g) if g else 0 for g in match.groups())
    return days * 1440 + hours * 60 + minutes


def _minutes_between(start: Optional[str], end: Optional[str]) -> Optional[int]:
    if not start or not end:
        return None
    try:
        delta = datetime.fromisoformat(end) - datetime.fromisoformat(start)
        return int(delta.total_seconds() // 60)
    except ValueError:
        return None


def _airline(carrier: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    carrier = carrier or {}
    iata = carrier.get("iata_code")
    logo_url = None
    if iata:
        logo_url = (
            "https://assets.duffel.com/img/airlines/for-light-background/"
            f"full-color-logo/{iata}.svg"
        )
    return {
        "name": carrier.get("name"),
        "iata_code": iata,
        "logo_url": logo_url,
    }


def _place(place: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    place = place or {}
    return {
        "iata_code": place.get("iata_code"),
        "name": place.get("name"),
        "city_name": place.get("city_name")
        or (place.get("city") or {}).get("name"),
    }


def _segment(segment: Dict[str, Any]) -> Dict[str, Any]:
    carrier = segment.get("marketing_carrier") or segment.get("operating_carrier")
    duration = iso_duration_to_minutes(segment.get("duration"))
    if duration is None:
        duration = _minutes_between(segment.get("departing_at"), segment.get("arriving_at"))
    return {
        "origin": _place(segment.get("origin")),
        "destination": _place(segment.get("destination")),
        "departing_at": segment.get("departing_at"),
        "arriving_at": segment.get("arriving_at"),
        "duration_minutes": duration,
        "airline": _airline(carrier),
        "flight_number": "{}{}".format(
            (carrier or {}).get("iata_code") or "",
            segment.get("marketing_carrier_flight_number") or "",
        ),
        "aircraft": (segment.get("aircraft") or {}).get("name"),
    }


def _slice(slice_data: Dict[str, Any]) -> Dict[str, Any]:
    segments = [_segment(s) for s in slice_data.get("segments", [])]
    departing_at = segments[0]["departing_at"] if segments else None
    arriving_at = segments[-1]["arriving_at"] if segments else None
    duration = iso_duration_to_minutes(slice_data.get("duration"))
    if duration is None:
        duration = _minutes_between(departing_at, arriving_at)
    return {
        "origin": _place(slice_data.get("origin")),
        "destination": _place(slice_data.get("destination")),
        "departing_at": departing_at,
        "arriving_at": arriving_at,
        "duration_minutes": duration,
        "stops": max(len(segments) - 1, 0),
        "segments": segments,
    }


def normalize_offer(offer: Dict[str, Any]) -> Dict[str, Any]:
    slices = [_slice(s) for s in offer.get("slices", [])]
    durations = [s["duration_minutes"] for s in slices if s["duration_minutes"] is not None]
    return {
        "id": offer.get("id"),
        "total_amount": float(offer["total_amount"]) if offer.get("total_amount") else None,
        "total_currency": offer.get("total_currency"),
        "airline": _airline(offer.get("owner")),
        "slices": slices,
        "total_duration_minutes": sum(durations) if durations else None,
        "max_stops": max((s["stops"] for s in slices), default=0),
        "conditions": {
            "refundable": ((offer.get("conditions") or {}).get("refund_before_departure") or {}).get("allowed"),
            "changeable": ((offer.get("conditions") or {}).get("change_before_departure") or {}).get("allowed"),
        },
    }


def normalize_offers(offer_request: Dict[str, Any]) -> List[Dict[str, Any]]:
    offers = [normalize_offer(o) for o in offer_request.get("offers", [])]
    offers.sort(key=lambda o: (o["total_amount"] is None, o["total_amount"]))
    return offers


def normalize_place(place: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": place.get("id"),
        "type": place.get("type"),
        "iata_code": place.get("iata_code"),
        "name": place.get("name"),
        "city_name": place.get("city_name") or place.get("name"),
        "country_code": place.get("iata_country_code"),
    }
