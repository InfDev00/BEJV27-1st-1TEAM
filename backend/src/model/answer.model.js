const { toLevel } = require("../utils/util");

class Answer {
    constructor(row) {
        this.id = row.id;
        this.questionId = row.questionId;
        this.content = row.content;

        this.author = {
            id: row.userId,
            nickname: row.nickname,
            imgUrl: row.profileImgUrl,
            level: toLevel(row.exp)
        }

        this.isAccepted = row.isAccepted;

        this.createdAt = row.createdAt;
        this.updatedAt = row.updatedAt;
        // this.isUpdated = new Date(row.createdAt).getTime() !== new Date(row.updatedAt).getTime();
    }
}

module.exports = Answer;