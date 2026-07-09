from datetime import date
from typing import Optional

from pydantic import BaseModel, Field, field_validator

CABIN_CLASSES = {"economy", "premium_economy", "business", "first"}


class Passengers(BaseModel):
    adults: int = Field(default=1, ge=1, le=9)
    children: int = Field(default=0, ge=0, le=8)


class SearchRequest(BaseModel):
    origin: str = Field(min_length=3, max_length=3, description="Código IATA de origen")
    destination: str = Field(min_length=3, max_length=3, description="Código IATA de destino")
    departure_date: date
    return_date: Optional[date] = None
    passengers: Passengers = Passengers()
    cabin_class: str = "economy"

    @field_validator("origin", "destination")
    @classmethod
    def uppercase_iata(cls, value: str) -> str:
        return value.upper()

    @field_validator("cabin_class")
    @classmethod
    def valid_cabin(cls, value: str) -> str:
        if value not in CABIN_CLASSES:
            raise ValueError(f"cabin_class debe ser una de {sorted(CABIN_CLASSES)}")
        return value

    def to_duffel_payload(self) -> dict:
        slices = [
            {
                "origin": self.origin,
                "destination": self.destination,
                "departure_date": self.departure_date.isoformat(),
            }
        ]
        if self.return_date:
            slices.append(
                {
                    "origin": self.destination,
                    "destination": self.origin,
                    "departure_date": self.return_date.isoformat(),
                }
            )
        passengers = [{"type": "adult"} for _ in range(self.passengers.adults)]
        # Duffel identifica a los menores por edad, no por tipo
        passengers += [{"age": 8} for _ in range(self.passengers.children)]
        return {
            "slices": slices,
            "passengers": passengers,
            "cabin_class": self.cabin_class,
        }
