from __future__ import annotations

import random
import threading
import time
from typing import List, Dict, Any

from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

# In-memory storage for points. Each point: {"id": int, "lat": float, "lng": float, "label": str, "ts": float}
_points: List[Dict[str, Any]] = []
_points_lock = threading.Lock()
_next_id = 1


def _add_point(lat: float, lng: float, label: str | None = None) -> Dict[str, Any]:
    global _next_id
    with _points_lock:
        point = {
            "id": _next_id,
            "lat": float(lat),
            "lng": float(lng),
            "label": label or "",
            "ts": time.time(),
        }
        _points.append(point)
        _next_id += 1
        return point


def _get_points() -> List[Dict[str, Any]]:
    with _points_lock:
        # Return a shallow copy to avoid mutation outside
        return list(_points)


def _populate_sample_data():
    """Pre-populate the database with 15 random points around Dallas/Fort-Worth Metroplex"""
    # Dallas/Fort-Worth area bounds (approximate)
    # Dallas center: 32.7767° N, 96.7970° W
    # Fort Worth center: 32.7555° N, 97.3308° W
    # Metroplex spans roughly from 32.4 to 33.1 latitude and -97.5 to -96.5 longitude

    sample_descriptions = [
        "Power outage affecting several blocks",
        "The lights went out for a few minutes",
        "Transformer explosion reported",
        "Electricity flickering in the area",
        "Complete power loss in neighborhood",
        "Brief blackout occurred here",
        "Power grid failure reported",
        "Outage lasted about 30 minutes",
        "Street lights went dark",
        "Rolling blackout in progress",
        "Electrical fault at substation",
        "Power restored after 2 hours",
        "Brownout conditions observed",
        "Utility poles damaged",
        "Generator backup activated",
    ]

    for i in range(15):
        # Generate random coordinates within Dallas/Fort-Worth Metroplex
        lat = random.uniform(32.4, 33.1)
        lng = random.uniform(-97.5, -96.5)
        description = random.choice(sample_descriptions)

        _add_point(lat, lng, description)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/points", methods=["GET"])
def api_get_points():
    # Optional since timestamp t to only fetch new points could be added later. For now, return all.
    return jsonify({"points": _get_points()})


@app.route("/api/points", methods=["POST"])
def api_add_point():
    data = request.get_json(silent=True) or request.form
    try:
        lat = float(data.get("lat"))
        lng = float(data.get("lng"))
    except (TypeError, ValueError):
        return jsonify({"error": "lat and lng are required and must be numbers"}), 400

    label = data.get("label") if isinstance(data, dict) else request.form.get("label")
    point = _add_point(lat, lng, label)
    return jsonify(point), 201


def main():
    # Pre-populate with sample data
    _populate_sample_data()

    # Run the Flask development server
    app.run(host="0.0.0.0", port=8000, debug=True)


if __name__ == "__main__":
    main()
