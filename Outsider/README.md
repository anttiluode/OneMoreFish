# OUTSIDER

![The usual table](bar.jpg)

**Välilä, Finland.** The factory closed on a Friday. They had the weekend to find jobs.

A self-running English-language black comedy for one local model and a cast of four adults. A fictional town and deliberately compressed economy. All money, benefits, taxes and office procedures are invented for the show.

## Watch

Extract the ZIP. Open **index.html** for the written version. For Qwen, activate the same Python environment as One More Fish, then run

```powershell
python server.py --open
```

On Windows, run **start.bat**. It checks the active Python and nearby venvs in Outsider, OneMoreFish, QwenWarehouse and MotorCircuitLLM2Claude for CUDA support. Set OUTSIDER_PYTHON to a trusted Python executable to override selection. It installs nothing. The HUD shows the actual device. This opens http://127.0.0.1:8018/ in a new tab. If starting fresh, install CUDA PyTorch appropriate for your PC and run `python -m pip install -r requirements.txt`. Qwen3-1.7B uses the same pinned revision as QwenWarehouse. The first run may download it. Pass --model with a local folder if needed. No sense.pt required.

Keep the 16:9 browser window visible for capture. The opening situation is fixed. Qwen can speak from the first line. Startup waits for the model unless you press D to start with written dialogue. Look in the terminal for the current import, checkpoint and device. An actual load failure enables written mode. Only one browser tab should run the show. QWEN • CUDA or QWEN • CPU means the backend is ready. The counter advances when a generated line actually appears. Watch the terminal for raw replies and the cleaned lines. Model output can be unpredictable. Review before streaming.

- **T** opens the latest 120 transcript entries, newest first.
- **V** toggles browser speech. The default is subtitles only. Installed voices may use online services.
- **A** toggles Välilän valssi, an original synthesized minor-key waltz. Its arrangement adapts at bar boundaries to walking, the pub and hard times. The music ducks under browser speech. **H** hides the HUD while retaining subtitles. **Space** pauses simulation time.
- Refresh to begin a new run. State lasts for one tab session. Stop the Python server with Ctrl+C.

## How it works

The camera follows Jari, Minna, Reijo and Päivi in rotation, switching after twelve visits. A single shared frozen model plays one speaker at a time with a biography and seven recent memories. It selects a numbered action, the engine settles the outcome, then each speaker gets a separate free-text call. A failed choice never disqualifies a line. Each line gets its own screen time. Network errors, empty lines and a 60-second per-request timeout trigger written fallbacks. Each line is labeled. No audience connection.

Friends wake for visits, calls and drinks. Off-camera household changes use simple rules. Press **M** for the town map. The camera follows one actor through an 80 × 64 walkable grid. Guests can walk to meet the lead. The model picks destinations, optional stops and tasks using text and relative tile offsets. The engine finds a legal route around walls and furniture, draws it in yellow and moves each sprite. The game does not use sense.pt or visual inference.

Each visit includes two to four activity stops, with a choice to leave after two. Try watching the ticket, copier and appeal desk at Kela. Four errands connect locations, including a tango record from Kirppis that earns cash at the jukebox. Outcomes and the available actions follow game rules. The model chooses among those actions and generates dialogue. The built-in written cast works without Python.

At €0 the active character immediately redeems any bottles or applies to Kela when eligible. A refusal or ineligibility sends them to collect and redeem empties before normal choices resume. Balances stop at zero.

A month lasts seven game days of six turns each. The fictional office can refuse three attempts. A successful claim nets €370. Bills cost €338 in a flat. Losing housing moves a character under the railway. Bottle refunds, help from family and later support can buy a way back. The FEED number tracks the scrolling habit. It influences written decisions and is shown to Qwen.

Run `node test.js` to check the economy. The model helper qwen.py is adapted from [QwenWarehouse](https://github.com/anttiluode/QwenWarehouse), MIT. All scenery is drawn locally on canvas.
