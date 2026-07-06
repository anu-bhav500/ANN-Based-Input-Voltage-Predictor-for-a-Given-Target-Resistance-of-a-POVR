# Resistance → Voltage ANN Predictor (Web App)

A Flask website that serves your trained Keras ANN model. Users enter a
resistance value (kΩ) and get predicted Vr, Vg, Vb voltages.

## Folder structure

```
resistance_voltage_app/
├── app.py
├── requirements.txt
├── save_assets_colab.py      <- run this in Colab first
├── model/
│   ├── resistance_to_voltage_ANN.keras
│   ├── scaler_X.pkl
│   └── scaler_y.pkl
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── script.js
```

## Step-by-step

### 1. Export model + scalers from Colab
Run `save_assets_colab.py` (paste its contents into a new cell at the end
of your training notebook). This downloads three files:
- `resistance_to_voltage_ANN.keras`
- `scaler_X.pkl`
- `scaler_y.pkl`

Move all three into the `model/` folder here.

**Why the scalers matter:** your model was trained on `log(R)` scaled to
0–1, and its outputs are scaled voltages. Without the *exact same* scalers
used during training, the website's predictions will be wrong — this is
the most common mistake when deploying a scikit-learn + Keras model.

### 2. Install dependencies
```bash
cd resistance_voltage_app
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Run locally
```bash
python app.py
```
Open **http://localhost:5000** in your browser. Enter a resistance
(e.g. `10` or `0.5, 2, 10, 100, 500`) and click Predict.

### 4. Deploy so others (or your project guide) can access it
Free options that work well for a Flask + TensorFlow app:

**Render.com (recommended, free tier) — full walkthrough**

### A. Push your project to GitHub

1. Create a free account at https://github.com if you don't have one.
2. Click the **+** icon (top right) → **New repository**.
   - Name it e.g. `resistance-voltage-predictor`
   - Keep it **Public** (Render's free tier needs this, or a linked private repo)
   - Do NOT check "Add a README" (you already have one)
   - Click **Create repository**
3. GitHub shows you commands — but easiest is to use VS Code's built-in Git:
   - Open your `resistance_voltage_app` folder in VS Code
   - Click the **Source Control** icon in the left sidebar (looks like a branching icon)
   - Click **Initialize Repository**
   - Type a commit message like "Initial commit" and click the checkmark (Commit)
   - Click **Publish Branch** — choose the GitHub repo you just created
   - Sign in to GitHub if VS Code prompts you
4. Refresh your GitHub repo page in the browser — you should now see all your files there (`app.py`, `model/`, etc.) except `venv/` (correctly excluded by `.gitignore`).

   **Note:** your `model/resistance_to_voltage_ANN.keras` file will be uploaded too — that's expected and required, since Render needs it to serve predictions.

### B. Deploy on Render

1. Go to https://render.com and sign up (you can sign up directly with your GitHub account — this also lets Render see your repos).
2. Click **New +** → **Web Service**.
3. Connect your GitHub account if asked, then select your `resistance-voltage-predictor` repo.
4. Fill in the settings:
   - **Name:** anything, e.g. `resistance-voltage-app`
   - **Region:** closest to you
   - **Branch:** `main`
   - **Runtime:** Python 3 (Render auto-detects `runtime.txt` and uses Python 3.11.9)
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn app:app`
   - **Instance Type:** Free
5. Click **Create Web Service**.
6. Render will install dependencies and start your app — this takes a few minutes on first deploy (TensorFlow is large). Watch the logs on screen.
7. Once it says **"Live"**, Render gives you a public URL like `https://resistance-voltage-app.onrender.com` — open it in your browser. This is your live, shareable website.

**Note:** Render's free tier spins the app down after inactivity, so the first request after a while takes ~30-60 seconds to wake up. That's normal on the free tier, not a bug.

**PythonAnywhere (free tier)**
1. Upload the folder via their file manager or git clone.
2. Set up a Flask web app pointing to `app.py`.
3. Install requirements in their bash console.

**Railway.app** works similarly to Render, also free-tier friendly.

### Notes for your patent documentation
- Keep a copy of the exact `.keras` model file and scaler `.pkl` files
  used, since minor retraining changes predictions.
- The `/predict` endpoint is a clean interface you can point to directly
  in documentation/screenshots: `POST /predict {"resistances": [10, 50]}`.
