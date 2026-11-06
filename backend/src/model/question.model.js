class Question {
    constructor(row) {
        this.id = row.id;
        this.userId = row.userId;
        this.title = row.title;
        this.content = row.content;
        this.viewCount = row.viewCount;
        this.isMVP = row.isMVP;
        this.isBlocked = row.isBlocked;
        this.isDrafted = row.isDrafted;
        this.imgUrl = row.imgUrl;
        this.createdAt = row.createdAt;
        this.updatedAt = row.updatedAt;
    }
}

module.exports = Question;
