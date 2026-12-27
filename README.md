# Battery Thermal Management Module Designer

A responsive Flask calculator with an interactive 3D battery assembly, selectable length units and light and dark themes.

## Run in PyCharm on Windows

1. Extract the project ZIP if you downloaded it. Keep `app.py`, `requirements.txt`, `templates` and `static` together in the same folder.
2. Open PyCharm, choose **File → Open**, and select the folder containing `app.py`.
3. Select a Python 3.9 or newer interpreter. Open **Settings → Project → Python Interpreter** and add a local virtual environment if needed.
4. Open **Terminal** at the bottom of PyCharm. With the project interpreter active, run:

   ```powershell
   python -m pip install -r requirements.txt
   python app.py
   ```

5. Open http://127.0.0.1:5000 in your browser. Keep the terminal running while using the site. Press Ctrl+C in the terminal to stop it.

You can also right-click `app.py` in the Project pane and choose **Run 'app'** after installing the requirements into the selected interpreter. Open the address printed in the Run window.

## Check the calculator locally

- Start with the default values. The required mass should be about 2.381 kg, volume about 0.003382 m³ and thickness about 0.00694 m.
- Change length, breadth or height. The model should change shape and the thickness should update.
- Drag the model with a mouse or finger to rotate it. Use the + and − buttons to zoom, and **Reset view** to restore the starting angle.
- Select **Exploded** to separate the battery, thermal interface material (TIM), pin fins, phase change material (PCM) and casing. Select **Assembled** to see the fitted concept. In assembled mode, **See internal parts** hides the casing and PCM to reveal the matrix.
- Select **Pin fins** to inspect the height profile on its own. Rotate to a low angle for a side view. Arrow keys rotate the model while a view button has focus.
- Use **Expand view** for a larger view. Close it with **Close view** or Escape.
- Change the unit selector between m, cm and mm. The dimension inputs and the volume and thickness results convert automatically. Mass remains in kg and the thermal inputs retain their SI units.
- Change energy from 250000 J to 500000 J. The mass, volume and thickness should approximately double with other inputs unchanged.
- Switch the theme in the upper right. Narrow the browser window to check the mobile layout.

The viewer uses a per-pixel depth buffer and works without WebGL. If you still see the previous viewer, restart the app and hard-refresh the page with Ctrl+F5. If Flask is missing, confirm the terminal and PyCharm run configuration use the same interpreter. If port 5000 is occupied, stop the other process or change the port in the last line of `app.py` and open the new address.

## Units and equations

| Input | Unit |
| --- | --- |
| Length, breadth, height | m |
| Energy | J |
| Latent heat | J/kg |
| Specific heat | J/(kg·K) |
| Temperature difference | K |
| Liquid density | kg/m³ |

- Base mass: `m = E / (cΔT + L)`
- Required mass: `M = 2m`
- Required volume: `V = (M / ρ) × 1.25`
- Battery surface area: `A = 2(lb + lh + bh)`
- Estimated thickness: `t = V / A`

The 3D view uses the entered dimensions for the battery and the calculated thickness for the PCM slab above the pin fins. The TIM, fin spacing, casing and other assembly dimensions are illustrative.

The 10 × 6 pin matrix has four equal central peaks. The height drops smoothly in both directions to 30% of the peak on every perimeter row and column. Pin diameters stay constant. In the assembled concept the peak is 78% of the estimated PCM thickness. Exploded and pin-only views enlarge short pins for visibility and indicate when that happens. These proportions are display assumptions and do not affect mass, volume or thickness.

The calculated thickness uses the full battery surface area, while the illustrated assembly places PCM above the battery. The view is a concept and does not establish that the calculated volume fits in that slab. Use a detailed packaging design to determine the actual PCM distribution. Default inputs are examples.

## Hosting later

Use a Python hosting service that supports Flask. Install `requirements.txt` and configure the WSGI application as `app:app` using the host's instructions. The built-in server is for local development. For a production host, use its supported WSGI server and start command.
