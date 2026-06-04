import os

from flask import Flask, request, jsonify, render_template
import coordinate_converter
from coordinate_converter.core.engine import convert


template_dir = os.path.join(os.path.dirname(__file__), '..', 'templates')
static_dir = os.path.join(os.path.dirname(__file__), '..', 'static')
app = Flask(__name__, template_folder=template_dir, static_folder=static_dir)


@app.route('/')
def index():
    """Render the main page with the coordinate input form."""
    return render_template('index.html')


@app.route('/api/convert', methods=['POST'])
def convert_coordinates():
    """Convert coordinates via API endpoint."""
    payload = request.json
    result = convert(payload['input_system'], payload['coordinates'])
    return jsonify({
        'success': result.success,
        'conversions': result.conversions,
        'error': result.error_msg,
    })


if __name__ == '__main__':
    app.run(debug=True)