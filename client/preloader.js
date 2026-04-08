import { Assets } from 'pixi.js';
import { getConfig } from '#config';

const config = getConfig();

export const preloadGame = async () => {
  const manifest = {
    bundles: [
      {
        name: 'bounders',
        assets: [
          {
            name: 'usagibobo',
            srcs: `${config.imageLocation}/army/dansu-bobo.png`,
          },
          {
            name: 'piske-bobo',
            srcs: `${config.imageLocation}/army/piske-bobo.png`,
          },
          {
            name: 'test-army',
            srcs: `${config.imageLocation}/army/test-army.png`,
          },
        ],
      },
      {
        name: 'traps',
        assets: [
          {
            name: 'explosion',
            srcs: `${config.imageLocation}/traps/explosion.json`,
          },
        ],
      },
      {
        name: 'viruses',
        assets: [
          {
            name: 'bunny',
            srcs: `${config.imageLocation}/viruses/bunny.png`,
          },
          {
            name: 'bunny-bobo',
            srcs: `${config.imageLocation}/viruses/bunny-bobo.png`,
          },
          {
            name: 'donpen',
            srcs: `${config.imageLocation}/viruses/donpen.png`,
          },
          {
            name: 'crab',
            srcs: `${config.imageLocation}/viruses/crab.png`,
          },
          {
            name: 'fire-dog',
            srcs: `${config.imageLocation}/viruses/firedog.png`,
          },
          {
            name: 'ice-tower',
            srcs: `${config.imageLocation}/viruses/ice-tower.png`,
          },
          {
            name: 'plane',
            srcs: `${config.imageLocation}/viruses/plane.png`,
          },
          {
            name: 'flak',
            srcs: `${config.imageLocation}/viruses/flak.png`,
          },
          {
            name: 'hammerbobo',
            srcs: `${config.imageLocation}/viruses/hammerbobo.png`,
          },
          {
            name: 'fanbot',
            srcs: `${config.imageLocation}/viruses/fanbot.png`,
          },
          {
            name: 'catmarine',
            srcs: `${config.imageLocation}/viruses/catmarine.png`,
          },
        ],
      },
      {
        name: 'bosses',
        assets: [
          {
            name: 'ramiel',
            srcs: `${config.imageLocation}/bosses/ramiel.png`,
          },
          {
            name: 'shaman',
            srcs: `${config.imageLocation}/bosses/shaman.png`,
          },
          {
            name: 'ice-waifu',
            srcs: `${config.imageLocation}/bosses/ice-waifu.png`,
          },
          {
            name: 'castle-bobo',
            srcs: `${config.imageLocation}/bosses/castle-bobo.png`,
          },
          {
            name: 'lockon',
            srcs: `${config.imageLocation}/bosses/lockon.png`,
          },
        ],
      },
      {
        name: 'widgets',
        assets: [
          {
            name: 'rock-cube',
            srcs: `${config.imageLocation}/widgets/rock-cube.png`,
          },
          {
            name: 'timebomb',
            srcs: `${config.imageLocation}/widgets/timebomb.png`,
          },
          {
            name: 'sunken-colony',
            srcs: `${config.imageLocation}/widgets/sunken-colony.png`,
          },
          {
            name: 'tree-of-life',
            srcs: `${config.imageLocation}/widgets/tree-of-life.png`,
          },
        ],
      },
      {
        name: 'bullets',
        assets: [
          {
            name: 'nanachiki',
            srcs: `${config.imageLocation}/bullets/nanachiki.png`,
          },
          {
            name: 'karaage-kun',
            srcs: `${config.imageLocation}/bullets/karaage-kun.png`,
          },
          {
            name: 'target',
            srcs: `${config.imageLocation}/bullets/target.png`,
          },
        ],
      },
      {
        name: 'grid',
        assets: [
          {
            name: 'red-border',
            srcs: `${config.imageLocation}/grid/red-border.png`,
          },
          {
            name: 'blue-border',
            srcs: `${config.imageLocation}/grid/blue-border.png`,
          },
          {
            name: 'normal',
            srcs: `${config.imageLocation}/grid/normal.png`,
          },
          {
            name: 'cracked',
            srcs: `${config.imageLocation}/grid/cracked.png`,
          },
          {
            name: 'broken',
            srcs: `${config.imageLocation}/grid/broken.png`,
          },
          {
            name: 'grass-panel',
            srcs: `${config.imageLocation}/grid/grass-panel.png`,
          },
          {
            name: 'ice',
            srcs: `${config.imageLocation}/grid/ice.png`,
          },
          {
            name: 'lava-panel',
            srcs: `${config.imageLocation}/grid/lava.png`,
          },
        ],
      },
      {
        name: 'attacks',
        assets: [
          {
            name: 'sword',
            srcs: `${config.imageLocation}/attacks/sword.json`,
          },
          {
            name: 'spear',
            srcs: `${config.imageLocation}/attacks/spear.json`,
          },
          {
            name: 'psa15Pistol',
            srcs: `${config.imageLocation}/attacks/arPistol.json`,
          },
          {
            name: 'battering-ram',
            srcs: `${config.imageLocation}/attacks/batteringram.json`,
          },
          {
            name: 'psa-dagger',
            srcs: `${config.imageLocation}/attacks/psa-dagger.json`,
          },
          {
            name: 'cannon',
            srcs: `${config.imageLocation}/attacks/cannon.json`,
          },
        ],
      },
      {
        name: 'icons',
        assets: [
          {
            name: 'skull-icon',
            srcs: `${config.imageLocation}/icons/skull.png`,
          },
          {
            name: 'donki-icon',
            srcs: `${config.imageLocation}/icons/donki.png`,
          },
          {
            name: 'question-mark-icon',
            srcs: `${config.imageLocation}/icons/question-mark.png`,
          },
          {
            name: 'yakitori-icon',
            srcs: `${config.imageLocation}/icons/yakitori.png`,
          },
          {
            name: 'rolls-icon',
            srcs: `${config.imageLocation}/icons/rolls.png`,
          },
          {
            name: 'dymatize-icon',
            srcs: `${config.imageLocation}/icons/dymatize.png`,
          },
          {
            name: 'buster+-icon',
            srcs: `${config.imageLocation}/icons/buster+.png`,
          },
          {
            name: 'hp+-icon',
            srcs: `${config.imageLocation}/icons/hp+.png`,
          },
        ],
      },
      {
        name: 'chips',
        assets: [
          {
            name: 'shotgun-chip',
            srcs: `${config.imageLocation}/chips/shotgun-chip.png`,
          },
        ],
      },
      {
        name: 'effects',
        assets: [
          {
            name: 'bullet-impact',
            srcs: `${config.imageLocation}/effects/bullet-impact.json`,
          },
          {
            name: 'bullet-impact-2',
            srcs: `${config.imageLocation}/effects/bullet-impact-2.json`,
          },
          {
            name: 'cannon-blast',
            srcs: `${config.imageLocation}/effects/cannon-blast.json`,
          },
        ],
      },
      {
        name: 'backgrounds',
        assets: [
          {
            name: 'pepe',
            srcs: `${config.imageLocation}/backgrounds/pepe.png`,
          },
        ],
      },
    ],
  };

  await Assets.init({ manifest });
  await Assets.loadBundle('bounders');
  await Assets.loadBundle('viruses');
  await Assets.loadBundle('bosses');
  await Assets.loadBundle('traps');
  await Assets.loadBundle('grid');
  await Assets.loadBundle('widgets');
  await Assets.loadBundle('bullets');
  await Assets.loadBundle('attacks');
  await Assets.loadBundle('icons');
  await Assets.loadBundle('chips');
  await Assets.loadBundle('effects');
  await Assets.loadBundle('backgrounds');
};
