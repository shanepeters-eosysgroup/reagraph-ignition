const path = require("path");

module.exports = (env, argv) => {
  const isDev = argv.mode === "development";

  return {
    entry: "./src/index.ts",

    output: {
      path: path.resolve(__dirname, "build/generated-resources"),
      filename: "bundle.js",
      library: "ReagraphComponents",
      libraryTarget: "window",
    },

    resolve: {
      extensions: [".ts", ".tsx", ".js", ".jsx"],
    },

    module: {
      rules: [
        {
          test: /\.tsx?$/,
          use: "ts-loader",
          exclude: /node_modules/,
        },
        {
          test: /\.css$/,
          use: ["style-loader", "css-loader"],
        },
        {
          test: /\.(glsl|vert|frag)$/,
          type: "asset/source",
        },
      ],
    },

    externals: {
      // perspective-client is provided by Ignition at runtime as window.PerspectiveClient.
      // React is NOT externalized — we bundle React 18 ourselves to avoid the React 16
      // conflict with reagraph's dependency on @react-three/fiber v9 (React 18 only).
      "@inductiveautomation/perspective-client": "PerspectiveClient",
    },

    devtool: isDev ? "source-map" : false,

    performance: {
      hints: false,
    },
  };
};
