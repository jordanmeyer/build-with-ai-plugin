# Desktop course setup

Install Build with AI from the GitHub marketplace in Assignment 0. Open an empty `~/bwai` as a Local project. The first Setup invocation runs the installed plugin’s offline preparer using macOS Bash or the Bash included with Git for Windows. It creates four scoped workspaces, installs the bundled helper files, and writes a harmless outside.txt marker in bwai. It writes only inside bwai. The student edits the marker and opens bwai/setup as a new Local project. Setup verifies the effective profile before the one-time course GitHub sign-in. Windows 11 needs Git for Windows and a desktop client with native MXC support.

On macOS the agent uses the desktop app’s built-in browser to view the local build and save screenshots. Each workspace allows one exact HTTP origin on 127.0.0.1, including its port. Other origins are denied by default. Windows uses the pinned headless renderer.

## Course permissions

Open the activity folder as the primary Work Local project. Check the permission name in a fresh chat.

| Folder | Activity | Effective permission name |
| --- | --- | --- |
| bwai/setup | Tool installation, GitHub sign-in and the setup page | duke_bwai_setup |
| bwai/resume | Individual résumé, private records and Canvas ZIP | duke_bwai_resume |
| bwai/planning | Individual ideas and plan | duke_bwai_planning |
| bwai/team | Prototype, iteration and deployment of the team project | duke_bwai_team |

Each profile names the exact writable activity folder. Its launchers and settings are read-only. The setup workspace can also install the shared toolchain. Later workspaces read those tools and reuse the course GitHub sign-in. npm caches stay inside each workspace. The course permissions allow runtime reads, system temp writes, loopback previews and specific download and GitHub hosts. Public site verification uses the Pages workflow and the latest github-pages deployment on the GitHub API. Students open the site themselves.

These are student-selected defaults. A legacy sandbox setting, organization policy, separately configured connected tools, credentials, or a switch to another mode can affect the actual access. The shell profile cannot limit an authorized GitHub account to one repository. Use the course-only account and check its username and audience at every save. Use the setup workspace to sign out at the end of the course.

Before requesting GitHub device authorization, the sign-in helper checks file and network access, verifies a fresh in-app capture on Mac or captures a disposable local page with the Windows renderer. If any check fails, it stops and reports the diagnostic. The preview binds to 127.0.0.1. Both profiles permit local binding, which can also expose other local services. Students open the exact preview, external links and public Pages URL in their own browser. For an inconclusive permission check, retain the message and consult the instructor.

## Existing course folders

Keep existing course folders and their private records intact. For a pilot on a machine with an older bwai folder, close its chats and have the owner rename that folder as a backup before creating a fresh, empty bwai.
