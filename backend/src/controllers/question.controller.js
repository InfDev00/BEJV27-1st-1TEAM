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

const getAllPublishedQuestions = async (req, res) => {
    const questions = await questionService.getAllPublishedQuestions();
    res.status(200).json({ message: "공개된 질문 조회 성공", data: questions });
};

const getQuestionById = async (req, res) => {
    const { id } = req.params;
    const question = await questionService.getQuestionById(id);
    res.status(200).json({ message: "질문 조회 성공", data: question });
};

const getQuestionsByUserId = async (req, res) => {
    const { userId } = req.params;
    const questions = await questionService.getQuestionsByUserId(userId);
    res.status(200).json({ message: "사용자별 질문 조회 성공", data: questions });
};

const createQuestion = async (req, res) => {
    const question = req.body;
    const result = await questionService.createQuestion(question);
    res.status(201).json({ message: "질문 생성 성공", data: result });
};

const updateQuestion = async (req, res) => {
    const { id } = req.params;
    const question = req.body;
    const affectedRows = await questionService.updateQuestion(id, question);
    res.status(200).json({ message: "질문 수정 성공", data: { affectedRows } });
};

module.exports = {
    getAllQuestions
}