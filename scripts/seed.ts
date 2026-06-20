import { writeJson } from "../packages/shared/src/storage";

writeJson("documents.json", []);
writeJson("chunks.json", []);

console.log("Seed completed.");
