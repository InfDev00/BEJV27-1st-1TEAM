const questionService = require("../services/question.service");
const SORT_STATE = require("../constants/sortState");
const { getPaging } = require("../utils/util");

const getQuestionById = async (req, res) => {
    const { id } = req.params; // id = 질문번호
    const question = await questionService.getQuestionById(id);
    res.status(200).json(
        {
            message: "질문 조회 성공",
            data: question
        }
    );
};

const getAllQuestions = async (req, res) => {
    let userId = req.query.userId;
    const { page, size } = getPaging(req.query);
    let sort = req.query.sort || SORT_STATE.LATEST;

    if (userId === undefined || userId === "") { // 빈값이거나 undefined이면 0으로 처리
        userId = 0; // 레포에서 0이면 전체 공개 질문 조회하도록 처리
    } else {
        const check = parseInt(userId);

        if (check <= 0 || isNaN(check)) {
            return res.status(400).json({ message: "올바른 형식의 userId를 입력해 주세요" });
        }
    }

    if (typeof sort !== "string") {
        return res.status(400).json({ message: "올바른 형식의 sort를 입력해 주세요" });
    } else {
        const check = sort;

        if (check !== SORT_STATE.LATEST && check !== SORT_STATE.OLDEST) {
            sort = SORT_STATE.LATEST; // 기본값으로 설정
        }
    }

    const { data, pagination } = await questionService.getAllQuestions(page, size, userId, sort);

    res.status(200).json(
        {
            message: "공개된 질문 조회 성공",
            data,
            pagination
        }
    );
};

const getQuestionByTitle = async (req, res) => {
    const title = req.query.title ?? ""; // 검색어 없으면 LIKE '%%' → 전체
    const { page, size } = getPaging(req.query);
    const { data, pagination } = await questionService.getQuestionByTitle(page, size, title);
    res.status(200).json(
        {
            message: "질문 제목으로 조회 성공",
            data,
            pagination
        }
    );
}


const createQuestion = async (req, res) => {
    const { title, content, isDrafted, imgUrl } = req.body;
    const userId = req.user.id;

    const result = await questionService.create({ userId, title, content, isDrafted, imgUrl });
    res.status(201).json(
        {
            message: "질문 생성 성공",
            data: result
        }
    );
};

const updateQuestionById = async (req, res) => {
    const { id } = req.params;
    const question = req.body;
    const updated = await questionService.updateQuestionById(id, req.user.id, question);
    res.status(200).json(
        {
            message: "질문 수정 성공",
            data: updated
        }
    );
};

const deleteQuestionById = async (req, res) => {
    const { id } = req.params;
    const deleted = await questionService.deleteQuestionById(id, req.user.id);
    res.status(200).json(
        {
            message: "질문 삭제 성공",
            data: deleted
        }
    );
};

module.exports = {
    getAllQuestions,
    getQuestionById,
    getQuestionByTitle,
    createQuestion,
    updateQuestionById,
    deleteQuestionById
}