const { toLevel } = require("../utils/util");

class Question {
    constructor(row) {
        this.id = row.id;

        this.author = {
            id: row.userId,
            nickname: row.userNickname,
            imgUrl: row.profileImgUrl,
            level: toLevel(row.exp)
        }

        this.title = row.title;
        this.content = row.content;

        this.tagId = row.tagId ?? null;
        this.machineId = row.machineId ?? null;
        this.tagName = row.tagName ?? null;
        this.machineName = row.machineName ?? null;

        this.viewCount = row.viewCount;
        this.likeCount = row.likeCount;
        this.answerCount = row.answerCount;
        this.isLiked = row.isLiked == 1;

        this.isMVP = row.isMVP == 1;
        this.isBlocked = row.isBlocked == 1;
        this.imgUrl = row.imgUrl;

        this.createdAt = row.createdAt;
        this.updatedAt = row.updatedAt;

        this.solved = row.solved === 1;
    }
}

module.exports = Question;
