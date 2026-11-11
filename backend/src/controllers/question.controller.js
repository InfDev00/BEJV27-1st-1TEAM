const questionService = require("../services/question.service");
const SORT_STATE = require("../constants/sortState");
const { getPaging, setMsg } = require("../utils/util");

const getQuestionById = async (req, res) => {
    const { id } = req.params; // id = 질문번호
    const userId = req.user?.id ?? 0; // 비로그인이면 0

    const question = await questionService.getQuestionById(id, userId);
    res.status(200).json(
        {
            message: "질문 조회 성공",
            data: question
        }
    );
};
const getQuestionByTitle = async (req, res) => {
    const title = String(req.query.title ?? "").trim();

    if (!title) {
        return res.status(400).json({
            message: "검색어를 입력해주세요."
        });
    }

    const { page, size } = getPaging(req.query);

    const userId = req.query.userId
        ? Number(req.query.userId)
        : 0;

    const myId = req.user?.id ?? 0;

    const sort = Object.values(SORT_STATE).includes(req.query.sort)
        ? req.query.sort
        : SORT_STATE.LATEST;

    const mvpOnly =
        req.query.mvp === "true" ||
        req.query.mvp === "1";

    const status = ["solved", "unsolved"].includes(req.query.status)
        ? req.query.status
        : "all";

    const { data, pagination } =
        await questionService.getAllQuestions(
            page,
            size,
            userId,
            myId,
            sort,
            mvpOnly,
            status,
            title
        );

    return res.status(200).json({
        message: "질문 검색 성공",
        data,
        pagination
    });
};


// userId·sort 형식 검증은 validateQuestionQuery 에서 처리
const getAllQuestions = async (req, res) => {
    const { page, size } = getPaging(req.query);

    const userId = req.query.userId
        ? Number(req.query.userId)
        : 0;

        const sort = Object.values(SORT_STATE).includes(req.query.sort)
        ? req.query.sort
        : SORT_STATE.LATEST;

    const mvpOnly =
        req.query.mvp === "true" ||
        req.query.mvp === "1";

    const status = ["solved", "unsolved"].includes(req.query.status) ? req.query.status : "all";

    const myId = req.user?.id ?? 0;

    const { data, pagination } =
        await questionService.getAllQuestions(
            page, size, userId, myId, sort, mvpOnly, status, ""
        );

    res.status(200).json({
        message: "공개된 질문 조회 성공",
        data,
        pagination
    });
};

const getAllQuestionsByMVP = async (req, res) => {
    const { page, size } = getPaging(req.query);
    const { data, pagination } = await questionService.getAllQuestionsByMVP(page, size);

    setMsg(res.status(200), "MVP 목록 조회 성공", data, pagination);
}



const createQuestion = async (req, res) => {
    const { title, content, imgUrl, tagId, machineId } = req.body;
    const userId = req.user.id;

    const result = await questionService.create({ userId, title, content, imgUrl, tagId,machineId });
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
    const updated = await questionService.updateQuestionById(id, question);
    res.status(200).json(
        {
            message: "질문 수정 성공",
            data: updated
        }
    );
};

const deleteQuestionById = async (req, res) => {
    const { id } = req.params;
    const deleted = await questionService.deleteQuestionById(id);
    res.status(200).json(
        {
            message: "질문 삭제 성공",
            data: deleted
        }
    );
};

const createLike = async (req, res) => {
    const question = await questionService.createLike(req.user.id, req.params.id);
    setMsg(res.status(201), "질문 좋아요 성공", question);
};

const deleteLike = async (req, res) => {
    const question = await questionService.deleteLike(req.user.id, req.params.id);
    setMsg(res, "질문 좋아요 취소 성공", question);
};

module.exports = {
    getAllQuestions,
    getQuestionById,
    getQuestionByTitle,
    getAllQuestionsByMVP,
    createQuestion,
    updateQuestionById,
    deleteQuestionById,
    createLike,
    deleteLike
}