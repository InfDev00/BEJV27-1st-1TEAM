const ITEM_CATEGORY = Object.freeze({
    WALLPAPER: "WALLPAPER",
    FLOOR: "FLOOR",
    MACHINE: "MACHINE",
    EGG: "EGG",
    ADULT: "ADULT",
});

const ITEM_CATEGORY_LABEL = Object.freeze({
    [ITEM_CATEGORY.WALLPAPER]: "벽지",
    [ITEM_CATEGORY.FLOOR]: "바닥",
    [ITEM_CATEGORY.MACHINE]: "운동기구",
    [ITEM_CATEGORY.EGG]: "알",
    [ITEM_CATEGORY.ADULT]: "성충",
});

module.exports = { ITEM_CATEGORY, ITEM_CATEGORY_LABEL };
