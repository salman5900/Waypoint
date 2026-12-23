# Waypoint Django Backend Instructions (Frontend Contract Updates)

This document lists the exact data-model, serializer, geocoding, and image-pipeline updates needed on the **Django backend** so the Waypoint React frontend can render:

1. Real, connected route lines and per-day travel distances on the interactive map (Leaflet + Google Maps handoff).
2. Unique, relevant photos for every activity stop and restaurant (no duplicate or mismatched stock photos like cardboard boxes for "Check-in & Refresh").
3. A multi-photo Origin → Destination hero gallery (1–2 Origin photos + 1–2 Destination photos, e.g., Kerala → Taiwan).
4. Valid IATA airport codes on flight boarding passes (e.g., `COK` instead of `KER`, `TPE` instead of `TAI`).

> **Frontend Status:** The React frontend already handles all new fields below gracefully with client-side fallbacks when omitted, and automatically upgrades to live backend data as soon as Django returns them.

---

## 1. Activity & Restaurant Geocoding + Leg Distances

Add coordinates and optional pre-computed leg metrics to **every activity** inside `days[i].activities[]` and **every restaurant** inside `days[i].restaurantPicks[]`:

```json
{
  "title": "National Palace Museum",
  "time": "09:00 AM",
  "category": "sightseeing",
  "description": "Explore world-renowned imperial Chinese art and jade collections.",
  "estimatedCost": 15,
  "mapOrBookingUrl": "https://maps.google.com/?q=National+Palace+Museum+Taipei",
  "imageUrl": "https://...",
  "lat": 25.1024,
  "lng": 121.5485,
  "address": "No. 221, Sec 2, Zhi Shan Rd, Shilin District, Taipei",
  "distanceFromPrevKm": 7.4,
  "durationFromPrevMin": 24,
  "travelModeFromPrev": "transit"
}
```

And on each **day object** inside `days[]`:

```json
{
  "day": 1,
  "theme": "Arrival, Taipei 101 & Shilin Night Market",
  "totalDistanceKm": 18.6,
  "estimatedTravelMinutes": 52,
  "activities": [ ... ],
  "restaurantPicks": [
    {
      "name": "Din Tai Fung (Taipei 101)",
      "cuisine": "Taiwanese Dumplings",
      "priceRange": "$$",
      "signatureDish": "Xiaolongbao Soup Dumplings",
      "rating": 4.8,
      "imageUrl": "https://...",
      "mapUrl": "https://maps.google.com/?q=Din+Tai+Fung+Taipei+101",
      "lat": 25.0339,
      "lng": 121.5645
    }
  ]
}
```

### Django Implementation Notes
- **Geocoding:** Use Google Geocoding API / Mapbox / Nominatim (with caching in DB or Redis) to resolve `lat` and `lng` for each activity and restaurant **biased to the trip's destination city/country** (never return generic country centroids).
- **Leg Distance:** Compute distances between consecutive stops on the same day (`activities[i-1]` → `activities[i]`). Use Google Distance Matrix / OSRM if available, or fall back to Haversine formula with a mode multiplier (e.g., `driving ≈ 1.3×`, `transit ≈ 1.4×`, `walking ≈ 1.25×`).
- **Day Totals:** Sum leg distances into `totalDistanceKm` and leg durations into `estimatedTravelMinutes` so each day shows its own real travel distance on the frontend map.
- **Keep coordinates realistic:** Every activity in a city day should be within the destination metro area (e.g., Taipei ≈ `25.03, 121.56`), not mixed across countries.

---

## 2. Origin + Destination Hero Gallery (`heroGallery`)

Currently, the frontend receives only a single `heroImage` (which is often just the origin city, e.g., Kerala for a Kerala → Taiwan trip).

Return a **`heroGallery`** array with **1–2 Origin photos** followed by **1–2 Destination photos**:

