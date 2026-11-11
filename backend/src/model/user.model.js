const EXP_PER_LEVEL = 100;

class User {
    constructor(row) {
        this.id = row.id;
        this.email = row.email;
        this.nickname = row.nickname;
        this.role = row.role;
        this.state = row.state;
        this.exp = row.exp;
        this.money = row.money;
        this.level = Math.floor((row.exp ?? 0) / EXP_PER_LEVEL) + 1; // 0~99 → Lv.1
        this.imgUrl = row.imgUrl ?? null; // 장착한 알이 없으면 null → FE가 기본 이미지 표시
    }
}

module.exports = User;