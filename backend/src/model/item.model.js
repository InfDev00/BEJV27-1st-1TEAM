class Item {
    constructor(row) {
        this.id = row.id;
        this.name = row.name;
        this.content = row.content;
        this.category = row.category;
        this.cost = row.cost;
        this.imgUrl = row.imgUrl;
        this.isPlaced = row.isPlaced == 1;
        this.eggExp = row.eggExp;
        this.isVisibility = row.category === "EGG"
            ? (row.eggExp ?? 0) > 100
            : true;
    }
}

module.exports = Item;