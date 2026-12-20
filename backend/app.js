import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import config from "./src/config/config.js";
import connectDB from './src/config/mongo.config.js'
import cookieParser from "cookie-parser";
import authRoutes from "./src/routes/auth.route.js";
import { errorHandler } from "./src/utils/ApiError.js";

dotenv.config('./.env')

const app = express()

app.use(cors({ origin: config.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
//app.use("/api/urls", apiRouter);
//app.use("/", redirectRouter);   // last of the routes

app.use(errorHandler);



app.listen(3000, async()=>{
    await connectDB()
    console.log("server is running on port 3000")
})