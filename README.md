# Spendly

Spendly is a small, single-user expense tracker for fictional spending in Malaysian ringgit (MYR). It runs in the browser with plain HTML, CSS and JavaScript. There is no package installation, application server or account setup.

![Spendly dashboard with the monthly total, spending by category and expense list](screenshots/dashboard.png)

## Run locally

Open `index.html` in a modern browser. For consistent browser storage, use the Docker URL below. The file preview and the Docker URL have separate storage.

## Run in Docker

Start Docker Desktop with Linux containers, then run these commands from the directory containing `Dockerfile`.

```sh
docker build -t spendly:local .
docker run -d --name spendly-demo -p 127.0.0.1:8081:80 spendly:local
```

Open [http://localhost:8081](http://localhost:8081). The host listens only on the local computer. Nginx listens on port 80 inside the container.

- Check the running container with `docker ps`.
- Stop the demo with `docker stop spendly-demo`.
- Start an existing stopped demo with `docker start spendly-demo`.
- After source changes, stop the old demo, remove that container with `docker rm spendly-demo`, then repeat the build and run commands. The image contains a copy of the static files.

If port 8081 is busy, change only the host port, for example to `127.0.0.1:8082:80`, and open the corresponding URL. The new port has separate browser storage.

## Try the demo

A fresh browser starts with 10 sample expenses in the current month, totalling RM 388.10.

1. Add **Lunch** for **RM 12.50** under **Food**. The total becomes RM 400.60 for 11 transactions.
2. Select **Food** in the legend. The list shows five entries totalling RM 160.90. The overview still shows the whole month.
3. Search for **Chicken**. Clear the search, change a record, or delete it and choose **Undo**.
4. Reload to check persistence. Try a negative amount or three decimal places to see the validation message.
5. Use the month arrows to inspect another month. The pencil opens the editor for an existing expense.

Use sample data only. A fresh private browser session provides a clean demo without affecting other sessions.

## How it works

```mermaid
flowchart LR
    subgraph Docker
        N["Nginx · port 80"]
    end
    subgraph Browser
        UI["HTML and CSS"]
        JS["JavaScript · validation, totals, filters"]
        DB[("localStorage")]
        UI -->|form input| JS
        JS -->|render| UI
        JS <-->|JSON| DB
    end
    N -->|static files via localhost port 8081| UI
```

- `index.html` defines the form, expense row template, overview and dialogs. `style.css` adapts them to different screen sizes.
- `expenses.js` converts a decimal string to integer sen, sums amounts and filters by category. RM 0.10 plus RM 0.20 is calculated as 10 + 20 sen. Individual expenses must be between RM 0.01 and RM 999,999.99.
- `app.js` handles events, updates an array, saves it to `localStorage` and renders the selected month. The chart and the legend share the same category totals. Percentages are rounded independently.
- `icons.js`, `wallet.svg` and `mark.svg` provide local artwork. No external scripts or fonts are fetched.
- `Dockerfile` copies the seven web files into the Nginx image. The browser performs the calculations. Expense entries stay on the client.

## Tests

Node.js 18 or newer is only needed for the optional built-in test runner.

```sh
node --test tests/expenses.test.cjs
```

All six tests should pass. They check conversion to sen, invalid amounts, decimal addition, category subtotals and deletion by ID. The sixth test checks the leading zero in the fractional part of RM 8.05. The result must be 805 sen. A result of 850 sen would mean RM 8.50.

## Design choices and limits

The category chart doubles as a filter so users can check which entries explain a category total. Its monthly context stays visible during a search. The implementation uses a CSS conic gradient and a text legend.

Data is tied to one browser profile and origin. Clearing site data removes changes. There is no synchronization, backup or multi-user support. For a larger version, a first step would be an export and import feature. Cross-device access would require a backend and appropriate access controls.

## AI assistance

ChatGPT helped compare project ideas and plan the scope. Codex generated the prototype, SVG artwork, initial five tests, Docker configuration and documentation. It also assisted with installing Docker Desktop and WSL, running the container and checking browser interactions. I used a Codex exercise to add a sixth test, checked the expected value for RM 8.05 and ran all six tests. All records in this repository are fictional.

