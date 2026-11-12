const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const authRouter = require("./routes/auth.router");
const userRouter = require("./routes/user.route");
const questionRouter = require("./routes/question.router");
const adminRouter = require("./routes/admin.router");
const reportRouter = require("./routes/report.router");
const tagRouter = require("./routes/tag.router");
const shopRouter = require("./routes/shop.router");

const errorMiddleware = require("./middlewares/error.middleware");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/questions", questionRouter);
app.use("/api/admin", adminRouter);
app.use("/api/reports", reportRouter);
app.use("/api/tags", tagRouter);
app.use("/static", express.static(path.join(__dirname, "../public")));
app.use("/api/shop", shopRouter);

app.use(errorMiddleware);

const startServer = () => {
    app.listen(process.env.PORT, () => {
        console.log(`http://${process.env.HOST}:${process.env.PORT}`);
    })
}

startServer();