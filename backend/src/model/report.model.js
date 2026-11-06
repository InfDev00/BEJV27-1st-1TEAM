class Report {
    constructor(row) {
        this.reportUserId = row.reportUserId;
        this.reportUserName = row.reportUserName;
        this.reportedUserId = row.reportedUserId;
        this.reportedUserName = row.reportedUserName;
        this.type = row.targetType;
        this.targetId = row.targetId;
        this.targetContent = row.targetContent;
    }
}

module.exports = Report;