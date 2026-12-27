"""Battery Thermal Management Module Designer web application."""

from flask import Flask, jsonify, render_template, request

app = Flask(__name__)


@app.get("/")
def home():
    return render_template("index.html")


@app.post("/api/calculate")
def calculate():
    data = request.get_json(silent=True) or {}
    try:
        length = float(data["length"])
        breadth = float(data["breadth"])
        height = float(data["height"])
        latent_heat = float(data["latent_heat"])
        delta_t = float(data["delta_t"])
        energy = float(data["energy"])
        specific_heat = float(data["specific_heat"])
        density = float(data["density"])
    except (KeyError, TypeError, ValueError):
        return jsonify(error="Enter a number in every field."), 400

    values = (length, breadth, height, latent_heat, delta_t, energy,
              specific_heat, density)
    if any(value <= 0 for value in values):
        return jsonify(error="All values must be greater than zero."), 400

    pcm_energy_per_kg = specific_heat * delta_t + latent_heat
    base_mass = energy / pcm_energy_per_kg
    required_mass = 2 * base_mass  # Service factor
    required_volume = (required_mass / density) * 1.25  # 25% allowance
    surface_area = 2 * (length * breadth + length * height + breadth * height)
    thickness = required_volume / surface_area

    return jsonify({
        "base_mass": base_mass,
        "mass": required_mass,
        "volume": required_volume,
        "thickness": thickness,
        "surface_area": surface_area,
        "pcm_energy_per_kg": pcm_energy_per_kg,
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
