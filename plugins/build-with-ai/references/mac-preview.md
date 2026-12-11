# Mac course preview

Start `course serve` once in the workspace in a background terminal. Wait for its ready message. Keep that session through review and design comparisons, then stop that process. If the port is occupied and you cannot confirm your existing course server, stop and report it. Use only the exact local links printed by the helper. The student opens external evidence, GitHub and Canvas personally.

For Assignment 0, open the server’s sign-in preview in the in-app browser, confirm “Course preview is ready”, set a 1280 × 800 viewport, and save a viewport screenshot to the exact setup.jpg path it prints. Reset the viewport. The single course GitHub sign-in can now proceed.

After `course preview <project>` or `course check <project>`, use the printed desktop URL for all captures. Each build has its own URL, capture folder and ID.

1. Open the desktop URL in the in-app browser. Check the expected content, images, fonts and internal links. At 1280 × 800 and 390 × 844, check for a blank page or horizontal overflow, failed assets, console errors and blocked external resources. Fix problems and build a fresh preview before capturing.
2. Capture the full page at each size as desktop.jpg and mobile.jpg. At 1200 × 630 capture just the viewport as card.jpg. Reset the viewport even on failure. The browser returns JPEG bytes. Write each byte array directly to its filename in the capture folder, using the browser runtime’s file writer. Capture the page itself; the separate phone link is for interactive review by the student.
3. Run `course capture <project> <preview-ID>`. This converts the three images to PNG, stages them and records the checked version. Hand the student the desktop and phone links only after this succeeds. Keep earlier links for the redesign comparison. If the build, files or server change during capture, repeat with the current preview.

The in-app browser's viewport capability sets and resets the dimensions. For each capture use the tab screenshot API with fullPage set as above, then write the returned bytes with Node’s fs.writeFile. Browser downloads and screen recording are unnecessary. If the origin is denied, check the selected workspace and helper URL before proceeding.
