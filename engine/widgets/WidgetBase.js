export default class WidgetBase {
  constructor(stats) {
    this.id = stats.id;
    this.name = stats.name;
    this.type = stats.type;
    this.sprite = stats.sprite;
    this.neutral = stats.neutral;
    this.element = stats.element || 'none';

    this.blocking = stats.blocking;
  }
}

const widgetBaseMap = {};
export const initWidgetBases = data => {
  for (const type of data) {
    widgetBaseMap[type.id] = new WidgetBase(type);
  }
};

export const getWidgetBase = id => {
  return widgetBaseMap[id];
};
