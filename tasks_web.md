# Web UI Implementation Plan

This document describes how to add a Flask + Leaflet web interface to the existing coordinate converter project.

## 1. Architecture

- Keep the existing backend conversion logic in `coordinate_converter.core.engine`
- Add a web frontend layer that calls backend conversion APIs
- Use Flask for HTTP routing and serving static pages
- Use Leaflet for mapping in the browser

## 2. Dependencies

Add the following Python dependency:

- `Flask>=2.3`

(Optional)
- `python-dotenv` for environment configuration

## 3. Web entry point

Create a new file such as `run_web.py` or `coordinate_converter/interfaces/web.py`.

Example:

```python
from flask import Flask, request, jsonify, render_template
import coordinate_converter
from coordinate_converter.core.engine import convert

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/convert', methods=['POST'])
def api_convert():
    payload = request.json
    result = convert(payload['input_system'], payload['coordinates'])
    return jsonify({
        'success': result.success,
        'conversions': result.conversions,
        'error': result.error_msg,
    })

if __name__ == '__main__':
    app.run(debug=True)
```

## 4. Frontend UI

Serve a static HTML page using Flask templating or static assets.

The page should include:

- A form for selecting input system and entering coordinates
- A submit button that calls `/api/convert`
- A Leaflet map embedded with `leaflet.css` and `leaflet.js`
- A marker or view update when geographic coordinates are available

Example HTML/JS flow:

1. User submits coordinates
2. JavaScript sends a POST request to `/api/convert`
3. The backend returns conversion results
4. The frontend renders results and updates the Leaflet map

## 5. Mapping with Leaflet

Use a simple Leaflet setup:

```html
<div id="map" style="height: 400px;"></div>
<script>
  const map = L.map('map').setView([0, 0], 2);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  function updateMap(lat, lon) {
    map.setView([lat, lon], 12);
    L.marker([lat, lon]).addTo(map);
  }
</script>
```

## 6. Using existing backend

The web app should use the same conversion logic already available in:

- `coordinate_converter.core.engine.convert`
- `coordinate_converter.__init__.py` for converter registration

This avoids duplicating validation and conversion code.

## 7. Suggested project structure

```
coordinate_converter/
  interfaces/
    web.py
  templates/
    index.html
  static/
    css/
    js/
run_web.py
```

## 8. Optional enhancements

- Add form validation in the browser
- Display conversion output in a table
- Use geocoding or reverse lookup if needed
- Add support for loading CSV polygons and drawing them with Leaflet
