import fs from "fs";

let content = fs.readFileSync("src/app/page.tsx", "utf-8");

// Fix line 451
content = content.replace(
  `{activeRescuePlan.progress}% complete Â· {activeRescuePlan.meals.filter((m) => m.status === "completed").length} of {activeRescuePlan.meals.length} meals cooked. Projected to prevent`,
  `{activeRescuePlan.progress}% complete · {activeRescuePlan.meals.filter((m) => m.status === "completed").length} of {activeRescuePlan.meals.length} meals cooked. Projected to prevent ₹{activeRescuePlan.potentialSavingsINR} waste.`
);

// Fix unclosed JSX comments: any line starting with whitespace and `{/*` that doesn't end with `*/}`
const lines = content.split(/\r?\n/);
for (let i = 0; i < lines.length; i++) {
  const trimmed = lines[i].trim();
  if (trimmed.startsWith("{/*") && !trimmed.endsWith("*/}")) {
    lines[i] = "      {/* Section Divider */}";
  }
}

fs.writeFileSync("src/app/page.tsx", lines.join("\n"), "utf-8");
console.log("Fixed all unclosed JSX comments in src/app/page.tsx");
