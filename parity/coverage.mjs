import { readFileSync } from "node:fs";

const { rows } = JSON.parse(readFileSync("parity/ledger.json", "utf8"));
const byStatus = rows.reduce((acc, row) => {
    acc[row.status] = (acc[row.status] ?? 0) + 1;
    return acc;
}, {});
const verified = (byStatus.pass ?? 0) + (byStatus.conflict ?? 0);
const rate = ((verified / rows.length) * 100).toFixed(1);

for (const row of rows.filter((r) => r.status === "unverifiable")) {
    console.log(`unverifiable: ${row.component}/${row.part} - ${row.note}`);
}
console.log(
    `cobertura ${rate}% (${verified}/${rows.length}) ${JSON.stringify(byStatus)}`,
);
