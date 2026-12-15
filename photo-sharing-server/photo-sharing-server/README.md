## Resources

* ##### [Slides](https://goldenboat.io/ducdt/slides/index.html)
* ##### [MongoDB Atlas](https://cloud.mongodb.com)

## Run the API

Run `npm install`, then copy `.env.example` to `.env` and set your MongoDB
connection details and a private session secret:

```text
DB_URL=mongodb+srv://<username>:<password>@<cluster>/<database>
SESSION_SECRET=<long-random-value>
FRONTEND_URL=http://localhost:3000
```

Keep `.env` private. `node .\db\dbLoad.js` clears the current photo app data and
loads sample users, photos, and comments. Run it only when you are okay replacing
the current database data. Sample accounts use the first names as login names
in lowercase and `password123` as the password.

Start the API with `npm start` (`npm run dev` restarts it when files change).
The API listens on port `8081` locally and supports:

- `GET http://localhost:8081/user/list`
- `GET http://localhost:8081/user/:id`
- `GET http://localhost:8081/photosOfUser/:id`
- `POST http://localhost:8081/user` (register)
- `POST http://localhost:8081/admin/login`
- `POST http://localhost:8081/admin/logout`
- `POST http://localhost:8081/commentsOfPhoto/:photo_id`
- `POST http://localhost:8081/photos/new` (multipart field name: `photo`)

Except for account registration and login/session endpoints, API requests need
the login session cookie. Passwords are hashed before they are stored.

