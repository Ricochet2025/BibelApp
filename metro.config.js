const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const defaults = config.resolver.blockList;
config.resolver.blockList = [
  ...(Array.isArray(defaults) ? defaults : defaults ? [defaults] : []),
  // The backend owns its Python environment, local database and credentials.
  /[/\\]backend[/\\].*/,
];
module.exports = config;
