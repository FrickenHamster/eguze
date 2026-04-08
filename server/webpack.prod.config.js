const path = require('path');
const webpack = require('webpack');
const nodeExternals = require('webpack-node-externals');

module.exports = {
  entry: ['./index.js'],
  plugins: [
    new webpack.DefinePlugin({
      ENV: `'prod'`,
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
  externals: [nodeExternals({ allowlist: ['bn-engine'] })],

  output: {
    filename: 'bundle.js',
    path: __dirname + '/dist',
  },
  mode: 'production',
  target: 'node',
};
