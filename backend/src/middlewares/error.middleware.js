const errorMiddleware = (err, req, res, next) => {
    console.error(err);

    const status = err.status || 500;
    res.status(status).json({ message: err.message || "서버 오류 발생" });
}

module.exports = errorMiddleware;