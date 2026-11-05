class User {
    constructor(row) {
        this.id = row.id;
        this.email = row.email;
        this.nickname = row.nickname;
        this.role = row.role;
        this.state = row.state;
        this.exp = row.exp;
        this.money = row.money;
    }
}

module.exports = User;
