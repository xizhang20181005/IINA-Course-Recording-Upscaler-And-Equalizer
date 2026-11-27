# Project Overview
TypeScript and HTML IINA plugin

## Commands
- build: "npm run build"
- build package: "npm run package"
- clean: "npm run clean"

## Project Structure
- ./src contains all TypeScript source files.
- ./ui contains all HTML files.
- ./dist contains all transpiled JavaScript files.
- ./node_modules contains all Node.js packages.
- LICENSE contains the license of the project.
- requirements.md contains global requirements of the projects.
- requirements_local.md contains local requirements of the projects.
- README.md contains instructions for the user.
- AGENTS.md contains global rules for agents.
- AGENTS_LOCAL.md contains local rules for agents.
- TODO.md contains the task logs.
- .gitignore contains files not to be included in the repository.
- all other files are placed at root.

## Conventions
- AGENTS.md, AGENTS_LOCAL.md, requirements_local.md, and LICENSE are reserved for the developer. Do not modify it.
- AGENTS_LOCAL.md and requirements_local.md are kept at local repository. Do not commit them.
- TODO.md is the task log. Do not delete from it.
- append all completed and outstanding tasks to TODO.md, including agent name and version, and current date in yyyy-mm-dd and time hh:mm:ss in 24 hours format with time zone
- update README.md when new features, how-to, installation, and build instructions should be known by the user
- update .gitignore when new files should not be included in the repository