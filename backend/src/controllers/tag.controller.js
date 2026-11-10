const tagService = require("../services/tag.service");

const { setMsg } = require("../utils/util");

const getAll = async (req, res) => {
    const data = await tagService.findAll();
    setMsg(res, "태그 목록 조회 성공", data);
}

module.exports = {
    getAll
}