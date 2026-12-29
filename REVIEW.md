# V29 design review

Review screenshots are in review/. V28 measurements in evidence/ predate the redesign.

The MotionSites 3D gallery and the Neural Studio Scroll, Card Tunnel, Orbit Sphere, Lunar Carousel and Ringed Planet Flight entries informed the scroll transitions, orbit layers and alternating service imagery. The 10 chapter sculptures are original Blender renders. No gallery code or artwork was imported.

The existing ten planet mappings, fourteen service entries, input constraints, original intro files, Render settings and Worker are retained. The contact endpoint uses a same-origin Worker and Resend, with no database in this project. No production sends, DNS changes or deployments were made.

Production checks used Linux Chromium, emulated touch and viewport sizes of 360, 390, 430, 768, 1024, 1440 and 1920 pixels. Additional checks used 1366 pixels. The tests cover motion fallback, reduced motion, direct service links, responsive layouts, navigation, intro, form validation and mocked contact responses. No physical phones or tablets were tested. Timing samples are local preview measurements, not field data.
