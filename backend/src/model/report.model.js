class Report {
    constructor(row) {
        this.id = row.id;
        this.isSolved = row.isSolved === 1;
        this.createdAt = row.createdAt;
        // 목록 조회(JOIN)는 reportUserId, 단건 행은 userId
        this.reportUserId = row.reportUserId ?? row.userId;
        this.reportUserName = row.reportUserName;
        this.reportedUserId = row.reportedUserId;
        this.reportedUserName = row.reportedUserName;
        this.type = row.targetType;
        this.targetId = row.targetId;
        this.questionId = row.questionId ?? null;
        this.targetContent = row.targetContent;
    }
}

module.exports = Report;