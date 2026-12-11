# Desktop course starter

Build both downloads with `python3 scripts/package_desktop_starters.py /path/to/output` from the plugin checkout. Each ZIP includes a start page and the local course plugin. Use the starter matching the student’s computer. On macOS the helper uses Apple Git. Windows 11 needs Git for Windows and support for the native MXC sandbox.

**Pilot status.** On macOS, the course permissions block the pinned Chromium renderer from registering its Mach service. The preview check stops setup before GitHub authorization. The Windows 11 starter is available for end-to-end testing.

## What the starter selects

The student extracts bwai directly into their home folder, moves the harmless outside test folder beside it, and opens the workspace for the activity as the primary Work Local project. The local marketplace contains all seven skills. Fresh chats should show the following selections.

| Folder | Activity | Effective permission name |
| --- | --- | --- |
| bwai/setup | Tool installation, GitHub sign-in and the setup page | duke_bwai_setup |
| bwai/resume | Individual résumé, private records and Canvas ZIP | duke_bwai_resume |
| bwai/planning | Individual ideas and plan | duke_bwai_planning |
| bwai/team | Prototype, iteration and deployment of the team project | duke_bwai_team |

Each profile names the exact writable activity folder. Its launchers and settings are read-only. The setup workspace can also install the shared toolchain. Later workspaces read those tools and reuse the course GitHub sign-in. npm caches stay inside each workspace. The course permissions allow runtime reads, system temp writes, loopback previews and specific download and GitHub hosts. Public site verification uses the Pages workflow and the latest github-pages deployment on the GitHub API. Students open the site themselves.

These are student-selected defaults. A legacy sandbox setting, organization policy, separately configured connected tools, credentials, or a switch to another mode can affect the actual access. The shell profile cannot limit an authorized GitHub account to one repository. Use the course-only account and check its username and audience at every save. Use the setup workspace to sign out at the end of the course.

Before requesting GitHub device authorization, the sign-in helper checks file and network access, opens a disposable localhost page with the pinned renderer and captures a screenshot. If any check fails, it stops and reports the diagnostic. The preview binds to 127.0.0.1. Both profiles permit local binding, which can also expose other local services. Students open the exact preview, external links and public Pages URL in their own browser. For an inconclusive permission check, retain the message and consult the instructor.

## Existing course folders

Keep a backup of the old bwai folder before extracting the new starter. Start the new setup workspace with the same course account. Move existing Git checkouts intact into the workspace for that activity, preserving their .git directories and visibility. Move the individual résumé’s private records into the résumé workspace’s private directory alongside its checkout. Keep originals outside the checkout. Inspect any existing local settings or hooks with the instructor before opening imported work. Resume the project through its workspace launcher and review its destination and audience before saving.
