const { ITEM_CATEGORY, ITEM_CATEGORY_LABEL } = require("../constants/itemCategory");

class Item {
    constructor(row) {
        this.id = row.id;
        this.name = row.name;
        this.content = row.content;
        this.category = row.category;
        this.categoryLabel = ITEM_CATEGORY_LABEL[row.category];
        this.cost = row.cost;
        this.imgUrl = row.imgUrl;
        this.isPlaced = row.isPlaced == 1;
        this.eggExp = row.eggExp;
        this.isVisibility = row.category === ITEM_CATEGORY.EGG
            ? (row.eggExp ?? 0) > 100
            : true;
    }
}

module.exports = Item;