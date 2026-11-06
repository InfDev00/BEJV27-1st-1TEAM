const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRouter = require("./routes/auth.router");
const questionRouter = require("./routes/question.router");
const adminRouter = require("./routes/admin.router");

const errorMiddleware = require("./middlewares/error.middleware");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/questions", questionRouter);
app.use("/api/admin", adminRouter);

app.use(errorMiddleware);

const startServer = () => {
    app.listen(process.env.PORT, () => {
        console.log(`http://${process.env.HOST}:${process.env.PORT}`);
    })
}

startServer();