import fs from "fs";

let content = fs.readFileSync("src/app/page.tsx", "utf-8");
content = content.replace(
  `          <span className="inline-block origin-[70%_70%] hover:rotate-12 transition-transform cursor-default" aria-hidden="true">\n            {"\\uD83D\\uDC4B"}\n          </span>\n        </h1>\n\n\n\n\n      {/* SECTION 1: Clean Hero */}`,
  `          <span className="inline-block origin-[70%_70%] hover:rotate-12 transition-transform cursor-default" aria-hidden="true">\n            {"\\uD83D\\uDC4B"}\n          </span>\n        </h1>\n      </div>\n\n      {/* SECTION 1: Clean Hero */}`
);

fs.writeFileSync("src/app/page.tsx", content, "utf-8");
console.log("Restored closing div in page.tsx");
