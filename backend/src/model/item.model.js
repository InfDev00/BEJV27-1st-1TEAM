class Item {
    constructor(row) {
        this.id = row.id;
        this.name = row.name;
        this.content = row.content;
        this.category = row.category;
        this.cost = row.cost;
        this.imgUrl = row.imgUrl;
    }
}

module.exports = Item;