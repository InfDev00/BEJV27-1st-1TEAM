class Answer {
    constructor(row) {
        this.id = row.id;
        this.userId = row.userId;
        this.questionId = row.questionId;
        this.content = row.content;
        this.isAccepted = row.isAccepted;
        this.createdAt = row.createdAt;
        this.updatedAt = row.updatedAt;
        this.isUpdated = new Date(row.createdAt).getTime() !== new Date(row.updatedAt).getTime();
    }
}

module.exports = Answer;