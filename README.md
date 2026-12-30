# If I Were Your Cat

An interactive rescue story with a simulated community fund. No transactions, real cats, sponsors or external data. Only fictional choices and locally drawn SVG art. No account required.

[Public Kaggle Notebook · Story Ranking and Validation](https://www.kaggle.com/code/chenhaochen123/if-i-were-your-cat-story-ranking-and-validation)

## Local demo

Download and extract this repository, then open a terminal in the extracted folder. The local server uses only the Python standard library.

```sh
python3 server.py
```

Use Python 3.10+ and open http://127.0.0.1:48767/ using the exact host. Answer four questions, choose a scene, download the PNG and try the simulated RM1 action after three seconds. Replaying in one browser on the same UTC day leaves the total unchanged. Stop the server with Ctrl-C. Restarting clears the simulated ledger.

## Reproduction
The self-contained Notebook produces web/model.js when its exported model.js is copied into web. Run `python3 check_notebook.py` to verify outputs without replacing the deployed model. Run `python3 verify.py` with Node.js available to compare all 625 browser and Python rankings and check the campaign limits. The study covers synthetic preferences only. See Protocol.md.

## Hosting
Use one HTTPS service with a trusted proxy and a single WSGI process. Set PUBLIC_ORIGIN to the canonical HTTPS origin without a trailing slash. Preserve the exact Host header. Install requirements.txt and start with

    gunicorn --workers 1 --threads 4 --timeout 30 --bind 0.0.0.0:$PORT server:application

Serve only the application. Do not mount the repository as a static directory. No payment keys, external storage or paid APIs are required. Use a free instance only. Apply upstream limits for connection count, request size and traffic. The service uses the immediate peer address, never arbitrary forwarded headers. On shared proxies this may throttle multiple visitors together. The server limits starts and claims to 30 per peer and 300 globally per minute. A demo cookie and anonymous in-memory records prevent accidental repeats. The monthly counter stops at 500. Sleep, restart or redeploy can reset the entire ledger. Cleared cookies and distributed traffic remain limitations. Never use this demo for actual payouts.
