/* 🎮 Jeu Tennis TV : file des coups entre la montre et la page du jeu. node activite/tests/test-jeu-tv.js */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const racine = path.join(__dirname, "..", ".."), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "jeu-")), env = Object.assign({}, process.env); delete env.JAVA_TOOL_OPTIONS;
execFileSync("javac", ["-encoding", "UTF-8", "-d", tmp, path.join(racine, "android-activite/app/src/main/java/fr/mesapplis/activite/JeuTv.java"), path.join(racine, "android-activite/tests/EssaiJeuTv.java")], { env, stdio: "inherit" });
execFileSync("java", ["-cp", tmp, "fr.mesapplis.activite.EssaiJeuTv"], { env, stdio: "inherit" });
