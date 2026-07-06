const input = document.getElementById('resistance-input');
const btn = document.getElementById('predict-btn');
const errorMsg = document.getElementById('error-msg');
const resultsCard = document.getElementById('results-card');
const resultsTableBody = document.querySelector('#results-table tbody');
const scopeGrid = document.getElementById('scope-grid');

async function predict() {
  errorMsg.textContent = '';
  const raw = input.value.trim();

  if (!raw) {
    errorMsg.textContent = 'Please enter at least one resistance value.';
    return;
  }

  const resistances = raw
    .split(',')
    .map(v => v.trim())
    .filter(v => v.length > 0)
    .map(Number);

  if (resistances.some(v => isNaN(v) || v <= 0)) {
    errorMsg.textContent = 'All values must be positive numbers (kΩ).';
    return;
  }

  btn.disabled = true;
  btn.querySelector('span').textContent = 'Running...';

  try {
    const res = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resistances })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Prediction failed');
    }

    renderResults(data.predictions);
  } catch (err) {
    errorMsg.textContent = err.message;
    resultsCard.style.display = 'none';
  } finally {
    btn.disabled = false;
    btn.querySelector('span').textContent = 'Run Inference';
  }
}

function renderResults(predictions) {
  // Big oscilloscope-style readout for the first value
  const first = predictions[0];
  scopeGrid.innerHTML = `
    <div class="scope-cell r">
      <span class="ch-label">V<sub>R</sub></span>
      <span class="ch-value">${first.Vr.toFixed(3)} V</span>
    </div>
    <div class="scope-cell g">
      <span class="ch-label">V<sub>G</sub></span>
      <span class="ch-value">${first.Vg.toFixed(3)} V</span>
    </div>
    <div class="scope-cell b">
      <span class="ch-label">V<sub>B</sub></span>
      <span class="ch-value">${first.Vb.toFixed(3)} V</span>
    </div>
  `;

  // Full table for all entered values (including the first)
  resultsTableBody.innerHTML = '';
  predictions.forEach(p => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${p.R}</td>
      <td>${p.Vr}</td>
      <td>${p.Vg}</td>
      <td>${p.Vb}</td>
    `;
    resultsTableBody.appendChild(row);
  });

  resultsCard.style.display = 'block';
}

btn.addEventListener('click', predict);
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') predict();
});
