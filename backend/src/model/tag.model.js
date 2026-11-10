const Machine = require("../model/machine");

class Tag {
    constructor(row) {
        this.id = row.id;
        this.name = row.name;
        this.machines = (row.machines ?? []).map(
            (machine) => new Machine(machine)
        );
    }
}

module.exports = Tag;