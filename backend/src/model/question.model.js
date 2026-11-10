class Question {
    constructor(row) {
        this.id = row.id;

        this.author = {
            id: row.userId,
            nickname: row.userNickname,
            imgUrl: row.profileImgUrl,
            level: row.exp / 100
        }

        this.title = row.title;
        this.content = row.content;

        this.viewCount = row.viewCount;
        this.likeCount = Number(row.likeCount ?? 0);
        this.answerCount = Number(row.answerCount ?? 0);
        this.isLiked = Number(row.isLiked ?? 0) === 1;

        this.isMVP = Number(row.isMVP) === 1;
        this.isBlocked = Number(row.isBlocked) === 1;
        this.imgUrl = row.imgUrl;

        this.createdAt = row.createdAt;
        this.updatedAt = row.updatedAt;
    }
}

module.exports = Question;
