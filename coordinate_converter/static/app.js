async function convert() {
    const selectedSystem = document.getElementById('system-select').value;
    const selectedOption = document.getElementById('system-select').selectedOptions[0];
    const subType = selectedOption.dataset.type || null;
    let coordinates;

    if(selectedSystem === 'geographic' && selectedOption.dataset.type === 'decimal') {
        coordinates = {
            latitude: parseFloat(document.getElementById('latitude').value),
            longitude: parseFloat(document.getElementById('longitude').value)
        };
    }
    else if(selectedSystem === 'geographic' && selectedOption.dataset.type === 'dms') {
        coordinates = {
            dms_string: document.getElementById('geo-coord-string').value
        };
    }
    else if(selectedSystem === 'usk2000' ) {
        coordinates = {
            x: parseFloat(document.getElementById('x-coord').value),
            y: parseFloat(document.getElementById('y-coord').value)
        };
    }
    else if(selectedSystem === 'mgrs' ) {
        coordinates = {
            mgrs_string: document.getElementById('mgrs').value
        };
    }
    
    const response = await fetch('api/convert', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ input_system: selectedSystem, coordinates: coordinates })
    });
    const result = await response.json();
    updateOutputFields(result);
}
async function enableInputFields() {
    const selectionOption = document.getElementById('system-select').selectedOptions[0];
    const selectedSystem = selectionOption.value;
    const subType = selectionOption.dataset.type || null;

    document.querySelectorAll('.input-field').forEach(field => field.disabled = true);
    if(selectedSystem === 'geographic' && subType === 'decimal') {
        document.getElementById('latitude').disabled = false;
        document.getElementById('longitude').disabled = false;
    }
    else if(selectedSystem === 'geographic' && subType === 'dms') {
        document.getElementById('geo-coord-string').disabled = false;
    }
    else if(selectedSystem === 'usk2000') {
        document.getElementById('x-coord').disabled = false;
        document.getElementById('y-coord').disabled = false;
    }
    else if(selectedSystem === 'mgrs') {
        document.getElementById('mgrs').disabled = false;
    }
}
function updateOutputFields(result) {
    const resultContainer = document.getElementById('results-container');
    const resultOutput = document.getElementById('results');
    resultContainer.style.display = 'block';
    
    if(!result.success) {
        console.error('Conversion failed:', result.error);
        resultOutput.innerHTML = `<p class="error-message">Error: ${result.error}</p>`;
        return;
    }
    console.log(result.conversions);

    let html = '<div class="results-list">';
    for (const [system, value] of Object.entries(result.conversions)) {
        const lines = value.split('\n');
        lines.forEach(line => {
            if (line.trim()){
                html += `<p><strong>${line}</strong></p>`;
            }
        });
    }
        html += '</div>';
        resultOutput.innerHTML = html;

        const selectedOption = document.getElementById('system-select').selectedOptions[0];
        const selectedSystem = selectedOption.value;
        const dataType = selectedOption.dataset.type || null;

        if(selectedSystem === 'geographic' && dataType === 'decimal') {
            const lat = parseFloat(document.getElementById('latitude').value);
            const lon = parseFloat(document.getElementById('longitude').value);
            if(!isNaN(lat) && !isNaN(lon) && window.updateMap) {
                console.log('Updating map with coordinates:', lat, lon);  // Debug log
                window.updateMap(lat, lon);
            }
        }
        else{
        const geoConversion = result.conversions.geographic;
        if (geoConversion && window.updateMap) {
            const match = geoConversion.match(/Lat:\s*([-\d.]+),\s*Lon:\s*([-\d.]+)/);
            if (match){
                const lat = parseFloat(match[1]);
                const lon = parseFloat(match[2]);
                window.updateMap(lat, lon);
            }
        }
            else {
            console.error('Could not extract coordinates from:', geoConversion);  // Debug log
        }
        }

    }

// Attach event listener to page load to read the selected system and update hints and input fields accordingly
document.addEventListener('DOMContentLoaded', () => {
    const sel = document.getElementById('system-select');
    const hint = document.getElementById('system-hint');

    enableInputFields();
    sel.addEventListener('change', () => {
        hint.textContent = sel.options[sel.selectedIndex].dataset.hint || '';
        enableInputFields();
    });

    hint.textContent = sel.options[sel.selectedIndex].dataset.hint || '';
    
    // Attach form submit handler
    document.getElementById('convert-form').addEventListener('submit', (e) => {
        e.preventDefault();
        convert();
    });
});

