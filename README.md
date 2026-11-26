# TaskFlow – To-Do List Manager

A small starter application for the **AI-Assistant-Driven SDLC with Human-in-the-Loop & Tooling** capstone.

## Current functionality

- Create a task
- View tasks
- Mark a task as completed or pending
- Delete a task
- Filter tasks by All, Pending, and Completed
- Persist tasks in `data/tasks.json`

## Technology

- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Node.js and Express
- Storage: local JSON file
- API: REST

## Prerequisites

- Node.js 20 or later
- npm

## Run locally

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

For development with automatic server restart:

```bash
npm run dev
```

## REST API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | List all tasks |
| GET | `/api/tasks?status=pending` | List pending tasks |
| GET | `/api/tasks?status=completed` | List completed tasks |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/:id` | Update completion state |
| DELETE | `/api/tasks/:id` | Delete a task |

Example request body for `POST /api/tasks`:

```json
{
  "title": "Prepare for the capstone demo"
}
```

Example request body for `PATCH /api/tasks/:id`:

```json
{
  "completed": true
}
```

## Project structure

```text
taskflow-todo/
├── data/
│   └── tasks.json
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Current scope and known limitations

This is intentionally a small baseline application. It does not yet include user accounts, task priorities, due dates, categories, reminders, task editing, or collaboration. These are possible enhancement candidates for requirement analysis.

The JSON file is suitable for a small local demo, not concurrent production use. There is no authentication or authorization in this starter version.

## Capstone workflow

Use this baseline as the application under analysis. Keep future enhancements separate from the initial scope so the AI assistants can identify gaps, create Jira stories, prepare design documents, implement changes, review code, generate Playwright tests, and support local deployment.
