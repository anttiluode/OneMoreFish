# OUTSIDER

![The usual table](bar.jpg)

**Välilä, Finland.** The factory closed on a Friday. They had the weekend to find jobs.

A self-running English-language black comedy for one local model and a cast of four adults. A fictional town and deliberately compressed economy. All money, benefits, taxes and office procedures are invented for the show.

## Watch

Extract the ZIP. Open **index.html** for the written version. For Qwen, activate the same Python environment as One More Fish, then run

```powershell
python server.py --open
```

On Windows, start.bat uses a parent folder's .venv when present, otherwise Python on PATH. This opens http://127.0.0.1:8018/ in a new tab. If starting fresh, install CUDA PyTorch appropriate for your PC and run `python -m pip install -r requirements.txt`. Qwen3-1.7B uses the same pinned revision as QwenWarehouse. The first run may download it. Pass --model with a local folder if needed. No sense.pt required.

Keep the 16:9 browser window visible for capture. The opening two lines are scripted. Model loading happens in the background. QWEN ONLINE means the backend is ready. The counter advances when a generated line actually appears. Watch the terminal for raw replies and the cleaned lines. Model output can be unpredictable. Review before streaming.

- **T** opens the latest 120 transcript entries, newest first.
- **V** toggles browser speech. The default is subtitles only. Installed voices may use online services.
- **A** toggles ambient sound. **H** hides the HUD while retaining subtitles. **Space** pauses simulation time.
- Refresh to begin a new run. State lasts for one tab session. Stop the Python server with Ctrl+C.

## How it works

The camera follows Jari, Minna, Reijo and Päivi in rotation, switching after twelve decisions. A single shared frozen model plays one speaker at a time with a biography and seven recent memories. It selects a numbered action, the engine settles the outcome, then each speaker gets a separate free-text call. A failed choice never disqualifies a line. Each line gets its own screen time. Network errors, empty lines and a 45-second per-request timeout trigger written fallbacks. Each line is labeled. No audience connection.

Friends wake for visits, calls and drinks. Off-camera household changes use simple rules. Movement uses animated transitions between scenes. The game sends text observations to the model. There is no navigation projector or continuous physical simulation.

A month lasts seven game days of six turns each. The fictional office can refuse three attempts. A successful claim nets €370. Bills cost €338 in a flat. Losing housing moves a character under the railway. Bottle refunds, help from family and later support can buy a way back. The FEED number tracks the scrolling habit. It influences written decisions and is shown to Qwen.

Run `node test.js` to check the economy. The model helper qwen.py is from [QwenWarehouse](https://github.com/anttiluode/QwenWarehouse), MIT. All scenery is drawn locally on canvas.
