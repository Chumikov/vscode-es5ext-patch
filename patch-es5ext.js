#!/usr/bin/env node
"use strict";

var fs = require("fs");
var path = require("path");

var PLATFORMS = {
	linux: [
		"/usr/share/code/resources/app/node_modules/es5-ext/_postinstall.js",
		"/usr/share/code-insiders/resources/app/node_modules/es5-ext/_postinstall.js",
		"/usr/share/code-oss/resources/app/node_modules/es5-ext/_postinstall.js",
	],
	darwin: [
		"/Applications/Visual Studio Code.app/Contents/Resources/app/node_modules/es5-ext/_postinstall.js",
		"/Applications/Visual Studio Code - Insiders.app/Contents/Resources/app/node_modules/es5-ext/_postinstall.js",
		path.join(
			process.env.HOME || "/tmp",
			".vscode/extensions/node_modules/es5-ext/_postinstall.js"
		),
	],
	win32: [
		"C:\\Program Files\\Microsoft VS Code\\resources\\app\\node_modules\\es5-ext\\_postinstall.js",
		"C:\\Program Files (x86)\\Microsoft VS Code\\resources\\app\\node_modules\\es5-ext\\_postinstall.js",
		"C:\\Program Files\\Microsoft VS Code Insiders\\resources\\app\\node_modules\\es5-ext\\_postinstall.js",
	],
};

var NOP_SCRIPT = "#!/usr/bin/env node\n" + '"use strict";\n';

function patchFile(filePath) {
	var result = { path: filePath, existed: false, patched: false, pkgPatched: false, error: null };

	try {
		if (!fs.existsSync(filePath)) {
			return result;
		}
		result.existed = true;

		var content = fs.readFileSync(filePath, "utf8");
		if (content.trim() === NOP_SCRIPT.trim()) {
			console.log("  [SKIP] Already patched: " + filePath);
			return result;
		}

		fs.writeFileSync(filePath, NOP_SCRIPT, "utf8");
		result.patched = true;
		console.log("  [OK] Patched: " + filePath);

		var pkgPath = path.join(path.dirname(filePath), "package.json");
		if (fs.existsSync(pkgPath)) {
			var pkg = fs.readFileSync(pkgPath, "utf8");
			var lines = pkg.split("\n");
			var filtered = lines.filter(function (line) {
				return line.indexOf("_postinstall") === -1 && line.indexOf('"postinstall"') === -1;
			});
			if (filtered.length !== lines.length) {
				fs.writeFileSync(pkgPath, filtered.join("\n"), "utf8");
				result.pkgPatched = true;
				console.log("  [OK] Cleaned postinstall hook in: " + pkgPath);
			}
		}
	} catch (err) {
		result.error = err.message;
		console.error("  [ERROR] " + filePath + ": " + err.message);
	}

	return result;
}

function main() {
	console.log("=== es5-ext _postinstall.js patcher ===\n");

	var platform = process.platform;
	if (!PLATFORMS[platform]) {
		console.error("Unsupported platform: " + platform);
		process.exit(1);
	}

	var paths = PLATFORMS[platform];
	var totalFound = 0;
	var totalPatched = 0;

	paths.forEach(function (p) {
		var result = patchFile(p);
		if (result.existed) totalFound++;
		if (result.patched) totalPatched++;
	});

	console.log("\n=== Summary ===");
	if (totalFound === 0) {
		console.log("No _postinstall.js found. System is clean.");
	} else {
		console.log("Found: " + totalFound);
		console.log("Patched: " + totalPatched);
	}

	if (process.platform === "win32") {
		console.log("\nNote: If you got EPERM errors, re-run as Administrator.");
	} else {
		console.log("\nNote: If you got EACCES errors, re-run with: sudo node patch-es5ext.js");
	}

	console.log("\nRe-run this script after each VS Code update.");
}

main();