```json
{
  "origin": "Kerala, India",
  "destination": "Taiwan",
  "heroImage": "https://.../taiwan-1.jpg",
  "heroGallery": [
    {
      "url": "https://.../kerala-backwaters.jpg",
      "label": "Kerala, India",
      "title": "Alleppey Backwaters & Palms",
      "type": "origin"
    },
    {
      "url": "https://.../kerala-munnar.jpg",
      "label": "Kerala, India",
      "title": "Munnar Tea Estates",
      "type": "origin"
    },
    {
      "url": "https://.../taiwan-taipei101.jpg",
      "label": "Taipei, Taiwan",
      "title": "Taipei 101 Skyline",
      "type": "destination"
    },
    {
      "url": "https://.../taiwan-jiufen.jpg",
      "label": "Jiufen, Taiwan",
      "title": "Jiufen Lantern Streets",
      "type": "destination"
    }
  ]
}
```

### Rules
- **`type`** must be either `"origin"` or `"destination"`.
- Fetch origin photos using the **origin** field only (not the full trip title).
- Fetch destination photos using the **destination** field only.
- Use landscape/high-resolution photos (`>= 1200px` wide) with no watermarks.
- Keep `heroImage` set to the primary destination photo for backward compatibility.

---

## 3. Unique, Relevant Activity & Restaurant Photos (`imageUrl`)

Problem observed on frontend:
- Generic queries returned irrelevant stock photos (e.g., **cardboard moving boxes** for `"Check-in & Refresh"`).
- Multiple schedule cards reused the same photo URL.

### Rules for the Backend Image Fetcher
1. **Deduplicate per trip:** Maintain a `used_image_urls = set()` for each trip generation so no two activities or restaurants in the same trip receive the same `imageUrl`.
2. **Enrich search queries properly:**
   - For arrival / check-in / hotel stops (`"check-in"`, `"refresh"`, `"hotel"`, `"resort"`): query `"<destination> luxury boutique hotel lobby interior"` — never search bare `"check-in"` or `"refresh"`.
   - For transfers (`"transfer"`, `"airport"`, `"taxi"`): query `"<destination> scenic airport city drive"` or `"<destination> modern train station"`.
   - For dining: query `"<restaurant_name> <cuisine> <destination> food"`.
   - For landmarks: query `"<activity_title> <destination> landmark"`.
3. **Validate content relevance:** Prefer Unsplash / Pexels landscape photos with `travel`, `architecture`, `city`, `nature`, `hotel`, or `food` subjects; skip photos tagged `cardboard`, `boxes`, `warehouse`, `shipping`, `office`, `document`, or `placeholder`.
4. **Return both `imageUrl` and `imageAlt`** (optional) on each activity and restaurant.

---

## 4. Accurate IATA Airport Codes on `flightOptions[]`

Observed bug: `"Kerala → Taiwan"` produced fake 3-letter codes `KER → TAI` instead of real IATA airport codes.

### Fix
Ensure the LLM prompt and/or backend lookup resolves real IATA codes:
- Kerala (Kochi) → **`COK`** (or `TRV` / `CCJ`)
- Taiwan (Taipei) → **`TPE`** (or `KHH`)
- Format `route` consistently as `"COK → DXB → TPE"` or `"COK → TPE"`.
- Also include explicit optional fields:
  ```json
  {
    "airline": "Emirates",
    "route": "COK → DXB → TPE",
    "originCode": "COK",
    "destinationCode": "TPE",
    "originCity": "Kochi",
    "destinationCity": "Taipei",
    "duration": "13h 20m",
    "stops": "1 Stop via DXB",
    "estimatedPrice": 500
  }
  ```

---

## 5. Summary Checklist for Django Agent

- [ ] Add `lat`, `lng`, `address`, `distanceFromPrevKm`, `durationFromPrevMin` to `days[].activities[]`
- [ ] Add `lat`, `lng` to `days[].restaurantPicks[]`
- [ ] Add `totalDistanceKm` and `estimatedTravelMinutes` to each `days[]` object
- [ ] Add `heroGallery[]` with 1–2 `origin` photos + 1–2 `destination` photos
- [ ] Deduplicate `imageUrl` across all stops/restaurants within a trip (`used_image_urls` set)
- [ ] Fix image search query templates for check-in / hotel / transfer / dining stops
- [ ] Resolve real IATA airport codes (`COK`, `TPE`, etc.) in `flightOptions[]`
