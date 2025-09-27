# Pranalyze

This is a NextJS application, "Pranalyze," built in Firebase Studio. It uses AI to analyze yoga poses.

To get started, take a look at the different pages in `src/app/(app)/`.

---

## Git Repository Setup

To set up a Git repository for this project and push it to a remote service like GitHub, follow these steps in your terminal.

### 1. Initialize a Git Repository

If you haven't already, initialize a Git repository in your project's root directory. This creates a new `.git` subdirectory.

```bash
git init -b main
```

### 2. Add and Commit Your Files

Stage all the current project files and create your first commit.

```bash
git add .
git commit -m "Initial commit"
```

### 3. Connect to a Remote Repository

Create a new repository on a service like GitHub. After creating it, GitHub will provide you with a remote URL. Use that URL in the following command to link your local repository to the remote one.

Replace `<REMOTE_URL>` with the URL from your repository provider.

```bash
git remote add origin <REMOTE_URL>
```

To verify that the remote has been added, you can run:
```bash
git remote -v
```

### 4. Push Your Code

Push your `main` branch to the remote repository. The `-u` flag sets the remote branch as the default upstream branch, so you can simply use `git push` for future pushes.

```bash
git push -u origin main
```

Your code is now saved on the remote repository!
