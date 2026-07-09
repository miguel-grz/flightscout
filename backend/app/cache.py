"""Cache TTL simple en memoria para respuestas de búsqueda."""
import hashlib
import json
import threading
import time
from typing import Any, Optional


class TTLCache:
    def __init__(self, ttl_seconds: int = 300, max_items: int = 128):
        self._ttl = ttl_seconds
        self._max_items = max_items
        self._store = {}
        self._lock = threading.Lock()

    @staticmethod
    def make_key(payload: Any) -> str:
        raw = json.dumps(payload, sort_keys=True, default=str)
        return hashlib.sha256(raw.encode()).hexdigest()

    def get(self, key: str) -> Optional[Any]:
        with self._lock:
            entry = self._store.get(key)
            if entry is None:
                return None
            expires_at, value = entry
            if time.monotonic() > expires_at:
                del self._store[key]
                return None
            return value

    def set(self, key: str, value: Any) -> None:
        with self._lock:
            if len(self._store) >= self._max_items:
                # Expulsa la entrada más antigua para acotar la memoria
                oldest = min(self._store, key=lambda k: self._store[k][0])
                del self._store[oldest]
            self._store[key] = (time.monotonic() + self._ttl, value)
