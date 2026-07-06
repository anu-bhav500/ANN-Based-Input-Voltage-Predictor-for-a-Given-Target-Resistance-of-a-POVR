"""
Flask backend for the Resistance -> Voltage ANN model.
Loads the trained Keras model + the MinMaxScalers used during training,
and exposes a /predict endpoint that the frontend calls.
"""

from flask import Flask, request, jsonify, render_template
import numpy as np
import pickle
import os
from tensorflow import keras

app = Flask(__name__)

MODEL_DIR = os.path.join(os.path.dirname(__file__), "model")

# --- Load model + scalers once, at startup ---
model = keras.models.load_model(os.path.join(MODEL_DIR, "resistance_to_voltage_ANN.keras"))

with open(os.path.join(MODEL_DIR, "scaler_X.pkl"), "rb") as f:
    scaler_X = pickle.load(f)

with open(os.path.join(MODEL_DIR, "scaler_y.pkl"), "rb") as f:
    scaler_y = pickle.load(f)

print("Model and scalers loaded successfully.")


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json(force=True)
        r_values = data.get("resistances", [])

        if not r_values:
            return jsonify({"error": "No resistance values provided"}), 400

        r_array = np.array(r_values, dtype=float)

        if np.any(r_array <= 0):
            return jsonify({"error": "Resistance values must be positive (kΩ)"}), 400

        # Preprocess exactly like training: log -> scale
        log_r = np.log(r_array).reshape(-1, 1)
        scaled_r = scaler_X.transform(log_r)

        # Predict
        pred_scaled = model.predict(scaled_r, verbose=0)
        pred_voltages = scaler_y.inverse_transform(pred_scaled)

        results = []
        for r, v in zip(r_values, pred_voltages):
            results.append({
                "R": r,
                "Vr": round(float(v[0]), 4),
                "Vg": round(float(v[1]), 4),
                "Vb": round(float(v[2]), 4),
            })

        return jsonify({"predictions": results})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
