const fs = require("node:fs");
const path = require("node:path");
const plist = require("@expo/plist").default;
const { withEntitlementsPlist, withInfoPlist, withXcodeProject } = require("expo/config-plugins");
const { makeWidgetCalendar } = require("../widgets/daily-verse/build-calendar.cjs");

const { widgetArtwork } = require("../widgets/daily-verse/artwork.cjs");

const targetName = "DailyVerseWidget";

module.exports = function withDailyVerseWidget(config) {
  const bundleId = config.ios.bundleIdentifier;
  const extensionId = bundleId + "." + targetName;
  const group = "$(AppIdentifierPrefix)" + bundleId + ".verse-calendar";
  const extension = { targetName, bundleIdentifier: extensionId, entitlements: { "keychain-access-groups": [group] } };
  const extra = config.extra ??= {};
  const eas = extra.eas ??= {};
  const build = eas.build ??= {};
  const experimental = build.experimental ??= {};
  const ios = experimental.ios ??= {};
  ios.appExtensions = [...(ios.appExtensions ?? []).filter(item => item.targetName !== targetName), extension];

  // Keep the host's default keychain group first. Only the dedicated calendar
  // group appears in the widget's entitlements.
  config = withEntitlementsPlist(config, mod => {
    const groups = mod.modResults["keychain-access-groups"] ?? ["$(AppIdentifierPrefix)" + bundleId];
    mod.modResults["keychain-access-groups"] = [...new Set([...groups, group])];
    return mod;
  });
  config = withInfoPlist(config, mod => {
    mod.modResults.VerseCalendarKeychainGroup = group;
    return mod;
  });
  return withXcodeProject(config, mod => {
    const root = mod.modRequest.projectRoot;
    const directory = path.join(mod.modRequest.platformProjectRoot, targetName);
    fs.mkdirSync(directory, { recursive: true });
    const copy = source => fs.copyFileSync(path.join(root, source), path.join(directory, path.basename(source)));
    copy("widgets/daily-verse/DailyVerseWidget.swift");
    copy("modules/daily-verse-widget/ios/WidgetCalendarPreference.swift");
    const scheme = Array.isArray(config.scheme) ? config.scheme[0] : config.scheme;
    const art = widgetArtwork(root);
    const images = path.join(directory, "VerseArt.bundle");
    fs.mkdirSync(images, { recursive: true });
    for (const [name, source] of art.files) fs.copyFileSync(source, path.join(images, name));
    fs.writeFileSync(path.join(directory, "DailyReadings.js"), makeWidgetCalendar(root, scheme || bundleId, art.ids));
    fs.writeFileSync(path.join(directory, targetName + ".entitlements"), plist.build({ "keychain-access-groups": [group] }));
    fs.writeFileSync(path.join(directory, targetName + "-Info.plist"), plist.build({
      CFBundleIdentifier: "$(PRODUCT_BUNDLE_IDENTIFIER)",
      CFBundleDisplayName: "Vers des Tages",
      CFBundleExecutable: "$(EXECUTABLE_NAME)",
      CFBundleName: "$(PRODUCT_NAME)",
      CFBundlePackageType: "XPC!",
      CFBundleShortVersionString: "$(MARKETING_VERSION)",
      CFBundleVersion: "$(CURRENT_PROJECT_VERSION)",
      CFBundleDevelopmentRegion: "de",
      NSExtension: { NSExtensionPointIdentifier: "com.apple.widgetkit-extension" },
      VerseCalendarKeychainGroup: group,
    }));

    const project = mod.modResults;
    let nativeTarget = project.pbxTargetByName(targetName);
    if (!nativeTarget) {
      // The Expo template has no dependency sections until a second target exists.
      const objects = project.hash.project.objects;
      objects.PBXContainerItemProxy ??= {};
      objects.PBXTargetDependency ??= {};
      const target = project.addTarget(targetName, "app_extension", targetName, extensionId);
      nativeTarget = target.pbxNativeTarget;
      project.addBuildPhase([], "PBXSourcesBuildPhase", "Sources", target.uuid);
      project.addBuildPhase([], "PBXFrameworksBuildPhase", "Frameworks", target.uuid);
      project.addBuildPhase([], "PBXResourcesBuildPhase", "Resources", target.uuid);
      const files = project.addPbxGroup([], targetName, targetName);
      project.addToPbxGroup(files.uuid, project.getFirstProject().firstProject.mainGroup);
      project.addSourceFile("DailyVerseWidget.swift", { target: target.uuid }, files.uuid);
      project.addSourceFile("WidgetCalendarPreference.swift", { target: target.uuid }, files.uuid);
      project.addResourceFile("DailyReadings.js", { target: target.uuid }, files.uuid);
    }

    if (!project.hasFile("VerseArt.bundle")) {
      const groupKey = project.findPBXGroupKey({ name: targetName });
      const targetKey = Object.keys(project.pbxNativeTargetSection()).find(key => project.pbxNativeTargetSection()[key] === nativeTarget);
      if (!targetKey || !groupKey) throw Error("Widget-Ziel oder Ressourcengruppe fehlt");
      project.addResourceFile("VerseArt.bundle", { target: targetKey }, groupKey);
    }
    const list = project.pbxXCConfigurationList()[nativeTarget.buildConfigurationList];
    for (const { value } of list.buildConfigurations) {
      const settings = project.pbxXCBuildConfigurationSection()[value].buildSettings;
      Object.assign(settings, {
        APPLICATION_EXTENSION_API_ONLY: "YES",
        CODE_SIGN_ENTITLEMENTS: targetName + "/" + targetName + ".entitlements",
        CODE_SIGN_STYLE: "Automatic",
        PRODUCT_BUNDLE_IDENTIFIER: extensionId,
        CURRENT_PROJECT_VERSION: config.ios.buildNumber || "1",
        IPHONEOS_DEPLOYMENT_TARGET: "16.4",
        MARKETING_VERSION: config.version || "1.0",
        SWIFT_VERSION: "5.0",
        TARGETED_DEVICE_FAMILY: '"1,2"',
      });
      if (config.ios.appleTeamId) settings.DEVELOPMENT_TEAM = config.ios.appleTeamId;
    }
    return mod;
  });
};
