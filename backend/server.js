import express from "express";
import morgan from "morgan";
import bodyParser from "body-parser";
import dotenv from "dotenv";

import flashbotsRouter from "./routes/flashbots.js";
import commitRouter from "./routes/commit.js";

dotenv.config();
const app = express();

app.use(morgan("dev"));
app.use(bodyParser.json());

// Routes
app.use("/flashbots", flashbotsRouter);
app.use("/commit", commitRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
