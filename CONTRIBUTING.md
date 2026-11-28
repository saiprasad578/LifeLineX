# Contributing to LifeLineX

Thank you for your interest in contributing to **LifeLineX**! ❤️

LifeLineX is an SOS Emergency Response Platform built with the MERN stack, featuring a React dashboard and an Express/MongoDB API for managing emergency operations.

We welcome contributions of all kinds, including bug fixes, feature improvements, UI enhancements, and documentation updates.

This guide will help you set up the project, make changes, and submit your first pull request.

## Table of Contents

- [Getting Started](#getting-started)
- [Project Setup](#project-setup)
- [Choosing an Issue](#choosing-an-issue)
- [Development Guidelines](#development-guidelines)
- [Branch and Commit Guidelines](#branch-and-commit-guidelines)
- [Testing Your Changes](#testing-your-changes)
- [Submitting a Pull Request](#submitting-a-pull-request)
- [Keeping Your Fork Updated](#keeping-your-fork-updated)
- [Updating Your Pull Request](#updating-your-pull-request)
- [Security and Privacy](#security-and-privacy)
- [Community Guidelines](#community-guidelines)

## Getting Started

Before contributing, make sure you have the following installed:

- [Node.js](https://nodejs.org/) 18 or later
- [MongoDB](https://www.mongodb.com/) 6 or later
- [Git](https://git-scm.com/)
- A code editor such as [Visual Studio Code](https://code.visualstudio.com/)

You can use a local MongoDB installation or MongoDB Atlas.

## Project Setup

### 1. Fork the Repository

Visit the [LifeLineX repository](https://github.com/sunny04s/LifeLineX) and click the **Fork** button to create a copy under your GitHub account.

### 2. Clone Your Fork

Open your terminal and run:

```bash
git clone https://github.com/<your-username>/LifeLineX.git
cd LifeLineX
```

Replace `<your-username>` with your GitHub username.

### 3. Configure Git Remotes

Add the original repository as the `upstream` remote:

```bash
git remote add upstream https://github.com/sunny04s/LifeLineX.git
```

Check your remotes:

```bash
git remote -v
```

You should see:

- `origin` pointing to your fork
- `upstream` pointing to the original repository

### 4. Set Up the Backend

Navigate to the server directory:

```bash
cd server
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Configure the required environment variables in `server/.env`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Use your own MongoDB connection string and a secure JWT secret.

Start the backend development server:

```bash
npm run dev
```

The API should be available at:

```text
http://localhost:5000
```

### 5. Set Up the Frontend

Open a new terminal from the project root:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

You can now explore LifeLineX locally.

## Choosing an Issue

Before starting work:

- Check the existing issues to find something that needs attention.
- Choose an issue that matches your skills and interests.
- Request assignment from the maintainer if required.
- Wait for confirmation before working on an issue that requires assignment.
- Discuss your proposed approach if the requirements are unclear.

For new features or significant changes, open an issue first to discuss the idea.

Please avoid duplicate work and ensure your contribution aligns with the project's scope.

## Development Guidelines

When making changes:

- Follow the existing project structure and coding conventions.
- Keep changes focused on the issue you are addressing.
- Write readable, maintainable, and consistent code.
- Avoid introducing unnecessary dependencies.
- Handle errors and edge cases appropriately.
- Update documentation when your changes affect setup or usage.
- Avoid unrelated formatting or refactoring changes.

For frontend changes, ensure the interface remains usable across different screen sizes.

For backend changes, consider input validation, error handling, authentication, and data consistency.

## Branch and Commit Guidelines

Create a separate branch for each contribution.

Use descriptive branch names with a suitable prefix:

```text
docs/description
feat/description
fix/description
refactor/description
style/description
```

Examples:

```bash
git checkout -b docs/contributing-guidelines
git checkout -b fix/login-validation
git checkout -b feat/incident-reporting
```

### Commit Messages

Write clear commit messages that describe the purpose of your changes.

We recommend the following format:

```text
type: short description
```

Common types include:

| Type | Description |
|---|---|
| `feat` | A new feature |
| `fix` | A bug fix |
| `docs` | Documentation changes |
| `style` | Styling or formatting changes |
| `refactor` | Code restructuring without changing behavior |
| `test` | Adding or updating tests |
| `chore` | Maintenance tasks |

Examples:

```bash
git commit -m "docs: add contribution guidelines"
git commit -m "fix: improve login validation"
git commit -m "feat: add incident reporting module"
```

Keep commit messages concise and meaningful.

## Testing Your Changes

Before submitting your pull request:

- Make sure the application starts successfully.
- Verify that your changes work as intended.
- Test relevant functionality and edge cases.
- Check for unexpected errors in the browser console or terminal.
- Run existing tests or checks relevant to your changes.

For documentation-only contributions, review the instructions for accuracy and consistency with the project README.

If a test cannot be performed, mention the reason in your pull request.

## Submitting a Pull Request

Follow these steps to submit your contribution.

### 1. Create a New Branch

From the project root, create a branch for your changes:

```bash
git checkout -b docs/contributing-guidelines
```

Use a descriptive branch name that reflects your contribution.

### 2. Make and Review Your Changes

Make the required changes and review them before committing:

```bash
git status
git diff
```

For documentation changes, ensure the Markdown formatting and instructions are correct.

### 3. Stage Your Changes

Stage the relevant files:

```bash
git add CONTRIBUTING.md
```

If you changed multiple files, stage only the files relevant to your contribution.

Alternatively, stage all changes after reviewing them:

```bash
git add .
```

### 4. Commit Your Changes

Create a meaningful commit:

```bash
git commit -m "docs: add contribution guidelines"
```

### 5. Push Your Branch

Push your branch to your fork:

```bash
git push -u origin docs/contributing-guidelines
```

### 6. Open a Pull Request

After pushing your branch:

1. Visit your fork on GitHub.
2. Click **Compare & pull request**.
3. Ensure the base repository is `sunny04s/LifeLineX`.
4. Select the appropriate base branch.
5. Add a clear title and description.
6. Link the issue your contribution addresses.
7. Submit your pull request.

### Pull Request Checklist

Before submitting, make sure:

- [ ] The changes address the intended issue.
- [ ] The contribution is focused and does not include unrelated changes.
- [ ] The code or documentation has been reviewed.
- [ ] Relevant tests have been performed.
- [ ] No secrets or environment files are included.
- [ ] The pull request description explains the changes.
- [ ] The related issue is linked.

If your pull request resolves an issue, include the following in its description:

```text
Closes #ISSUE_NUMBER
```

Replace `ISSUE_NUMBER` with the relevant issue number.

## Keeping Your Fork Updated

Before starting a new contribution, synchronize your fork with the latest changes from the original repository.

First, switch to the default branch:

```bash
git checkout main
```

Fetch the latest changes from the original repository:

```bash
git fetch upstream
```

Merge the upstream changes into your local branch:

```bash
git merge upstream/main
```

Push the updated branch to your fork:

```bash
git push origin main
```

If the repository uses a different default branch, replace `main` with the correct branch name.

## Updating Your Pull Request

If changes are requested during review, make the updates on the same branch.

Check your current branch:

```bash
git branch
```

Make the requested changes, then stage and commit them:

```bash
git add .
git commit -m "docs: address pull request feedback"
```

Push the changes:

```bash
git push
```

Your existing pull request will automatically update with the new commits.

## Security and Privacy

LifeLineX is an emergency-response-related project, so security and privacy are important.

Please follow these precautions:

- Never commit API keys, passwords, tokens, or private environment files.
- Do not use real personal, medical, or location data in examples or test files.
- Validate user input and handle sensitive data carefully.
- Report security vulnerabilities privately to the repository maintainer instead of disclosing them publicly.

LifeLineX is a development project and should not be used for real emergency dispatch without appropriate security, privacy, and operational validation.

## Community Guidelines

We want LifeLineX to remain a welcoming and collaborative environment.

- Be respectful and constructive.
- Keep discussions relevant to the project.
- Be open to feedback and suggestions.
- Give credit where it is due.
- Help other contributors when possible.

## Thank You!

Every contribution helps improve LifeLineX, whether it is a small documentation improvement or a major feature.

Thank you for taking the time to contribute and make LifeLineX better! 🚀
