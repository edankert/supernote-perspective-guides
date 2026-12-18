---
type: "[[task]]"
id: TASK-0103
title: "Ship only the plugin's own native code: app.npk from 7 MB to well under 1 MB"
status: doing
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"have you made sure that what we deliver with the plugin is the minimum required so the plugin does not get too big?\""]
parent: "[[FEAT-0016-Panel-Found-In-About-A-Second]]"
effort: "M"
due: ""
depends: ["[[TASK-0102-Test-The-Kotlin-Decoder-On-The-Mac]]"]
blocks: []
related: ["[[RISK-0004-Png-Decoding-Dependency]]"]
tests: ["[[TST-0015-Panel-Found-In-About-A-Second-On-Device]]"]
---

# Ship only the plugin's own native code

Since 1.2.1 the plugin package is 8.2 MB instead of about 1.2 MB, because `app.npk` is 7.0 MB. Almost none of that is the plugin's own code. Checked on 2026-12-18 in build 1.2.4: `app.npk` unpacks to 20 MB, 16 dex files and 520 resource files. Its classes are mostly copies of libraries the Supernote's plugin host already has: RxJava (1,774 classes), React Native (1,609), Fresco, Kotlin coroutines, fastjson, Gson, androidx, and sn-plugin-lib's own Android code (`com.ratta.supernote`) with its libraries. It also holds `libnative-lib.so` (714 KB, from sn-plugin-lib). The plugin's own classes in `com/perspectiveguides` are in two dex files, and the code that matters, the decoder, is a few kilobytes.

Why the copies are likely dead weight: the host loads `app.npk` with a `DexClassLoader` (`com.ratta.supernote.pluginhost.utils.NPKManager` in `/system_ext/app/PluginHost/PluginHost.apk`). The host then uses the plugin's `ReactPackage` as its own React Native type. That only works if the plugin's React Native classes come from the host (parent-first loading), so the plugin's copies are never used. This is an inference from reading the host's code and from the decoder working on the tablet; it has not been tested by removing them. Supernote's own `processCustomApk` in `android/app/build.gradle` already deletes React Native's `.so` files from the APK for the same reason, but keeps the dex files.

## Definition of Done
- [ ] `npm run build:plugin` makes an `app.npk` that holds only what the host needs to load the plugin's own classes: the plugin's classes in `com.perspectiveguides` (with any Kotlin standard library classes they need that the host may lack, decided by checking the host's dex), the manifest, and whatever the host's loader reads. The copies of React Native, sn-plugin-lib, androidx and the other libraries are left out, and so is `libnative-lib.so` unless the host needs the plugin's copy.
- [ ] The size before and after is recorded here: `app.npk` and the whole `.snplg`.
- [ ] The step lives in the build (`android/app/build.gradle` `processCustomApk`, or `buildPlugin.sh`), so every build is small; a build that would ship an `app.npk` without `com.perspectiveguides.TemplateDecoderPackage` fails.
- [ ] `npm test`, the gradle JUnit tests and `npm run build:plugin` pass.
- [ ] On the tablet (TST-0015, in the next tablet session): the host logs `load nativeCodePackage` and `getPackages packageName:com.perspectiveguides.TemplateDecoderPackage`, and the first draw logs "native decode N ms", not "unavailable". If the small package fails to load, the JavaScript fallback still draws, and the full package goes back.
- [ ] The finding is added to `supernote-plugins-common` REF-0013 ("What it costs"), so the other plugins ship a small `app.npk` too.
