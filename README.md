# Fullstack Photo Sharing

This repository contains two separate apps:

- `photo-sharing` — React frontend
- `photo-sharing-server/photo-sharing-server` — Express and MongoDB API

## Run locally

You need Node.js/npm and a MongoDB Atlas database.

1. Create a private `.env` file in `photo-sharing-server/photo-sharing-server`
   and set `DB_URL` to your MongoDB connection string. Use `.env.example` as a
   template; never commit the real `.env` file.
2. In a terminal at the repository root, load the sample data once:

   ```powershell
   cd photo-sharing-server/photo-sharing-server
   npm install
   node .\db\dbLoad.js
   npm start
   ```

3. In a second terminal at the repository root, start the frontend:

   ```powershell
   npm start
   ```

The frontend opens at `http://localhost:3000`; the API listens on port `8081`
locally and uses `PORT` when the hosting provider supplies it.
The root `npm start` command starts the frontend. To start the API from the
repository root, use `npm run start:backend` after configuring `DB_URL`.

## StackBlitz

Import the repository root. The default start command launches the frontend.
StackBlitz WebContainers do not support direct TCP connections to
MongoDB/Mongoose, so this backend cannot connect to Atlas from StackBlitz. See
the [StackBlitz FAQ](https://developer.stackblitz.com/guides/user-guide/general-faqs).

To use live data from StackBlitz, deploy the backend to a host that supports
MongoDB connections, keep `DB_URL` private on that host, and set
`REACT_APP_API_URL` in the frontend's private environment to the deployed API
URL. Restart the frontend after changing the variable.

Do not commit `.env` files, database credentials, or `node_modules`.
