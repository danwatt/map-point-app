# Map Point App

A minimal Python (Flask) web app that serves a lightweight UI using Bootstrap and Leaflet. Users can click on the map to add a point; points are stored in-memory and are visible to all users connected to the app.

Note: Points are stored in-memory only and will be lost when the server restarts.

![Screenshot](screenshot.png)

### Rationale
When I came up with this, we had just had a 2 second power outage. My phone was blowing up with notifications
from appls like Ring and the local Facebook group with people asking if their neighbors
had lost power. I wanted to see how quickly an app for doing something like that on a map could
be built with AI.

## Features
- Leaflet map with OpenStreetMap tiles
- Click to select coordinates and submit a labeled point
- Polling to display all points from the server in near real-time
- Simple Flask API (in-memory storage)

## Tech stack
- Python + Flask (API and templating)
- Bootstrap 5 (UI styling)
- Leaflet (interactive map)
- OpenStreetMap tiles

## Requirements
- Python 3.13+

## Quickstart
You can run the app directly with Python or (optionally) install it to get a console script.

### Option A: Run directly (no install)
1. Create a virtual environment (recommended).
   - PowerShell (Windows):
     - `python -m venv .venv`
     - `.\.venv\Scripts\Activate.ps1`
   - macOS/Linux:
     - `python3 -m venv .venv`
     - `source .venv/bin/activate`
2. Install dependency:
   - `pip install Flask>=3.0.0`
3. Run the app:
   - `python app.py`
4. Open your browser at:
   - http://127.0.0.1:8000/

### Option B: Install as a package (provides `map-point-app` entry point)
1. Create and activate a virtual environment (see above).
2. Install this project (editable/development mode is fine):
   - `pip install -e .`
3. Run via console script:
   - `map-point-app`
4. Open your browser at:
   - http://127.0.0.1:8000/

## Usage
- Click anywhere on the map to populate the latitude/longitude fields.
- Optionally enter a label.
- Click “Add point”. Your point will appear on the map. Other clients will see it within a few seconds (the UI polls the API every ~3 seconds).

## API
Base URL: `http://127.0.0.1:8000`

- GET `/api/points`
  - Response: `{ "points": [ { "id": number, "lat": number, "lng": number, "label": string, "ts": number }, ... ] }`
  - Example:
    ```json
    {
      "points": [
        {"id": 1, "lat": 51.5074, "lng": -0.1278, "label": "London", "ts": 1723840000.0}
      ]
    }
    ```

- POST `/api/points`
  - Body: JSON
    - `lat` (number, required)
    - `lng` (number, required)
    - `label` (string, optional)
  - Response: created point object with `201 Created` on success; `400` if validation fails.
  - Example:
    ```bash
    curl -X POST http://127.0.0.1:8000/api/points \
      -H "Content-Type: application/json" \
      -d '{"lat": 40.7128, "lng": -74.0060, "label": "NYC"}'
    ```

## Project structure
```
app.py
pyproject.toml
static/
  css/
    style.css
  js/
    app.js
templates/
  index.html
```

## Development notes
- This is a minimal demo; there is no persistent storage. Restarting the server clears all points.
- The Flask development server runs on port 8000 by default with debug mode enabled.
- To change host/port, edit `main()` in `app.py`.

## Acknowledgements
- Map data © OpenStreetMap contributors
- Leaflet (BSD-2-Clause)
- Bootstrap (MIT)
