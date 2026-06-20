const fs = require("fs");
const path = require("path");

for (const file of ["documents.json", "chunks.json"]) {
  const filePath = path.join(process.cwd(), "data", file);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
}

console.log("Clean completed.");
