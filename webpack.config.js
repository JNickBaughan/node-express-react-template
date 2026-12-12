import path from "node:path";
import { fileURLToPath } from "node:url";
import HtmlWebpackPlugin from "html-webpack-plugin";
import MiniCssExtractPlugin from "mini-css-extract-plugin";
import webpack from "webpack";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default (_env, argv) => {
  const isProd = argv.mode === "production";

  return {
    mode: isProd ? "production" : "development",
    entry: isProd
      ? "./client/src/index.tsx"
      : ["webpack-hot-middleware/client?reload=true", "./client/src/index.tsx"],
    output: {
      path: path.resolve(__dirname, "client/dist"),
      filename: isProd ? "assets/[name].[contenthash].js" : "assets/[name].js",
      publicPath: "/",
      clean: true,
    },
    resolve: {
      extensions: [".tsx", ".ts", ".jsx", ".js"],
    },
    module: {
      rules: [
        {
          test: /\.[jt]sx?$/,
          exclude: /node_modules/,
          use: "babel-loader",
        },
        {
          test: /\.css$/,
          use: [isProd ? MiniCssExtractPlugin.loader : "style-loader", "css-loader"],
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: "./client/public/index.html",
      }),
      ...(isProd
        ? [new MiniCssExtractPlugin({ filename: "assets/[name].[contenthash].css" })]
        : [new webpack.HotModuleReplacementPlugin()]),
    ],
    devtool: isProd ? "source-map" : "eval-cheap-module-source-map",
  };
};
