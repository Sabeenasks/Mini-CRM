console.log("MONGO_URI =", process.env.MONGO_URI);
require("dotenv").config();

const express =
  require("express");

const cors =
  require("cors");

const connectDB =
  require("./config/db");

connectDB();

const app =
  express();

app.use(cors());

app.use(express.json());

app.use(
  "/api/auth",
  require("./routes/authRoutes")
);

app.use(
  "/api/customers",
  require("./routes/customerRoutes")
);

app.use(
  "/api/campaigns",
  require("./routes/campaignRoutes")
);

app.get("/", (req, res) => {

  res.send(
    "Customer CRM API Running"
  );

});

app.listen(
  process.env.PORT,
  () => {

    console.log(
      "Server Running"
    );

  }
);