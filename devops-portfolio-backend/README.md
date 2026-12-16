# DevOps Portfolio API

A Node.js service that serves a landing page at `/` and a read-only API backed by `data/portfolio.json`. No database or third-party packages are required. The landing page displays API health, a portfolio summary, endpoint links, and a live JSON preview. The JSON file is read when the server starts, so restart the server after editing it.

## Run

Requires Node.js 18 or newer.

```sh
npm start
```

By default, the service listens on port `3001` and host `0.0.0.0`. Open <http://localhost:3001> for the landing page. Set `PORT` or `HOST` to override these values.

## Endpoints

| Method | Path | Response |
| --- | --- | --- |
| GET | `/api/health` | API status |
| GET | `/api/portfolio` | Complete portfolio data |
| GET | `/api/profile` | Profile |
| GET | `/api/skills` | Skills |
| GET | `/api/projects` | Projects |
| GET | `/api/resume-bullets` | Copy-ready resume bullets |

The API enables cross-origin GET and OPTIONS requests so a separately served portfolio frontend can request the data. Unknown routes return JSON `404` errors; unsupported methods return JSON `405` errors.

## Test

```sh
npm test
```
