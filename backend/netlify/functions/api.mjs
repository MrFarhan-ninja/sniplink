import serverless from "serverless-http";
import app, { connectDB } from "../../app.js";

const run = serverless(app);
let db;

export const handler = async (event, context) => {
    context.callbackWaitsForEmptyEventLoop = false;
    db ??= connectDB().catch((err) => { db = undefined; throw err; });
    await db;
    return run(event, context);
};