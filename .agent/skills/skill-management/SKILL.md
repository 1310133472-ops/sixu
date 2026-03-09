---
name: skill-management
description: Provides instructions on how to create, manage, and use skills in the .agent/skills directory. Use this when you need to extend the agent's capabilities.
---

# Skill Management

This skill documents how to manage the skills system in this workspace.

## Creating a New Skill
1. Create a new directory in `.agent/skills/`.
2. Name the directory clearly (kebab-case recommended).
3. Create a `SKILL.md` file in that directory.
4. Include frontmatter at the top of `SKILL.md`:
   ```markdown
   ---
   name: skill-name
   description: brief description of when to use this skill.
   ---
   ```
5. Add detailed instructions and patterns below the frontmatter.

## Skill Structure
- `.agent/skills/your-skill/SKILL.md` (Required)
- `.agent/skills/your-skill/scripts/` (Optional - for helper scripts)
- `.agent/skills/your-skill/examples/` (Optional - for reference code)
- `.agent/skills/your-skill/resources/` (Optional - for assets/templates)

## Best Practices
- **Focus**: Each skill should have a singular, well-defined purpose.
- **Discovery**: The `description` in frontmatter is critical for the agent to find the skill.
- **Independence**: Skills should ideally be self-contained.
