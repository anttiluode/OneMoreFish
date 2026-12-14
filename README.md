# One More Fish

**Finland, 2186. AI automated everything. Including the shutdown.**

![A shift at Lake Kuha](lake.jpg)

Four maintenance robots wake up beside Finland’s last working sauna. Its generator runs on fish. Aino counts kilowatts, Pekka keeps gambling on one more bite, Sisu looks after his mates, and Lumi has questions about cloud storage.

## Watch immediately

Extract the ZIP and open **index.html** in a modern desktop browser. This runs the offline cast. No installation, accounts, remote assets, audience commands or API keys. Use a visible 16:9 window for capture. The simulation runs in the browser, so background tab throttling can slow the show. Each tab has its own winter.

For a reproducible offline season try `index.html?seed=63`. Four six-minute days lead to spring. A flat battery is permanent. The show ends after the last robot disappears or when spring arrives. The optional loop rolls credits for 20 seconds and boots a fresh seed.

## Run the local Qwens

Use your existing QwenWarehouse Python environment with CUDA-enabled PyTorch. From this folder, run

```powershell
python -m pip install -r requirements.txt
python server.py --open
```

On Windows **start.bat** runs the second command with the Python on PATH. The server binds to 127.0.0.1 on port 8017. With --open it opens the looping show. For a single season run `python server.py` and visit http://127.0.0.1:8017/ instead. Stop with Ctrl+C. The first model load may download Qwen/Qwen3-1.7B. A local checkpoint folder can be supplied with --model.

Put your trusted MotorCircuitLLM2Claude projector in this directory as **sense.pt**, keep the sibling MotorCircuitLLM2Claude/results_sense/sense.pt layout, or specify the file with --sense. The lower left reports what is running.

- **Offline cast** uses seeded decisions and written dialogue. This also covers loading or a failed model.
- **Qwen + text bearings** uses Qwen with verbal directions.
- **Qwen + sense.pt** injects a projected circular bump as two soft tokens into a location question. The decoded sensation is cached by object and octant and included in the decision prompt.
- The choice counter increments only when a valid model response is applied. Use normal speed for inference. A slow or invalid reply falls back after six simulation seconds. A busy backend may skip a batch.

One frozen model serves four separate short memories. At choice points with multiple legal actions, Qwen can go home, search, fish again, help or follow, and offer a line of dialogue. Close friends hear speech. The boot sequence, some exchanges, news, movement, rod timing, energy, threats and emergency responses are scripted. Model speech can be unpredictable. Review it before broadcasting. No learning or memory persists across reboots.

## Stream controls

| Key | Effect |
| --- | --- |
| A | Synthesized wind and ice chimes |
| V | Browser speech, if supported. Installed voices vary and may use an online service |
| C | Drifting camera or wide view |
| H | Hide broadcast panels |
| S | 1×, 4× or 12× |
| Space | Pause |
| L | Toggle automatic seasons |
| R | Reboot after the ending |

## Life on the ice

Orange flags mark high-yield holes. Ordinary fish generate 7 or 12 kWh, golden perch 32. The sauna stores 100 kWh. Each trip can bring back four fish. The generator loses power to weather and recharging. A rescue transfers 20 charge points. Vero the tax wolf collects fish, Kela the benefits bear collects fish and takes a long break, and Pertti the municipal goose knocks the compass out of alignment.

The canvas projects a flat simulation into a moving 2.5D lake. The renderer sees the world. The agents have range-limited sensing, nearby distress information and remembered positions. Steering integrates turns in the first Fourier mode of the heading ring. Whiteouts shrink sight to four metres, introduce drift and bury tracks. Return trips use dead reckoning and nearby tracks until the sauna is visible again. This is a hybrid game controller. The actors receive local game observations, never a camera image.

## Checks and credits

Run `node test.js` for twenty seeded seasons, bounds and inventory assertions, a delayed model test and an action test. Output columns are seed, seconds, survivors, fish delivered and rescues. Run `python server.py --demo` for a dependency-free local HTTP preview.

The model and sensory helpers qwen.py and sense.py come from [QwenWarehouse](https://github.com/anttiluode/QwenWarehouse) under the MIT license. The projector and model weights are separate. Art and sound are generated in the browser.
