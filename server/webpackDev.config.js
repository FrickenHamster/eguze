const path = require('path');
const webpack = require('webpack');
const NodemonPlugin = require('nodemon-webpack-plugin');
// const nodeExternals = require('webpack-node-externals');

module.exports = {
  devServer: {
    open: true,
  },
  entry: ['./index.js'],
  plugins: [
    new NodemonPlugin(),
    new webpack.DefinePlugin({
      ENV: `'development'`,
    }),
  ],
  module: {
    rules: [
      {
        include: [path.resolve(__dirname, 'src')],
        loader: 'babel-loader',
        options: {
          presets: [
            [
              '@babel/preset-env',
              {
                modules: false,
              },
            ],
          ],
        },
        test: /\.js$/,
      },
    ],
  },
  // externals: [nodeExternals({ allowlist: ['rance-engine'] })],

  output: {
    filename: 'bundle.js',
    path: __dirname + '/build/dev',
  },

  mode: 'development',
  devtool: 'source-map',
  target: 'node',
};
