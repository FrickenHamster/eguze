export const Protocol = {
  JOIN: 0,
  SYNC_PLAYERS: 1,
  PLAYER_JOINED: 2,
  PLAYER_CHAT: 11,
  PLAYER_CHAT_RECEIVED: 12,
  BATTLE_START: 20,
  BATTLE_END: 21,
  MOVE_TO: 100,
  START_MOVE_TO: 101,
  ORDER_BUSTER: 200,
  SHOOT_BUSTER: 201,
  ORDER_CHARGE: 202,
  START_CHARGE: 202,
  CHARGE_COMPLETE: 203,
  SHOOT_CHARGE: 205,
  ORDER_CHIP: 210,
  USE_CHIP: 211,
  SPAWN_BULLET: 220,
  DEACTIVATE_BULLET: 221,
  TRIGGER_BULLET: 222,
  SPAWN_WIDGET: 230,
  TRIGGER_WIDGET: 235,
  ORDER_CUSTOM: 300,
  OPEN_CUSTOM: 301,
  CHOOSE_CUSTOM: 302,
  CUSTOM_DONE: 303,
  TAKE_DAMAGE: 1000,
  ENTITY_STUN: 1001,
  ENTITY_HEAL: 1010,
  ENTITY_DIE: 1050,
  CHANGE_TILES_TYPE: 1100,
  CHANGE_TILES_TEAM: 1101,
  START_DIM: 1400,
  DIM_OVER: 1401,
  DIM_RESULTS: 1410,
  PING: 42069,
};

