require("dotenv").config();

const express = require("express");
const session = require("express-session");
const pgSession = require("connect-pg-simple")(session);
const cors = require("cors");
const helmet = require("helmet");

const pool = require("./config/database");

const authRoutes = require("./routes/auth");

const auth = require("./middleware/auth");
const admin = require("./middleware/admin");

const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));

app.use(express.json());

app.use(
  session({
    store: new pgSession({
      pool,
      tableName: "user_sessions",
      createTableIfMissing: true
    }),

    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 1000 * 60 * 60 * 24
    }
  })
);


app.use("/api/auth", authRoutes);


app.get("/api/admin/test",
  auth,
  admin,
  (req, res) => {

    res.json({
      success: true,
      message: "Admin API works"
    });

  }
);


app.get("/api/health", (req, res) => {

  res.json({
    success: true,
    status: "online"
  });

});


const PORT =
  process.env.PORT || 5000;

app.listen(PORT, () => {

  console.log(
    `Backend running on port ${PORT}`
  );

});