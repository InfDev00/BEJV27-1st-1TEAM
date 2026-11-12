// controller: { message, data } 형태로 응답, pagination 이 있으면 { message, data, pagination }
exports.setMsg = (res, msg, data, pagination) => {
    if (pagination) {
        return res.json({ message: msg, data: data, pagination: pagination });
    }
    return res.json({ message: msg, data: data });
}

// controller: query 에서 page(>=1), size(1~100) 추출
exports.getPaging = (query) => {
    const page = Math.max(parseInt(query.page) || 1, 1);
    const size = Math.min(Math.max(parseInt(query.size) || 10, 1), 100);
    return { page, size };
}

// service: 상태 코드가 붙은 에러 생성 (throw setError(404, msg))
exports.setError = (code, msg) => {
    const error = new Error(msg);
    error.status = code;
    return error;
}

// validation: 에러 응답 전송 (return sendError(res, 400, msg))
exports.sendError = (res, code, msg) => {
    return res.status(code).json({ message: msg });
}

// validation: 숫자는 및 문자열은 문자열로, 그 외(객체·배열·boolean·null·undefined)는 null
exports.toStr = (v) => (typeof v === "string" || typeof v === "number") ? String(v) : null;

exports.isBlank = (v) => v === null || v.trim() === "";

// validation: 양의 정수만 true.
exports.isPositiveInt = (v) => /^[1-9]\d*$/.test(exports.toStr(v) ?? "");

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
const EXP_PER_LEVEL = 100;

// model: exp → level 변환 (Lv.1 시작, 100마다 +1)
exports.toLevel = (exp) => {
    return Math.floor((exp ?? 0) / EXP_PER_LEVEL) + 1;
    
};
