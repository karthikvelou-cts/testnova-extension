# TestNova VS Code Extension

TestNova is a Visual Studio Code extension that generates unit tests and test cases directly from your code editor using the TestNova API.

Application URL: https://testnovatool.vercel.app

## Features

- Generate Unit Tests from a file via right-click in Explorer.
- Generate Tests from selected code in the active editor.
- Open generated tests in a new editor tab.
- Show progress and status notifications.
- Display clear error messages when API calls fail.

## Commands

- `TestNova: Generate Unit Tests` (`testnova.generateTests`)
- `TestNova: Generate Tests from Selection` (`testnova.generateFromSelection`)

## API Used

- `POST /api/auth/login` (optional, when `testnova.token` is not set)
- `POST /api/prompts` (primary endpoint used to generate test output)
- `POST /api/generate-tests` (legacy fallback when auth settings are not configured)

## Project Structure

```text
testnova-vscode-extension
  ├── package.json
  ├── extension.js
  ├── README.md
  └── src
      ├── commands
      │    ├── generateTests.js
      │    └── generateFromSelection.js
      ├── api
      │    └── testnovaApi.js
      └── utils
           └── getSelectedCode.js
```

## Setup

1. Open this folder in VS Code.
2. Run:

```bash
npm install
```

## Run Extension (F5)

1. In VS Code, press `F5`.
2. A new Extension Development Host window opens.
3. Open any code file.
4. Use one of these options:
   - Explorer right click on a file -> `TestNova: Generate Unit Tests`
   - Editor right click -> `TestNova` -> `Generate Unit Tests`
   - Editor right click -> `TestNova` -> `Generate Tests from Selection`

## Notes

- The extension uses `axios` for API calls.
- Generated tests are opened as an untitled JavaScript document in a new tab.
- Configure at least one auth mode in VS Code settings:
  - `testnova.token`, or
  - `testnova.email` + `testnova.password`

## Troubleshooting

If you see `TestNova: Failed to generate tests. (HTTP 401) Not authorized`:

1. Open VS Code Settings.
2. Set `testnova.token`, or set both `testnova.email` and `testnova.password`.
3. Confirm `testnova.apiBaseUrl` is correct (example: `https://testnovatool.vercel.app`).
