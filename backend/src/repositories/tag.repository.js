const pool = require("../config/db");

exports.findAll = async () => {
    const sql = `
        SELECT 
            T.id AS tagId,
            T.name AS tagName,
            M.id AS machineId,
            M.name AS machineName,
            M.content,
            M.imgUrl
        FROM Tag T
        LEFT JOIN TagMachine TM ON TM.tagId = T.id
        LEFT JOIN Machine M ON M.id = TM.MachineId
        ORDER BY T.id
    `;
    const [rows] = await pool.query(sql);
    return rows;
}