export const ProtocolSchema = {
  [Protocol.JOIN]: [
    {
      value: Protocol.JOIN,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint32',
      valueName: 'kumaId',
    },
    {
      type: 'string',
      valueName: 'key',
    },
  ],
  [Protocol.SYNC_PLAYERS]: [
    {
      value: Protocol.SYNC_PLAYERS,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'selfId',
    },
    {
      type: 'uint8',
      valueName: 'team',
    },
    {
      valueName: 'players',
      type: 'array',
      data: [
        {
          valueName: 'id',
          type: 'uint16',
        },
        {
          valueName: 'name',
          type: 'string',
        },
        {
          valueName: 'team',
          type: 'uint8',
        },
      ],
    },
  ],
  [Protocol.PLAYER_JOINED]: [
    {
      value: Protocol.PLAYER_JOINED,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      valueName: 'id',
      type: 'uint8',
    },
    {
      type: 'string',
      valueName: 'name',
    },
  ],
  [Protocol.PLAYER_CHAT]: [
    {
      value: Protocol.PLAYER_CHAT,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'string',
      valueName: 'message',
    },
  ],
  [Protocol.PLAYER_CHAT_RECEIVED]: [
    {
      value: Protocol.PLAYER_CHAT_RECEIVED,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      valueName: 'playerId',
      type: 'uint8',
    },
    {
      type: 'string',
      valueName: 'message',
    },
  ],
  [Protocol.BATTLE_START]: [
    {
      value: Protocol.BATTLE_START,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      valueName: 'naviDatas',
      type: 'array',
      data: [
        {
          valueName: 'id',
          type: 'uint8',
        },
        {
          valueName: 'entityId',
          type: 'uint8',
        },
        {
          valueName: 'ownerId',
          type: 'uint8',
        },
        {
          valueName: 'gridX',
          type: 'uint8',
        },
        {
          valueName: 'gridY',
          type: 'uint8',
        },
        {
          valueName: 'team',
          type: 'uint8',
        },
        {
          valueName: 'naviData',
          type: 'object',
          data: [
            {
              valueName: 'health',
              type: 'uint16',
            },
            {
              valueName: 'maxHealth',
              type: 'uint16',
            },
            {
              valueName: 'busterPower',
              type: 'uint16',
            },
            {
              valueName: 'moveSpeed',
              type: 'uint8',
            },
            {
              valueName: 'chargeSpeed',
              type: 'uint8',
            },
            {
              valueName: 'chargeType',
              type: 'string',
            },
            {
              valueName: 'chargeBaseTime',
              type: 'uint8',
            },
            {
              valueName: 'buffs',
              type: 'array',
              data: [
                {
                  valueName: 'type',
                  type: 'string',
                },
                {
                  valueName: 'amount',
                  type: 'uint16',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  [Protocol.BATTLE_END]: [
    {
      value: Protocol.BATTLE_END,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'winnerId',
    },
  ],
  [Protocol.MOVE_TO]: [
    {
      value: Protocol.MOVE_TO,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'naviId',
    },
    {
      type: 'uint8',
      valueName: 'gridX',
    },
    {
      type: 'uint8',
      valueName: 'gridY',
    },
  ],
  [Protocol.START_MOVE_TO]: [
    {
      value: Protocol.START_MOVE_TO,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'naviId',
    },
    {
      type: 'uint8',
      valueName: 'gridX',
    },
    {
      type: 'uint8',
      valueName: 'gridY',
    },
  ],
  [Protocol.ORDER_BUSTER]: [
    {
      value: Protocol.ORDER_BUSTER,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'naviId',
    },
  ],
  [Protocol.SHOOT_BUSTER]: [
    {
      value: Protocol.SHOOT_BUSTER,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'naviId',
    },
  ],
  [Protocol.ORDER_CHARGE]: [
    {
      value: Protocol.ORDER_CHARGE,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'naviId',
    },
  ],
  [Protocol.START_CHARGE]: [
    {
      value: Protocol.START_CHARGE,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'naviId',
    },
  ],
  [Protocol.CHARGE_COMPLETE]: [
    {
      value: Protocol.CHARGE_COMPLETE,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'naviId',
    },
  ],
  [Protocol.SHOOT_CHARGE]: [
    {
      value: Protocol.SHOOT_CHARGE,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'naviId',
    },
  ],
  [Protocol.ORDER_CHIP]: [
    {
      value: Protocol.ORDER_CHIP,
      type: 'uint16',
      valueName: 'protocol',
    },
  ],
  [Protocol.USE_CHIP]: [
    {
      value: Protocol.USE_CHIP,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'naviId',
    },
    {
      type: 'uint16',
      valueName: 'chipBaseId',
    },
  ],
  [Protocol.SPAWN_BULLET]: [
    {
      value: Protocol.SPAWN_BULLET,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      valueName: 'bulletId',
      type: 'uint8',
    },
    {
      valueName: 'gridX',
      type: 'uint8',
    },
    {
      valueName: 'gridY',
      type: 'uint8',
    },
    {
      valueName: 'bulletBaseId',
      type: 'uint16',
    },
    {
      valueName: 'team',
      type: 'uint8',
    },
    {
      valueName: 'damage',
      type: 'uint16',
    },
    {
      valueName: 'moveDelay',
      type: 'uint8',
    },
  ],
  [Protocol.DEACTIVATE_BULLET]: [
    {
      value: Protocol.DEACTIVATE_BULLET,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      valueName: 'bulletId',
      type: 'uint8',
    },
  ],
  [Protocol.TRIGGER_BULLET]: [
    {
      value: Protocol.TRIGGER_BULLET,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      valueName: 'bulletId',
      type: 'uint8',
    },
  ],
  [Protocol.SPAWN_WIDGET]: [
    {
      value: Protocol.SPAWN_WIDGET,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      valueName: 'widgetId',
      type: 'uint8',
    },
    {
      valueName: 'entityId',
      type: 'uint8',
    },
    {
      valueName: 'team',
      type: 'uint8',
    },
    {
      valueName: 'widgetBaseId',
      type: 'uint16',
    },
    {
      valueName: 'gridX',
      type: 'uint8',
    },
    {
      valueName: 'gridY',
      type: 'uint8',
    },
  ],
  [Protocol.TRIGGER_WIDGET]: [
    {
      value: Protocol.TRIGGER_WIDGET,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      valueName: 'widgetId',
      type: 'uint8',
    },
  ],
  [Protocol.ORDER_CUSTOM]: [
    {
      value: Protocol.ORDER_CUSTOM,
      type: 'uint16',
      valueName: 'protocol',
    },
  ],
  [Protocol.OPEN_CUSTOM]: [
    {
      value: Protocol.OPEN_CUSTOM,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      valueName: 'chips',
      type: 'array',
      data: [
        {
          valueName: 'id',
          type: 'uint8',
        },
        {
          valueName: 'chipBaseId',
          type: 'uint16',
        },
        {
          valueName: 'code',
          type: 'string',
        },
      ],
    },
  ],
  [Protocol.CHOOSE_CUSTOM]: [
    {
      value: Protocol.CHOOSE_CUSTOM,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      valueName: 'chipIds',
      type: 'arrayv2',
      data: {
        type: 'uint8',
      },
    },
  ],
  [Protocol.CUSTOM_DONE]: [
    {
      value: Protocol.CUSTOM_DONE,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      valueName: 'chips',
      type: 'array',
      data: [
        {
          valueName: 'id',
          type: 'uint8',
        },
        {
          valueName: 'chipBaseId',
          type: 'uint16',
        },
        {
          valueName: 'code',
          type: 'uint8',
        },
      ],
    },
  ],
  [Protocol.TAKE_DAMAGE]: [
    {
      value: Protocol.TAKE_DAMAGE,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'naviId',
    },
    {
      type: 'uint16',
      valueName: 'health',
    },
  ],
  [Protocol.ENTITY_STUN]: [
    {
      value: Protocol.ENTITY_STUN,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'entityId',
    },
    {
      type: 'uint16',
      valueName: 'duration',
    },
  ],
  [Protocol.ENTITY_HEAL]: [
    {
      value: Protocol.ENTITY_HEAL,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'entityId',
    },
    {
      type: 'uint16',
      valueName: 'health',
    },
  ],
  [Protocol.ENTITY_DIE]: [
    {
      value: Protocol.ENTITY_DIE,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint8',
      valueName: 'entityId',
    },
  ],
  [Protocol.CHANGE_TILES_TYPE]: [
    {
      value: Protocol.CHANGE_TILES_TYPE,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'array',
      valueName: 'tiles',
      data: [
        {
          type: 'uint8',
          valueName: 'type',
        },
        {
          valueName: 'gridX',
          type: 'uint8',
        },
        {
          valueName: 'gridY',
          type: 'uint8',
        },
      ],
    },
  ],
  [Protocol.CHANGE_TILES_TEAM]: [
    {
      value: Protocol.CHANGE_TILES_TEAM,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'array',
      valueName: 'tiles',
      data: [
        {
          type: 'uint8',
          valueName: 'team',
        },
        {
          valueName: 'gridX',
          type: 'uint8',
        },
        {
          valueName: 'gridY',
          type: 'uint8',
        },
      ],
    },
  ],
  [Protocol.START_DIM]: [
    {
      value: Protocol.START_DIM,
      type: 'uint16',
      valueName: 'protocol',
    },
  ],
  [Protocol.DIM_OVER]: [
    {
      value: Protocol.DIM_OVER,
      type: 'uint16',
      valueName: 'protocol',
    },
  ],
  [Protocol.PING]: [
    {
      value: Protocol.PING,
      type: 'uint16',
      valueName: 'protocol',
    },
    {
      type: 'uint32',
      valueName: 'time',
    },
  ],
};
