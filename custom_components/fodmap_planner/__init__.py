"""Local, authenticated storage and PWA hosting for Jem pokojne."""
import asyncio
from copy import deepcopy
from pathlib import Path
try:
    import probatio as vol
except ImportError:
    import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from homeassistant.helpers.storage import Store
from homeassistant.helpers.dispatcher import async_dispatcher_send
from .const import DOMAIN, SIGNAL, STORAGE_VERSION, STORAGE_KEY
from .validation import validate

PLATFORMS = [Platform.SENSOR]

async def async_setup(hass, config):
    websocket_api.async_register_command(hass, ws_get)
    websocket_api.async_register_command(hass, ws_kitchen)
    websocket_api.async_register_command(hass, ws_set)
    return True

async def async_setup_entry(hass, entry):
    store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
    saved = await store.async_load() or {"revision": 0, "data": None}
    if saved.get("data") is not None:
        validate(saved["data"])
    hass.data[DOMAIN] = {"store": store, "snapshot": saved, "lock": asyncio.Lock()}
    if not hass.data.get(DOMAIN + "_static"):
        await hass.http.async_register_static_paths([
            StaticPathConfig("/fodmap_planner", str(Path(__file__).parent / "frontend"), False)
        ])
        hass.data[DOMAIN + "_static"] = True
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True

async def async_unload_entry(hass, entry):
    if await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        hass.data.pop(DOMAIN, None)
        return True
    return False

@websocket_api.websocket_command({vol.Required("type"): "fodmap_planner/get"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_get(hass, connection, msg):
    runtime = hass.data.get(DOMAIN)
    if runtime is None:
        connection.send_error(msg["id"], "not_loaded", "Najprv pridaj integráciu Jem pokojne.")
        return
    connection.send_result(msg["id"], deepcopy(runtime["snapshot"]))

@websocket_api.websocket_command({
    vol.Required("type"): "fodmap_planner/set",
    vol.Required("revision"): vol.All(int, vol.Range(min=0)),
    vol.Required("data"): dict,
})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_set(hass, connection, msg):
    runtime = hass.data.get(DOMAIN)
    if runtime is None:
        connection.send_error(msg["id"], "not_loaded", "Integrácia nie je načítaná.")
        return
    try:
        validate(msg["data"])
    except (ValueError, TypeError, OverflowError) as err:
        connection.send_error(msg["id"], "invalid_data", str(err))
        return
    async with runtime["lock"]:
        if msg["revision"] != runtime["snapshot"]["revision"]:
            connection.send_error(msg["id"], "conflict", "Konflikt: v HA je novšia verzia. Exportuj lokálnu zálohu, načítaj dáta z HA a zlúč zmeny ručne.")
            return
        snapshot = {"revision": msg["revision"] + 1, "data": deepcopy(msg["data"])}
        try:
            await runtime["store"].async_save(snapshot)
        except Exception:
            connection.send_error(msg["id"], "save_failed", "Uloženie v HA zlyhalo. Lokálnu zálohu zachovaj.")
            return
        runtime["snapshot"] = snapshot
    async_dispatcher_send(hass, SIGNAL)
    connection.send_result(msg["id"], {"revision": snapshot["revision"]})


@websocket_api.websocket_command({
    vol.Required("type"): "fodmap_planner/kitchen",
    vol.Required("day"): str,
})
@websocket_api.async_response
async def ws_kitchen(hass, connection, msg):
    """Only share explicitly enabled meal data with authenticated HA users."""
    runtime = hass.data.get(DOMAIN)
    data = runtime and runtime["snapshot"]["data"]
    if not runtime:
        connection.send_error(msg["id"], "not_loaded", "Integrácia nie je načítaná.")
        return
    if not data:
        connection.send_error(msg["id"], "no_data", "HA zatiaľ nemá údaje.")
        return
    if data["profile"].get("kitchen") is not True:
        connection.send_error(msg["id"], "disabled", "Zdieľanie je vypnuté.")
        return
    meals = data["plans"].get(msg["day"], {}).get("meals", [])
    connection.send_result(msg["id"], [
        {key: meal.get(key) for key in ("name", "items", "steps", "time")}
        for meal in meals
    ])
