# Git & GitHub Workflow Guide (Genuine Execution Steps)

This guide gives you the exact commands to perform genuine Git & GitHub activities for your Software Engineering Sessional assignment **without fabricating any history**.

---

## 1. Connect This Local Repo to a New GitHub Repository

1. Create a **new empty repository** on GitHub (for example: `hms-simplified-desktop`). Do **not** initialize it with a README or `.gitignore` on GitHub.
2. Push your local `main` branch:

```bash
cd /Users/rakibsarkar11/Desktop/HMS_Simplified_Software
git remote add origin https://github.com/<YOUR_USERNAME>/hms-simplified-desktop.git
git push -u origin main
```

Once pushed, open the **Actions** tab on GitHub to verify `.github/workflows/ci.yml` runs `npm ci`, `npm run lint`, `npm run test:coverage`, and `npm run build` automatically.

---

## 2. Create Feature Branch #1 & Open an Accepted Pull Request

```bash
git checkout -b feat/patient-search-placeholder
```

Make a small, clean improvement (for example, refine a UI label in `src/components/PatientsManager.tsx`), run tests, commit, and push:

```bash
npm run test
git add src/components/PatientsManager.tsx
git commit -m "feat(patients): clarify search placeholder text"
git push -u origin feat/patient-search-placeholder
```

On GitHub:
1. Open a **Pull Request** from `feat/patient-search-placeholder` → `main`.
2. Wait for **GitHub Actions CI** to pass (`build-and-test` green check).
3. Perform a **PR Review** (checklist below) and click **Merge pull request**.
4. Sync locally:
```bash
git checkout main
git pull origin main
```

---

## 3. Create Feature Branch #2 & Demonstrate a Rejected / Revised PR

```bash
git checkout -b feat/billing-discount-guard
```

1. Introduce an intentional minor flaw first (e.g., omit the `npm test` check or use a magic number/unclear label in a helper comment), push, and open a Pull Request on GitHub.
2. In the GitHub PR **Files changed** tab, submit a review requesting changes (or close it as rejected and open a revised PR):
   - *"Review comment: Please extract or document the fee validation logic and ensure unit tests cover negative values."*
3. Fix the code on the branch, push a follow-up commit (`fix(billing): handle negative discount edge case`), verify CI passes, and either **Request re-review & Merge** (Revised PR) or **Close** the flawed PR and reference it in your report!

---

## 4. Create & Resolve a Genuine Merge Conflict

To practice a real merge conflict safely on a separate branch:

```bash
# Branch A modifies line 1 of README or a heading
git checkout main
git checkout -b feat/conflict-branch-a
# Edit the subtitle line in src/app/dashboard/page.tsx (e.g., "Hospital Management Overview")
git add src/app/dashboard/page.tsx
git commit -m "docs(dashboard): update subtitle wording A"
git push -u origin feat/conflict-branch-a
# Merge feat/conflict-branch-a into main on GitHub, then pull main locally:
git checkout main
git pull origin main

# Branch B (created BEFORE merging Branch A, or editing the exact same line)
git checkout -b feat/conflict-branch-b HEAD~1
# Edit the exact same subtitle line in src/app/dashboard/page.tsx (e.g., "Daily Operations Overview")
git add src/app/dashboard/page.tsx
git commit -m "docs(dashboard): update subtitle wording B"
```

Now merge `main` into `feat/conflict-branch-b` to trigger a genuine conflict:

```bash
git merge main
```

Git will pause with `CONFLICT (content): Merge conflict in src/app/dashboard/page.tsx`.
1. Open `src/app/dashboard/page.tsx` and look for `<<<<<<<`, `=======`, `>>>>>>>`.
2. Keep the agreed final line, remove the conflict markers, and test:
```bash
npm run lint && npm test && npm run build
git add src/app/dashboard/page.tsx
git commit -m "chore: resolve merge conflict in dashboard subtitle"
git push -u origin feat/conflict-branch-b
```
3. Open and merge the PR on GitHub, and take screenshots of the PRs, CI green checks, and conflict resolution commit for your assignment submission.

---

## 5. PR Review Checklist (For Your Course Submission)
- [ ] Does the PR stay focused on one module/feature?
- [ ] Did `npm run lint` and `npm run test:coverage` pass in GitHub Actions?
- [ ] Are function and variable names simple and readable?
- [ ] Are database queries parameterized (`?`) to prevent SQL injection?
- [ ] No unintended edits to `/HMS` original files or `database/*.db` committed?
