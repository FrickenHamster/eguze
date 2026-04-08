import { decamelizeKeys } from 'humps';
import { getConfig } from '#config';

const config = getConfig();

// retry this on fail
export const postGameResult = async data => {
  const url = `${config.apiHost}/api/webhooks/rance/game_result`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(decamelizeKeys(data)),
  });

  return await res.json();
};

export const postGameDropped = async data => {
  const url = `${config.apiHost}/api/webhooks/rance/game_dropped`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(decamelizeKeys(data)),
  });

  return await res.json();
};
