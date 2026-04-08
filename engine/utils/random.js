export const weightedRandom = values => {
  if (values.length === 0) return null;
  const max = values.reduce((accu, cur) => {
    return accu + cur.weight;
  }, 0);

  const n = Math.random() * max;
  let i = 0;

  let curWeight = values[i].weight;
  while (curWeight < n) {
    i++;
    curWeight += values[i].weight;
  }
  return values[i].value;
};
