// controller: { message, data } 형태로 응답
exports.setMsg = (res, msg, data) => {
    res.json({ message: msg, data: data });
}

// controller: query 에서 page(>=1), size(1~100) 추출
exports.getPaging = (query) => {
    const page = Math.max(parseInt(query.page) || 1, 1);
    const size = Math.min(Math.max(parseInt(query.size) || 10, 1), 100);
    return { page, size };
}

// service: repo 의 { rows, count } 를 Model 로 감싼 페이지 응답으로 변환
exports.toPage = (result, page, size, Model) => {
    return {
        data: result.rows.map(row => new Model(row)),
        pagination: {
            page: page,
            size: size,
            totalCount: result.count,
            totalPage: Math.ceil(result.count / size)
        }
    };
}
