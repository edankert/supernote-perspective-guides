---
type: "[[task]]"
id: TASK-0103
title: "Ship only the plugin's own native code: app.npk from 7 MB to well under 1 MB"
status: done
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
- [x] `npm run build:plugin` makes an `app.npk` that holds only what the host needs to load the plugin's own classes: the plugin's classes in `com.perspectiveguides` (with any Kotlin standard library classes they need that the host may lack, decided by checking the host's dex), the manifest, and whatever the host's loader reads. The copies of React Native, sn-plugin-lib, androidx and the other libraries are left out, and so is `libnative-lib.so` unless the host needs the plugin's copy.
- [x] The size before and after is recorded here: `app.npk` and the whole `.snplg`.
- [x] The step lives in the build (`android/app/build.gradle` `processCustomApk`, or `buildPlugin.sh`), so every build is small; a build that would ship an `app.npk` without `com.perspectiveguides.TemplateDecoderPackage` fails.
- [x] `npm test`, the gradle JUnit tests and `npm run build:plugin` pass.
- [x] On the tablet (TST-0015; Edwin installed 1.2.5 and drew on 2026-12-18 at 16:50, log read over USB): the host logs `load nativeCodePackage` and `getPackages packageName:com.perspectiveguides.TemplateDecoderPackage`, and the first draw logs "native decode N ms", not "unavailable". If the small package fails to load, the JavaScript fallback still draws, and the full package goes back. Seen: "PluginApp load nativeCodePackage:.../app_1797612620278.npk" at 16:50:24.569, "PluginApp getPackages packageName:com.perspectiveguides.TemplateDecoderPackage" at 16:50:24.930, no ClassNotFound or "Failed to load" lines, and "PGTIME panel: native decode 554 ms (in Kotlin 234 ms)".
- [x] The finding is added to `supernote-plugins-common` REF-0013 ("What it costs"), so the other plugins ship a small `app.npk` too.

## Outcome
Build 1.2.5 ships an `app.npk` of 678,814 bytes instead of 7,040,030, and a `.snplg` of 902,464 bytes instead of 7,210,151 (1.2.4). It ran on the tablet on 2026-12-18: Edwin installed 1.2.5 (versionCode 81, md5 b34746437a1794a4156aafb9c332360f) and drew; the host loaded the small package and found `TemplateDecoderPackage`, with no missing-class lines. The first template read took 554 ms (234 ms in Kotlin), as fast as with the full package. The rest of that draw: template 1212 ms in all, `getElements` 45 ms, flood fill 145 ms, cutting the guides 102 ms, `makeElements` for 57 lines 143 ms and `insertElements` for 57 lines 4462 ms. Edwin: "that works".

**What the host does with the package** (read from `PluginHost.apk`, `NativePackLoader.loadPlugin`): it makes a `PluginContractClassLoader` (a `DexClassLoader`) over `app.npk`, with the host's own class loader as parent. For a class name it first tries the boot loader. If the name starts with a "shared contract" prefix it asks the parent first: `com.facebook.` (React Native, Fresco and the rest), `androidx.`, `com.ratta.supernote.plugin*` and `com.ratta.supernote.pluginlib.`. Any other name is looked up in the plugin's dex first and then in the host. So the note's guess above was right for React Native, sn-plugin-lib and androidx, and only partly right for Kotlin, RxJava, fastjson and Gson: those are used from the plugin's dex when it has them, otherwise from the host. The host's dex files hold `kotlin`, `kotlinx.coroutines`, RxJava, Gson and fastjson, so none are needed in the plugin. I checked every class the new dex refers to (outside `java.`, `android.`, `dalvik.` and `com.perspectiveguides`): all 22 exist in the host's two dex files, none missing.

**What the host reads besides dex files:** `AndroidManifest.xml` (`getPackageArchiveInfo` for the package name), `resources.arsc` and `res/` (the package is opened as an asset path and `app_name` is looked up; a failed lookup is only logged, a failed asset path is fatal), and `lib/<abi>/*.so` (unpacked to the plugin's library folder). I did not touch the manifest or the resources, because the plugin's dex has resource ids compiled in and rebuilding the resource table could not be tested here.

**What `app.npk` holds now**, each part and why:
- `classes.dex` (13,452 bytes): the seven classes of `com.perspectiveguides` (`TemplateDecoderPackage`, `TemplateDecoderModule` and its lambda, `InkCells`, `MainApplication` and its inner class, `MainActivity`, `BuildConfig`), merged by `d8` from the per-class dex files Gradle already made in `build/intermediates/project_dex_archive`. The host must find `TemplateDecoderPackage` here.
- `AndroidManifest.xml` (9,468 bytes): the host reads the package name from it.
- `resources.arsc` (619,856 bytes) and `res/` (about 520 files, 622 KB): left as the APK made them; the host opens them as assets. This is now most of the package; shrinking it means rebuilding the resource table, a separate change.
- Left out: the other 15 dex files, `lib/arm64-v8a/libnative-lib.so` (714 KB; the host has its own `libnative-lib.so`, and the `sn-plugin-lib` classes that load it come from the host), `kotlin/`, `okhttp3/`, `META-INF/` and `DebugProbesKt.bin`. If the tablet shows a missing class or library, `FULL_NPK=1 npm run build:plugin` goes back to the whole package.

**The step:** `slimNpk` in `android/app/build.gradle`, called from `processCustomApk` before the APK is zipped. It stops the build if no dex was found, `d8` fails, or the new `classes.dex` does not name `Lcom/perspectiveguides/TemplateDecoderPackage;`. `buildPlugin.sh` repeats that check on the finished `app.npk` (`verify_npk_has_native_package`, any dex file, so it also covers `FULL_NPK=1`), and a failed gradle build now stops `buildPlugin.sh` with exit 1; before, it printed "APK build failed" and still zipped a package without the native code. I ran the check against a package with no dex and against a wrong class name: both exit 1.

**Sizes** (bytes, from the same machine):

| | app.npk | .snplg |
|---|---|---|
| 1.2.4 (whole APK) | 7,040,030 | 7,210,151 |
| 1.2.5 (`FULL_NPK=1`, checked once) | 7,040,030 | 7,210,128 |
| 1.2.5 (default) | 678,814 | 902,464 |

**Tests:** `npm test` 16 suites, 639 tests passed. `./gradlew :app:testDebugUnitTest --rerun`: 9 tests, 0 failures. `npm run build:plugin` built version 1.2.5 (versionCode 81).

**What the tablet must show** (TST-0015, next tablet session), in the host log after installing 1.2.5: `load nativeCodePackage` for this plugin, then `getPackages packageName:com.perspectiveguides.TemplateDecoderPackage`, with no "Failed to load plugin", "Failed to extract" or ClassNotFoundException lines from `ApkPluginLoader`; and the first Draw guides logs "native decode N ms", not "unavailable". If the small package does not load, the JavaScript decoder still draws (about 25 s instead of 0.6 s), and `FULL_NPK=1 npm run build:plugin` puts the full package back.

## Handoff (2026-12-18)
- **Done:** build 1.2.5 (commit 40b98a5) ships an `app.npk` of 678,814 bytes (was 7,040,030) and a `.snplg` of 902,464 bytes (was 7,210,151). Checked from this session: `app.npk` holds `AndroidManifest.xml`, `classes.dex` with the 8 classes of `com.perspectiveguides`, `resources.arsc` and `res/`. The finding is in supernote-plugins-common REF-0013 (b1a6784), with the host-API reading (ba7bbe8).
- **Next:** the tablet box. 1.2.5 was copied to `MyStyle` at 16:48 on 2026-12-18 (md5 b34746437a1794a4156aafb9c332360f) for Edwin to test now ("install 1.2.5 on the device so I can test it"); after his run, read the host log. Otherwise, in the next tablet session (1.3.0, TASK-0096), install 1.2.5 or later and look for the three log lines in the box. If the host refuses the small package, the JavaScript decoder still draws (about 25 s for the first template read); build the full package with `FULL_NPK=1 npm run build:plugin`.
- **Set aside:** trimming `resources.arsc` and `res/` (most of the remaining 0.68 MB), because the host opens `resources.arsc` and the change could not be tested on the Mac.
- **Edwin's words:** "have you made sure that what we deliver with the plugin is the minimum required so the plugin does not get too big?"
