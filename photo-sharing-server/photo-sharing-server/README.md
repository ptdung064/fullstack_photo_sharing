## Resources

* ##### [Slides](https://goldenboat.io/ducdt/slides/index.html)
* ##### [MongoDB Atlas](https://cloud.mongodb.com)

## Run the API

Run `npm install`, then create a `.env` file in this directory with your
MongoDB Atlas connection string:

```text
DB_URL=mongodb+srv://<username>:<password>@<cluster>/<database>
```

Keep the connection string private. Load the sample users, photos, and comments
once with `node .\db\dbLoad.js`, then start the API with `npm start`. The API
listens on port `8081` and supports:

- `GET http://localhost:8081/user/list`
- `GET http://localhost:8081/user/:id`
- `GET http://localhost:8081/photosOfUser/:id`

Start the React frontend separately with `npm start` from the frontend project.

