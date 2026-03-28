const path = require("path");

module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      webpackConfig.resolve.plugins = (webpackConfig.resolve.plugins || []).filter(
        (plugin) => plugin?.constructor?.name !== "ModuleScopePlugin",
      );

      webpackConfig.resolve.modules = [
        ...(webpackConfig.resolve.modules || []),
        path.resolve(__dirname, "../api"),
        path.resolve(__dirname, "../backend"),
        path.resolve(__dirname, "../database"),
      ];

      return webpackConfig;
    },
  },
};
