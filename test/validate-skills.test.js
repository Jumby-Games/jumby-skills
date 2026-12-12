import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { validateSkill, validateSkills } from "../scripts/validate-skills.js";

function skill(frontmatter, body = "# Instructions") {
  return `---\n${frontmatter}\n---\n${body}\n`;
}

const valid = "name: sample-skill\ndescription: Example instructions.";

test("accepts valid YAML, a matching name, and Markdown instructions", () => {
  const source = skill("name: sample-skill\ndescription: >-\n  Example: instructions.");
  assert.deepEqual(validateSkill("sample-skill", source.replaceAll("\n", "\r\n")), []);
});

test("rejects missing or malformed frontmatter and duplicate keys", () => {
  assert.match(validateSkill("sample-skill", `# Intro\n${skill(valid)}`)[0], /at the start/);
  assert.match(validateSkill("sample-skill", skill("name: ["))[0], /flow sequence/i);
  assert.match(validateSkill("sample-skill", skill(`${valid}\nname: duplicate`))[0], /unique/i);
});

test("rejects invalid metadata and a missing Markdown body", () => {
  assert.match(validateSkill("different-skill", skill(valid))[0], /match directory/);
  assert.match(validateSkill("sample--skill", skill(valid.replace("sample-skill", "sample--skill")))[0], /name must be/);
  for (const description of ["", "false", '""', "a".repeat(1025)]) {
    assert.match(validateSkill("sample-skill", skill(`name: sample-skill\ndescription: ${description}`))[0], /description must be/);
  }
  assert.match(validateSkill("sample-skill", skill(valid, ""))[0], /Markdown instructions/);
});

test("rejects an empty catalog, loose files, and directories without SKILL.md", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "jumby-skills-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  assert.deepEqual((await validateSkills(root)).errors, [
    "skills/: expected at least one skill directory",
  ]);

  await mkdir(join(root, "broken-skill"));
  await mkdir(join(root, "sample-skill"));
  await writeFile(join(root, "sample-skill", "SKILL.md"), skill(valid));
  await writeFile(join(root, "loose.md"), "# Not in a skill directory");
  const { count, errors } = await validateSkills(root);
  assert.equal(count, 1);
  assert.deepEqual(errors.sort(), [
    "skills/broken-skill: missing SKILL.md file",
    "skills/loose.md: expected a skill directory",
  ]);
});
