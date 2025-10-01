# Digitool – Dockerized Setup (Frontend + Backend)

## Local quickstart
1. Ensure Docker Desktop is running.
2. In this folder, run:
   ```bash
   docker compose up --build
   ```
3. Open http://localhost:8080 in your browser.
4. Draw your Feature Geometry (FG) and click the calculate button to call `/api/grb/run` via the Nginx proxy.

## Notes
- Frontend calls the API using a relative path: `/api/grb/run`.
- Nginx proxies `/api/` to the backend service (`http://backend:8000/api/`).
- Backend runs `uvicorn app:app` exposing FastAPI on port 8000.

## Deploying to Render (two services)
- Deploy backend as a Web Service from `backend/Dockerfile`.
- Deploy frontend as a Web Service from `frontend/Dockerfile`, but change `frontend/nginx.conf`:
  ```nginx
  location /api/ {
    proxy_pass https://YOUR-BACKEND-URL/api/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
  ```

## Troubleshooting
- If you see 400 errors on `/api/grb/run`, ensure you drew an FG before clicking.
- If the browser reports "Unexpected end of JSON input", check the backend logs in the `backend` container for error traces.
