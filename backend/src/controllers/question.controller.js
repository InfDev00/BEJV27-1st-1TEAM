const questionService = require("../services/question.service");

const getAllQuestions = async (req, res) => {
    const questions = await questionService.getAllQuestions();
    res.status(200).json(
        {
            message: "전체 질문 조회 성공",
            data: questions
        }
    );
};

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

const getAllPublishedQuestions = async (req, res) => {
    const { userId, page, pageSize, sort } = req.query;

    const questions = await questionService.getAllPublishedQuestions(userId, page, pageSize, sort);

    res.status(200).json(
        {
            message: "공개된 질문 조회 성공",
            data: questions
        }
    );
};

const getQuestionByTitle = async (req, res) => {
    const { title } = req.query; // Todo : 2글자 이상으로 검색 가능 -> 아직 검증 처리 못함 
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
    deleteQuestionById
}