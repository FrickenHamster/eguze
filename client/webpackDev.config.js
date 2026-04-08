import webpack from 'webpack';
console.log('argv', process.argv);

export default {
  devServer: {
    open: true,
    openPage: 'src/index.html',
    port: 2654,
    hot: false,
    inline: false,
    liveReload: false,
  },
  entry: ['./src/index.js'],

  plugins: [
    new webpack.DefinePlugin({
      ENV: `'${process.env.NODE_ENV}'`,
      ENEMY_ID: process.argv[2] ? `'${process.argv[2]}'` : 'undefined',
      MODE: process.env.MODE ? `'${process.env.MODE}'` : 'undefined',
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
    filename: 'bundle.js',
  },

  mode: 'development',
  devtool: 'source-map',
};
