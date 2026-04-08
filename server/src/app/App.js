import Express from 'express';
import { camelizeKeys, decamelizeKeys } from 'humps';
import morgan from 'morgan';

export const createExpressApp = main => {
  const app = Express();

  app.use(Express.json());
  app.use(morgan('dev'));

  app.get('/match_status/:matchId', (req, res) => {
    const body = {
      status: 'success',
      matchStatus: main.matchStatus(req.params.matchId),
    };

    res.json(decamelizeKeys(body));
  });

  app.post('/match', (req, res) => {
    const data = camelizeKeys(req.body);

    const gameId = main.initGame({
      players: data.players,
      matchId: data.gameId,
      matchType: data.matchType,
    });
    if (gameId === undefined) {
      return res.json({
        status: 'fail',
      });
    }

    res.json({
      status: 'success',
      gameId,
    });
  });

  return app;
};
