import { describe, expect, it } from 'vitest';
import { assetUrl, portraitUrl, sceneUrl } from '../src/assets';
import {
  acceptOrder, choose, closeDay, continueBeat, deserializeJourney, newJourney, nextJourneyDay,
  openStation, serializeJourney, todayOrders,
} from '../src/engine/journey';

function playChoice(s: ReturnType<typeof newJourney>) {
  const picked = choose(s, 0);
  return continueBeat(picked);
}

describe('沉浸配送流程', () => {
  it('一单会走完站点、街道、店里、小区和家门口', () => {
    let s = newJourney(7, '阿远', 'a');
    expect(s.stage).toBe('station');
    expect(s.beat?.scene).toBe('station');
    s = openStation(s, 'noon');
    expect(s.orders).toHaveLength(3);
    s = acceptOrder(s, s.orders[0].id);
    expect(s.stage).toBe('street');
    expect(s.beat?.scene).toBe('street_day');
    expect(todayOrders(s)).toBe(0);
    s = playChoice(s);
    expect(s.stage).toBe('shop');
    expect(['shop_noodle', 'shop_tea']).toContain(s.beat?.scene);
    s = playChoice(s);
    expect(s.stage).toBe('community');
    expect(['community_old', 'community_modern']).toContain(s.beat?.scene);
    s = playChoice(s);
    expect(s.stage).toBe('home');
    expect(s.beat?.scene).toBe('customer_home');
    const leftover = s.orders.map((o) => o.id);
    s = playChoice(s);
    expect(s.stage).toBe('station');
    expect(s.delivered).toBe(1);
    expect(todayOrders(s)).toBe(1);
    expect(s.warmth).toBeGreaterThan(0);
    expect(s.orders.map((o) => o.id)).toEqual(leftover);
    expect(s.period).toBe('noon');
    expect(s.beat?.title).toBe('午后的站点');
  });

  it('午间三单送完后进入傍晚站点', () => {
    let s = openStation(newJourney(5, '阿远', 'a'), 'noon');
    for (let n = 0; n < 3; n++) {
      s = acceptOrder(s, s.orders[0].id);
      for (let i = 0; i < 4; i++) s = playChoice(s);
    }
    expect(s.delivered).toBe(3);
    expect(s.period).toBe('evening');
    expect(s.orders).toHaveLength(3);
    expect(s.beat?.title).toBe('傍晚回到站里');
  });

  it('收工后进入手账，第二天回到清晨站点', () => {
    let s = openStation(newJourney(3, '阿远', 'b'), 'noon');
    s = acceptOrder(s, s.orders[0].id);
    for (let i = 0; i < 4; i++) s = playChoice(s);
    s = closeDay(s);
    expect(s.stage).toBe('journal');
    expect(s.journal.length).toBeGreaterThan(0);
    s = nextJourneyDay(s);
    expect(s.day).toBe(2);
    expect(s.stage).toBe('station');
    expect(s.period).toBe('morning');
    expect(s.riders.some((r) => r.id === 'azhen')).toBe(true);
  });

  it('存档来回不丢进度', () => {
    let s = openStation(newJourney(11, '小满', 'a'), 'noon');
    s = acceptOrder(s, s.orders[0].id);
    const t = deserializeJourney(serializeJourney(s))!;
    expect(t.stage).toBe('street');
    expect(t.current?.id).toBe(s.current?.id);
    expect(deserializeJourney('{bad')).toBeNull();
  });
});

describe('素材路径', () => {
  it('立绘和场景都走相对静态目录', () => {
    expect(portraitUrl('player_a')).toContain('assets/portraits/portrait_player_a.webp');
    expect(portraitUrl('nobody')).toBeNull();
    expect(sceneUrl('station')).toContain('assets/scenes/scene_station.webp');
    expect(assetUrl('assets/scenes/scene_station.webp').includes('assets/scenes/scene_station.webp')).toBe(true);
  });
});
