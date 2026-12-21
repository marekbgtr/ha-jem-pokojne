"""Validate imported health data without logging its contents."""
from datetime import date
import json
import math
from .const import MAX_BYTES

FOOD_IDS = frozenset("potato rice quinoa pasta oats bread cakes egg milk yogurt mozzarella chicken turkey salmon tuna tofu oil peanut seeds banana kiwi carrot cucumber spinach zucchini lettuce".split())

def number(value, low, high):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value) and low <= value <= high

def date_value(value):
    if not isinstance(value, str) or len(value) != 10:
        return False
    try:
        return date.fromisoformat(value).isoformat() == value
    except ValueError:
        return False

def text(value, limit=10000):
    return isinstance(value, str) and len(value) <= limit

def validate(data):
    """Raise ValueError for malformed snapshots; do not prescribe nutrition."""
    if not isinstance(data, dict) or data.get("schema") != 1:
        raise ValueError("Nepodporovaný formát dát.")
    if len(json.dumps(data, allow_nan=False).encode()) > MAX_BYTES:
        raise ValueError("Dáta prekračujú 2 MB. Exportuj archív denníka.")
    p = data.get("profile")
    if not isinstance(p, dict) or not text(p.get("name"), 80) or p.get("phase") not in ("elimination", "reintroduction", "normal", "personal") or not date_value(p.get("start")):
        raise ValueError("Neplatný profil.")
    if p.get("target") is not None and not number(p["target"], 1000, 5000):
        raise ValueError("Neplatný energetický cieľ.")
    if p.get("mealCount") not in (3, 4) or not isinstance(p.get("excluded"), list) or any(not isinstance(i, str) or i not in FOOD_IDS for i in p["excluded"]):
        raise ValueError("Neplatné nastavenie jedál.")
    for key in ("plans", "diary", "checked"):
        if not isinstance(data.get(key), dict):
            raise ValueError("Chýbajú dáta: " + key)
    for day, plan in data["plans"].items():
        if not date_value(day) or not isinstance(plan, dict) or not isinstance(plan.get("meals"), list) or len(plan["meals"]) > 8:
            raise ValueError("Neplatný plán.")
        for meal in plan["meals"]:
            if not isinstance(meal, dict) or not text(meal.get("name"), 200) or not text(meal.get("steps")) or not isinstance(meal.get("items"), dict):
                raise ValueError("Neplatné jedlo.")
            if any(key not in FOOD_IDS or not number(q, 0.01, 5000) for key, q in meal["items"].items()):
                raise ValueError("Neplatná surovina.")
    for day, entry in data["diary"].items():
        if not date_value(day) or not isinstance(entry, dict):
            raise ValueError("Neplatný denník.")
        for key, bounds in {"weight": (25, 350), "kcal": (0, 10000), "bloating": (0, 10), "pain": (0, 10), "stress": (0, 10), "stool": (1, 7)}.items():
            if entry.get(key) is not None and not number(entry[key], *bounds):
                raise ValueError("Neplatná hodnota v denníku.")
        for key in ("actual", "note"):
            if key in entry and not text(entry[key]):
                raise ValueError("Príliš dlhý záznam.")
    challenges = data.get("challenges")
    if not isinstance(challenges, list):
        raise ValueError("Neplatné skúšky.")
    active = 0
    for c in challenges:
        if not isinstance(c, dict) or not date_value(c.get("start")) or not text(c.get("id"), 100) or not text(c.get("food"), 100) or not text(c.get("group"), 100) or not text(c.get("source"), 200):
            raise ValueError("Neplatná skúška.")
        if c.get("unit") not in ("g", "ml", "ks") or c.get("status") not in ("active", "stopped", "complete") or not isinstance(c.get("doses"), list) or len(c["doses"]) != 3 or any(not number(q, 0.1, 2000) for q in c["doses"]):
            raise ValueError("Neplatné dávky.")
        active += c["status"] == "active"
    if active > 1:
        raise ValueError("Povolená je iba jedna aktívna skúška.")
    if not isinstance(p.get("kitchen", False), bool):
        raise ValueError("Neplatné zdieľanie.")
    records = data.get("observations", [])
    if not isinstance(records, list):
        raise ValueError("Neplatný zoznam.")
    for row in records:
        if not isinstance(row, dict) or not date_value(row.get("day")) or not all(
            text(row.get(k), 300) for k in ("food", "amount", "prep", "time", "delay", "status")
        ) or not number(row.get("score"), 0, 10):
            raise ValueError("Neplatné pozorovanie.")
    events = data.get("events", [])
    if not isinstance(events, list):
        raise ValueError("Neplatná časová os.")
    ids = set()
    for event in events:
        if not isinstance(event, dict) or not date_value(event.get("date")) or not text(event.get("title"), 1000) or not text(event.get("id"), 180) or not event["id"] or event["id"] in ids or event.get("type") not in ("jedlo", "tekutina", "aktivita", "symptom", "liek", "vylucovanie"):
            raise ValueError("Neplatná udalosť.")
        ids.add(event["id"])
        for key in ("time", "linkedTo", "dose", "note", "category", "subtype"):
            if event.get(key) is not None and not text(event[key]):
                raise ValueError("Neplatné údaje udalosti.")
        for key, maximum in (("amount", 100000), ("severity", 3), ("bristol", 7)):
            if event.get(key) is not None and (type(event[key]) is not int or not 0 <= event[key] <= maximum):
                raise ValueError("Neplatná hodnota udalosti.")
    categories = data.get("eventCategories", {})
    if not isinstance(categories, dict) or any(not isinstance(items, list) or not all(text(item, 500) for item in items) for items in categories.values()):
        raise ValueError("Neplatné kategórie.")
    foods = data.get("myFoods", [])
    if not isinstance(foods, list):
        raise ValueError("Chýba zoznam potravín.")
    for food in foods:
        validate_food(food)
    for entry in data["diary"].values():
        if "rows" not in entry:
            continue
        rows = entry["rows"]
        extra = entry.get("extra")
        if not isinstance(rows, list) or not number(extra, 0, 10000):
            raise ValueError("Neplatný denný príjem.")
        kcal = 0.0
        for row in rows:
            if not isinstance(row, dict) or not number(row.get("qty"), .1, 10000):
                raise ValueError("Neplatné množstvo.")
            if type(row.get("slot")) is not int or row["slot"] not in range(7):
                raise ValueError("Neplatné jedlo.")
            t = row.get("time")
            if not text(t, 5) or len(t) != 5 or t[2] != ":" or not (t[:2]+t[3:]).isdecimal() or int(t[:2]) > 23 or int(t[3:]) > 59:
                raise ValueError("Neplatný čas.")
            validate_food(row.get("food"))
            kcal += row["food"]["v"][0] * row["qty"] / 100
        if entry.get("kcal") != math.floor(kcal + extra + .5):
            raise ValueError("Nesprávny súčet energie.")


def validate_food(food):
    if not isinstance(food, dict) or not text(food.get("name"), 100) or not food["name"].strip():
        raise ValueError("Neplatný názov potraviny.")
    v = food.get("v")
    if food.get("unit") not in ("g", "ml") or not isinstance(v, list) or len(v) != 5 or not number(v[0], 0, 1000) or any(x is not None and not number(x, 0, 100) for x in v[1:]):
        raise ValueError("Neplatné výživové hodnoty.")
