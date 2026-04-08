import webpack from 'webpack';
import * as path from 'path';
import { fileURLToPath } from 'url';

export default {
  entry: ['./src/index.js'],

  plugins: [
    new webpack.DefinePlugin({
      ENV: `'local.dist'`,
    }),
  ],

  module: {
    rules: [
      {
        test: /\.(js|jsx)$/i,
        loader: 'babel-loader',
        resolve: {
          fullySpecified: false,
        },
      },
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.(eot|svg|ttf|woff|woff2|png|jpg|gif)$/i,
        type: 'asset',
      },
    ],
  },

  output: {
    filename: 'eguze.js',
    path: path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      'dist/local',
    ),
    clean: true,
  },

  mode: 'development',
  devtool: 'source-map',
};
