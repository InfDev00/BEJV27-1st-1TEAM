// Repository
const tagRepository = require("../repositories/tag.repository");

// Model
const Tag = require("../model/tag.model");

exports.findAll = async () => {
    const rows = await tagRepository.findAll();
    const tags = new Map();

    for (const row of rows) {
        // 우선, tagId를 값으로 넣기 
        if (!tags.has(row.tagId)) {
            tags.set(row.tagId, {
                id: row.tagId,
                name: row.tagName,
                machines: []
            });
        }

        if (!row.machineId !== null) {
            tags.get(row.tagId).machines.push({
                id: row.machineId,
                name: row.machineName,
                content: row.content,
                imgUrl: row.imgUrl
            });
        }
    }

    return [...tags.values()].map((tag) => new Tag(tag));
}