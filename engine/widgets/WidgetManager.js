import Widget from './Widget.js';
import { getWidgetBase } from './WidgetBase.js';
import RevivingWallWidget from './RevivingWallWidget.js';

export default class WidgetManager {
  constructor(bnEngine, config) {
    this.bnEngine = bnEngine;
    this.config = config;

    this.widgetMap = {};
    this.widgetPool = [];
    this.widgetIdPool = [];
    for (let i = 0; i < 30; i++) {
      const navi = new Widget(this, i, bnEngine.grid);
      this.widgetMap[i] = navi;
      this.widgetPool.push(navi);
      this.widgetIdPool.push(i);
    }

    this.activeWidgets = [];
  }

  spawnWidget(props) {
    let { entityId, widgetId, widgetBaseId } = props;

    let widget;

    if (widgetId) {
      this.widgetIdPool.filter(id => id !== widgetId);
    } else {
      widgetId = this.widgetIdPool.pop();
    }

    const widgetBase = getWidgetBase(widgetBaseId);

    switch (widgetBase.type) {
      case 'revivingWall':
        widget = new RevivingWallWidget(this, widgetId, this.bnEngine.grid);
        break;
      default:
        widget = new Widget(this, widgetId, this.bnEngine.grid);
        break;
    }

    if (entityId === undefined) {
      props.entityId = this.bnEngine.entityManager.getFreeId();
    }

    widget.spawn(props);

    this.bnEngine.entityManager.setEntity(props.entityId, widget);
    this.activeWidgets.push(widget);
    this.bnEngine.spawnQueue.push({
      type: 'widget',
      widget,
    });

    return widget;
  }

  logicStep(props) {
    for (const widget of this.activeWidgets) {
      widget.logicStep(props);
    }
  }

  widgetDied(widget) {
    const ind = this.activeWidgets.indexOf(widget);
    if (ind === -1) {
      console.log('removing nonactive widget');
      return;
    }

    this.activeWidgets.splice(ind, 1);
  }

  reset() {
    for (const widget of this.activeWidgets) {
      widget.reset();
    }
    this.activeWidgets = [];
    this.widgetPool = Object.values(this.widgetMap);
  }
}
