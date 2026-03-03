import os from "os";
import fs from "fs";
import path from "path";

export type Config = {
  dbUrl: string;
  currentUserName: string;
};

export function setUser(current_user_name: string) {
  const config = readConfig();

  config.currentUserName = current_user_name;

  writeConfig(config);
}

export function readConfig(): Config {
  const path = getConfigFilePath();
  const config = fs.readFileSync(path, { encoding: "utf-8" });
  return JSON.parse(config);
}

function writeConfig(config: Config) {
  const path = getConfigFilePath();
  fs.writeFileSync(path, JSON.stringify(config));
}

function getConfigFilePath() {
  return path.join(os.homedir(), ".gatorconfig.json");
}
