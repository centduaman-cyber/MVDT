# MVDT Express

Student and teacher record management app built with Express and MongoDB.

The authenticated workspace supports create, search, update, and delete operations for both directories. Student records are stored in the `students` collection and teacher records in the `teachers` collection of `StudentDB`.

The teacher API is available at `/api/teachers` and supports `GET`, `POST`, `GET /:id`, `PUT /:id`, and `DELETE /:id`. Teacher records require `name`, `email`, `department`, and `subject`; teacher email addresses must be unique.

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

The Blueprint uses the Singapore region and the free web service plan. A first start against an empty database adds the sample student defined in `app.js`. The `teachers` collection is used when teacher records are added.
