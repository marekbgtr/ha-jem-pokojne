"""Non-sensitive planning summaries; raw diary stays out of entity states."""
from homeassistant.components.sensor import SensorEntity
from homeassistant.core import callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.event import async_track_time_change
from homeassistant.util import dt as dt_util
from .const import DOMAIN, SIGNAL

KCAL = dict(potato=.77, rice=205, quinoa=222, pasta=190, oats=154, bread=100, cakes=35, egg=78, milk=.64, yogurt=.7, mozzarella=2.5, chicken=1.2, turkey=1.14, salmon=2.08, tuna=1.16, tofu=1.4, oil=8.1, peanut=94, seeds=56, banana=.89, kiwi=.61, carrot=.41, cucumber=.15, spinach=.23, zucchini=.17, lettuce=.15)

async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([PlannerSensor(entry, key, name, icon) for key, name, icon in (
        ("phase", "Fáza diéty", "mdi:leaf"),
        ("planned_energy", "Plánovaná energia dnes", "mdi:food-apple"),
        ("meals_today", "Počet plánovaných jedál dnes", "mdi:silverware-fork-knife"),
        ("revision", "Revízia dát", "mdi:sync"),
    )])

class PlannerSensor(SensorEntity):
    _attr_should_poll = False
    _attr_has_entity_name = True

    def __init__(self, entry, key, name, icon):
        self.key = key
        self._attr_unique_id = f"{entry.entry_id}_{key}"
        self._attr_name = name
        self._attr_icon = icon
        self._attr_device_info = {"identifiers": {(DOMAIN, entry.entry_id)}, "name": "Jem pokojne", "manufacturer": "Osobný projekt", "model": "FODMAP plánovač", "sw_version": "1.2.0"}
        if key == "planned_energy":
            self._attr_native_unit_of_measurement = "kcal"

    async def async_added_to_hass(self):
        self.async_on_remove(async_dispatcher_connect(self.hass, SIGNAL, self._refresh))
        self.async_on_remove(async_track_time_change(self.hass, self._refresh, hour=0, minute=0, second=1))

    @callback
    def _refresh(self, *args):
        self.async_write_ha_state()

    @property
    def native_value(self):
        snapshot = self.hass.data[DOMAIN]["snapshot"]
        if self.key == "revision":
            return snapshot["revision"]
        data = snapshot.get("data")
        if data is None:
            return None
        if self.key == "phase":
            return data["profile"]["phase"]
        meals = data["plans"].get(dt_util.now().date().isoformat(), {}).get("meals", [])
        if self.key == "meals_today":
            return len(meals)
        if self.key == "planned_energy":
            return round(sum(KCAL[k] * q for m in meals for k, q in m["items"].items())) if meals else None
