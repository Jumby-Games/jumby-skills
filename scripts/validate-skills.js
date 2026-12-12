import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isMap, parseDocument } from "yaml";

const defaultSkillsDir = fileURLToPath(new URL("../skills/", import.meta.url));
const skillName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateSkill(directory, source) {
  const match = /^---\r?\n([\s\S]*?)^---[ \t]*(?:\r?\n|$)/m.exec(source);
  if (!match || match.index !== 0) {
    return ["expected YAML frontmatter at the start of SKILL.md"];
  }

  const document = parseDocument(match[1]);
  if (document.errors.length || document.warnings.length) {
    return [...document.errors, ...document.warnings].map(({ message }) => message);
  }
  if (!isMap(document.contents)) {
    return ["frontmatter must be a YAML mapping"];
  }

  const errors = [];
  const name = document.get("name");
  const description = document.get("description");
  if (typeof name !== "string" || name.length > 64 || !skillName.test(name)) {
    errors.push("name must be 1–64 lowercase letters, digits, or single hyphen separators");
  } else if (name !== directory) {
    errors.push(`name "${name}" must match directory "${directory}"`);
  }
  if (typeof description !== "string" || !description.trim() || [...description].length > 1024) {
    errors.push("description must be a nonempty string of at most 1024 characters");
  }
  if (!source.slice(match[0].length).trim()) {
    errors.push("expected Markdown instructions after the frontmatter");
  }
  return errors;
}

export async function validateSkills(skillsDir = defaultSkillsDir) {
  const entries = await readdir(skillsDir, { withFileTypes: true });
  const errors = [];
  let count = 0;
  if (entries.length === 0) {
    errors.push("skills/: expected at least one skill directory");
  }
  for (const entry of entries) {
    const path = `skills/${entry.name}`;
    if (!entry.isDirectory()) {
      errors.push(`${path}: expected a skill directory`);
      continue;
    }
    const files = await readdir(resolve(skillsDir, entry.name), { withFileTypes: true });
    if (!files.some((file) => file.name === "SKILL.md" && file.isFile())) {
      errors.push(`${path}: missing SKILL.md file`);
      continue;
    }
    const source = await readFile(resolve(skillsDir, entry.name, "SKILL.md"), "utf8");
    errors.push(...validateSkill(entry.name, source).map((error) => `${path}/SKILL.md: ${error}`));
    count++;
  }
  return { count, errors };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const { count, errors } = await validateSkills();
    if (errors.length) {
      console.error(errors.join("\n"));
      process.exitCode = 1;
    } else {
      console.log(`Validated ${count} skills.`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
