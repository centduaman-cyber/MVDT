# MVDT Express

Student record management app built with Express and MongoDB.

## Run locally

Requires Node.js `20.19` or newer, below `25`, and a MongoDB server.

```powershell
npm ci
npm start
```

The app uses `mongodb://127.0.0.1:27017/StudentDB` by default. For a different database, set these values in a local `.env` file:

```dotenv
MONGODB_URI=mongodb+srv://<database-user>:<password>@<cluster-host>/
ADMIN_USERNAME=admin
ADMIN_PASSWORD=<choose-a-strong-password>
AUTH_SECRET=<long-random-secret>
PORT=3000
```

The app selects the `StudentDB` database. Keep `.env` out of Git; it is ignored by `.gitignore`.

## Deploy on Render with Atlas

1. Create a MongoDB database user with access to `StudentDB` and copy the Atlas connection string.
2. Add the Render service's outbound IP ranges to the Atlas project's IP access list. Get the ranges from the service's **Connect → Outbound** panel. Avoid `0.0.0.0/0`.
3. In Render, create a Blueprint from this repository and select `render.yaml`.
4. Enter `MONGODB_URI`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD` when prompted. Render generates `AUTH_SECRET`.

The Blueprint uses the Singapore region and the free web service plan. A first start against an empty database adds the sample student defined in `app.js`.