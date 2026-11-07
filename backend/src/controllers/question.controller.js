const questionService = require("../services/question.service");
const SORT_STATE = require("../constants/sortState");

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

const getAllQuestionsByUserId = async (req, res) => {
    const { userId } = req.params;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const size = Math.min(Math.max(parseInt(req.query.size) || 10, 1), 100);

    const { data, pagination } = await questionService.getAllQuestionsByUserId(page, size, userId);
    res.status(200).json({
        message: "사용자 질문 전체 조회 성공",
        data: data,
        pagination: pagination
    });
}

const getAllQuestions = async (req, res) => {
    let userId = req.query.userId;
    const page = parseInt(req.query.page) || 1;
    const size = parseInt(req.query.size) || 10;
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

    const questions = await questionService.getAllQuestions(userId, page, size, sort);

    res.status(200).json(
        {
            message: "공개된 질문 조회 성공",
            data: questions
        }
    );
};

const getQuestionByTitle = async (req, res) => {
    const { title } = req.query;
    const questions = await questionService.getQuestionByTitle(title);
    res.status(200).json(
        {
            message: "질문 제목으로 조회 성공",
            data: questions
        }
    );
}


const createQuestion = async (req, res) => {
    const { title, content, isDrafted, imgUrl } = req.body;
    const userId = req.user.id;

    const result = await questionService.createQuestion({ userId, title, content, isDrafted, imgUrl });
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
    const affectedRows = await questionService.updateQuestionById(id, question);
    res.status(200).json(
        {
            message: "질문 수정 성공",
            data: { affectedRows }
        }
    );
};

const deleteQuestionById = async (req, res) => {
    const { id } = req.params;
    const affectedRows = await questionService.deleteQuestionById(id);
    res.status(200).json(
        {
            message: "질문 삭제 성공",
            data: { affectedRows }
        }
    );
};

module.exports = {
    getAllQuestions,
    getQuestionById,
    getAllPublishedQuestions,
    getQuestionByTitle,
    createQuestion,
    updateQuestionById,
    deleteQuestionById,
    getAllQuestionsByUserId
}