import { describe, expect, it } from 'vitest';
import { assetUrl, portraitUrl, sceneUrl } from '../src/assets';
import { BUILDINGS, MERCHANTS } from '../src/engine/data';
import {
  BUILDING_CUSTOMER_SCENE, CUSTOMER_SCENES, MERCHANT_OWNER_PHOTO, MERCHANT_SHOP_SCENE, SHOP_SCENES,
  customerSceneOf, ownerPhotoOf, shopSceneOf,
  journeyMerchant,
} from '../src/engine/cast';
import { ALBUM_PEOPLE } from '../src/engine/album';
import { ERRAND_STORIES, HOTEL, HOSPITAL, BAR, PARK, SPECIAL_MERCHANTS } from '../src/engine/errands';
import { JOURNEY_EVENTS } from '../src/engine/content/journeyEvents';
import { MERCHANT_TALK } from '../src/engine/content/merchantTalks';
import { REGULAR_ARC } from '../src/engine/content/regularArcs';
import { DISTANCE, UPGRADE, nextStreak, pickEnding, streakTip, wishMet } from '../src/engine/progress';
import {
  acceptOrder, buyUpgrade, canBuyUpgrade, choose, closeDay, continueBeat, currentWeather, customerScene, deserializeJourney,
  nameFitsPhoto, newJourney, nextJourneyDay, openStation, orderCustomerScene, orderDistance, orderPay, orderShopScene, orderWishMet, riderMaxStamina, riderTired,
  serializeJourney, shopScene, todayOrders,
  type JourneyState,
} from '../src/engine/journey';

function playChoice(s: JourneyState) {
  const picked = choose(s, 0);
  return continueBeat(picked);
}

function playUntil(s: JourneyState, stage: JourneyState['stage'], guard = 24) {
  let n = s;
  let i = 0;
  while (n.stage !== stage && i++ < guard) n = playChoice(n);
  return n;
}

function finishOrder(s: JourneyState) {
  return playUntil(s, 'station');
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
    s = playUntil(s, 'shop');
    expect(s.stage).toBe('shop');
    expect(SHOP_SCENES).toContain(s.beat?.scene);
    expect(s.beat?.rightId).toBeTruthy();
    expect(portraitUrl(s.beat!.speakerId)).toBeTruthy();
    s = playUntil(s, 'community');
    expect(s.stage).toBe('community');
    expect(['community_old', 'community_modern', 'customer_hotel', 'customer_hospital', 'customer_bar', 'customer_park']).toContain(s.beat?.scene);
    s = playUntil(s, 'home');
    expect(s.stage).toBe('home');
    expect(CUSTOMER_SCENES).toContain(s.beat?.scene);
    expect(s.beat?.rightId).toBe(s.current?.customerPhotoId);
    expect(portraitUrl(s.beat!.rightId!)).toBeTruthy();
    const leftover = s.orders.map((o) => o.id);
    s = finishOrder(s);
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
      s = finishOrder(s);
    }
    expect(s.delivered).toBe(3);
    expect(s.period).toBe('evening');
    expect(s.orders).toHaveLength(3);
    expect(s.beat?.title).toBe('傍晚回到站里');
  });

  it('收工后进入手账，第二天回到清晨站点', () => {
    let s = openStation(newJourney(3, '阿远', 'b'), 'noon');
    s = acceptOrder(s, s.orders[0].id);
    s = finishOrder(s);
    s = closeDay(s);
    expect(s.stage).toBe('journal');
    expect(s.journal.length).toBeGreaterThan(0);
    s = nextJourneyDay(s);
    expect(s.day).toBe(2);
    expect(s.stage).toBe('station');
    expect(s.period).toBe('morning');
    expect(s.riders.some((r) => r.id === 'azhen')).toBe(true);
    expect(s.usedEvents).toEqual([]);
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

describe('多场景与立绘映射', () => {
  it('每家餐饮店都落到取餐场景，并绑定老板立绘', () => {
    expect(MERCHANTS).toHaveLength(20);
    for (const m of MERCHANTS) {
      expect(SHOP_SCENES, m.id).toContain(shopScene(m.id));
      expect(MERCHANT_SHOP_SCENE[m.id], m.id).toBe(shopSceneOf(m.id));
      expect(portraitUrl(ownerPhotoOf(m.id)), m.id).toContain(`portrait_${MERCHANT_OWNER_PHOTO[m.id]}.webp`);
      expect(portraitUrl(m.owner.id), m.owner.id).toBeTruthy();
    }
    expect(new Set(MERCHANTS.map((m) => shopScene(m.id))).size).toBe(6);
  });

  it('花店、药房、宠物店、蛋糕工坊和酒店都有独立场景与立绘', () => {
    expect(SPECIAL_MERCHANTS.map((m) => m.id)).toEqual(['m_flower', 'm_pharmacy', 'm_pet']);
    expect(shopScene('m_flower')).toBe('shop_flower');
    expect(shopScene('m_pharmacy')).toBe('shop_pharmacy');
    expect(shopScene('m_pet')).toBe('shop_pet');
    expect(shopScene('m_cake')).toBe('shop_cake');
    expect(customerScene(HOTEL.id)).toBe('customer_hotel');
    expect(customerScene(HOSPITAL.id)).toBe('customer_hospital');
    expect(customerScene(BAR.id)).toBe('customer_bar');
    expect(customerScene(PARK.id)).toBe('customer_park');
    expect(portraitUrl('owner_florist')).toContain('portrait_owner_florist.webp');
    expect(portraitUrl('owner_pharmacist')).toContain('portrait_owner_pharmacist.webp');
    expect(portraitUrl('owner_pet')).toContain('portrait_owner_pet.webp');
    expect(portraitUrl('owner_cake')).toContain('portrait_owner_cake.webp');
    expect(portraitUrl('customer_couple')).toContain('portrait_customer_couple.webp');
    expect(portraitUrl('customer_nurse')).toContain('portrait_customer_nurse.webp');
    expect(portraitUrl('customer_singer')).toContain('portrait_customer_singer.webp');
    expect(portraitUrl('customer_groom')).toContain('portrait_customer_groom.webp');
    expect(portraitUrl('customer_guard')).toContain('portrait_customer_guard.webp');
    expect(portraitUrl('o_florist')).toContain('portrait_owner_florist.webp');
    expect(portraitUrl('o_pharma')).toContain('portrait_owner_pharmacist.webp');
    expect(portraitUrl('o_pet')).toContain('portrait_owner_pet.webp');
    expect(portraitUrl('o_cake')).toContain('portrait_owner_cake.webp');
    expect(portraitUrl('r_guard')).toContain('portrait_customer_guard.webp');
    expect(portraitUrl('r_singer')).toContain('portrait_customer_singer.webp');
    expect(sceneUrl('shop_flower')).toContain('scene_shop_flower.webp');
    expect(sceneUrl('shop_pharmacy')).toContain('scene_shop_pharmacy.webp');
    expect(sceneUrl('shop_pet')).toContain('scene_shop_pet.webp');
    expect(sceneUrl('shop_cake')).toContain('scene_shop_cake.webp');
    expect(sceneUrl('customer_hotel')).toContain('scene_customer_hotel.webp');
    expect(sceneUrl('customer_hospital')).toContain('scene_customer_hospital.webp');
    expect(sceneUrl('customer_bar')).toContain('scene_customer_bar.webp');
    expect(sceneUrl('customer_park')).toContain('scene_customer_park.webp');
    expect(sceneUrl('street_rain')).toContain('scene_street_rain.webp');
  });

  it('每栋楼都落到客户场景', () => {
    expect(BUILDINGS).toHaveLength(25);
    for (const b of BUILDINGS) {
      expect(CUSTOMER_SCENES, b.id).toContain(customerScene(b.id));
      expect(BUILDING_CUSTOMER_SCENE[b.id], b.id).toBe(customerSceneOf(b.id));
    }
    expect(new Set(BUILDINGS.map((b) => customerScene(b.id))).size).toBe(4);
  });

  it('同一班三张订单混排餐饮和特别物品，并尽量换场景', () => {
    for (const seed of [1, 5, 7, 11, 19, 42]) {
      const s = openStation(newJourney(seed, '阿远', 'a'), 'noon');
      const specials = s.orders.filter((o) => o.kind === 'special');
      expect(specials.length, `seed ${seed} specials`).toBeGreaterThanOrEqual(1);
      expect(specials.length, `seed ${seed} specials`).toBeLessThanOrEqual(2);
      expect(s.orders.some((o) => o.kind === 'food')).toBe(true);
      expect(new Set(s.orders.map(orderShopScene)).size, `seed ${seed} shops`).toBeGreaterThanOrEqual(2);
      expect(s.orders.some((o) => ['customer_home', 'customer_villa', 'customer_hotel'].includes(orderCustomerScene(o)))).toBe(true);
      for (const o of s.orders) {
        expect(o.tag).toBeTruthy();
        expect(portraitUrl(o.customerPhotoId), o.customer).toBeTruthy();
        expect(portraitUrl(ownerPhotoOf(o.merchantId))).toBeTruthy();
      }
    }
  });

  it('老板和客户头像都能解析到半写实立绘', () => {
    expect(portraitUrl('owner_chef')).toContain('portrait_owner_chef.webp');
    expect(portraitUrl('owner_auntie')).toContain('portrait_owner_auntie.webp');
    expect(portraitUrl('owner_barista')).toContain('portrait_owner_barista.webp');
    expect(portraitUrl('owner_bbq')).toContain('portrait_owner_bbq.webp');
    expect(portraitUrl('owner_florist')).toContain('portrait_owner_florist.webp');
    expect(portraitUrl('owner_pharmacist')).toContain('portrait_owner_pharmacist.webp');
    expect(portraitUrl('customer_couple')).toContain('portrait_customer_couple.webp');
    expect(portraitUrl('customer_office')).toContain('portrait_customer_office.webp');
    expect(portraitUrl('customer_student')).toContain('portrait_customer_student.webp');
    expect(portraitUrl('customer_mom')).toContain('portrait_customer_mom.webp');
    expect(portraitUrl('customer_elder')).toContain('portrait_customer_elder.webp');
    expect(portraitUrl('owner_pet')).toContain('portrait_owner_pet.webp');
    expect(portraitUrl('owner_cake')).toContain('portrait_owner_cake.webp');
    expect(portraitUrl('customer_guard')).toContain('portrait_customer_guard.webp');
    expect(portraitUrl('o_chen')).toContain('portrait_owner_chef.webp');
    expect(portraitUrl('r_student')).toContain('portrait_customer_student.webp');
    expect(portraitUrl('nobody')).toBeNull();
  });
});

describe('特别物品订单', () => {
  it('故事库覆盖鲜花、隐私闪送和更多生活急件', () => {
    const ids = ERRAND_STORIES.map((s) => s.id);
    expect(ids).toEqual(expect.arrayContaining(['flower', 'privacy', 'medicine', 'charger', 'cake', 'pet', 'umbrella', 'proposal', 'hospital', 'bar']));
    expect(ERRAND_STORIES.find((s) => s.id === 'flower')?.tag).toBe('鲜花急送');
    expect(ERRAND_STORIES.find((s) => s.id === 'privacy')?.tag).toBe('隐私闪送');
    expect(ERRAND_STORIES.find((s) => s.id === 'privacy')?.home.text).toContain('忘带了');
  });

  it('第一天午间就能刷到鲜花或隐私单，并能走完取送对话', () => {
    let flowerHit = false;
    let privacyHit = false;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
      let s = openStation(newJourney(seed, '阿远', 'a'), 'noon');
      const flower = s.orders.find((o) => o.storyId === 'flower');
      const privacy = s.orders.find((o) => o.storyId === 'privacy');
      if (flower && !flowerHit) {
        s = acceptOrder(s, flower.id);
        s = playUntil(s, 'shop');
        expect(s.beat?.scene).toBe('shop_flower');
        expect(s.beat?.title).toBe('取花束');
        expect(s.beat?.rightId).toBe('owner_florist');
        expect(s.beat?.text).toContain('贺卡');
        s = playUntil(s, 'home');
        expect(s.beat?.title).toBe('递上花束');
        expect(s.beat?.choices.some((c) => c.label.includes('暖心祝福'))).toBe(true);
        flowerHit = true;
      }
      s = openStation(newJourney(seed, '阿远', 'a'), 'noon');
      if (privacy && !privacyHit) {
        s = acceptOrder(s, privacy.id);
        s = playUntil(s, 'shop');
        expect(s.beat?.scene).toBe('shop_pharmacy');
        expect(s.beat?.title).toBe('取隐私急件');
        expect(s.beat?.rightId).toBe('owner_pharmacist');
        expect(s.beat?.text).toContain('别大声喊品名');
        s = playUntil(s, 'home');
        expect(s.beat?.scene).toBe('customer_hotel');
        expect(s.beat?.rightId).toBe('customer_couple');
        expect(s.beat?.title).toBe('递上隐私袋');
        privacyHit = true;
      }
      if (flowerHit && privacyHit) break;
    }
    expect(flowerHit).toBe(true);
    expect(privacyHit).toBe(true);
  });
});

describe('中途事件', () => {
  it('事件库包含客户在洗澡和场景向插曲，且选项完整', () => {
    const ids = JOURNEY_EVENTS.map((e) => e.id);
    expect(ids).toContain('shower');
    expect(ids).toContain('shop_rush');
    expect(ids).toContain('street_rain');
    expect(ids).toContain('office_meeting');
    expect(ids).toContain('baby_sleep');
    expect(ids).toContain('gate_register');
    expect(ids).toContain('guard_ask');
    expect(ids).toContain('rain_ride');
    expect(ids).toContain('shop_towel');
    expect(ids).toContain('kitten_draw');
    const shower = JOURNEY_EVENTS.find((e) => e.id === 'shower')!;
    expect(shower.title).toBe('客户在洗澡');
    expect(shower.tag).toBe('门口小状况');
    expect(shower.choices).toHaveLength(3);
    expect(shower.text).toContain('我在洗澡');
    for (const ev of JOURNEY_EVENTS) {
      expect(ev.choices.length, ev.id).toBeGreaterThanOrEqual(2);
      expect(ev.choices.length, ev.id).toBeLessThanOrEqual(3);
    }
  });

  it('前几单的居家或公寓门口容易遇到客户在洗澡', () => {
    let hit = false;
    for (const seed of [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24]) {
      let s = openStation(newJourney(seed, '阿远', 'a'), 'noon');
      const order = s.orders.find((o) => ['customer_home', 'customer_villa'].includes(orderCustomerScene(o)));
      if (!order) continue;
      s = acceptOrder(s, order.id);
      s = playUntil(s, 'home');
      if (s.beat?.eventId === 'shower') {
        hit = true;
        expect(s.beat.title).toBe('客户在洗澡');
        expect(s.beat.eventTag).toBe('门口小状况');
        expect(s.beat.choices).toHaveLength(3);
        expect(s.beat.speakerName).toBe(s.current?.customer);
        expect(portraitUrl(s.beat.speakerId)).toBeTruthy();
        const notes = s.beat.choices.map((c) => c.note);
        expect(notes.some((n) => n?.includes('鞋柜'))).toBe(true);
        s = playChoice(s);
        expect(s.today.some((x) => x.moment.includes('洗澡') || x.moment.includes('鞋柜') || x.moment.includes('门把手') || x.moment.includes('门口'))).toBe(true);
        break;
      }
    }
    expect(hit).toBe(true);
  });

  it('同一天内中途事件不重复', () => {
    let s = openStation(newJourney(9, '阿远', 'a'), 'noon');
    const seen: string[] = [];
    for (let n = 0; n < 3; n++) {
      s = acceptOrder(s, s.orders[0].id);
      let guard = 0;
      while (s.stage !== 'station' && guard++ < 24) {
        if (s.beat?.eventId) seen.push(s.beat.eventId);
        s = playChoice(s);
      }
    }
    expect(new Set(seen).size).toBe(seen.length);
  });
});

describe('素材路径', () => {
  it('立绘和场景都走相对静态目录', () => {
    expect(portraitUrl('player_a')).toContain('assets/portraits/portrait_player_a.webp');
    expect(sceneUrl('station')).toContain('assets/scenes/scene_station.webp');
    expect(sceneUrl('shop_bbq')).toContain('assets/scenes/scene_shop_bbq.webp');
    expect(sceneUrl('customer_villa')).toContain('assets/scenes/scene_customer_villa.webp');
    expect(sceneUrl('shop_flower')).toContain('assets/scenes/scene_shop_flower.webp');
    expect(sceneUrl('customer_hotel')).toContain('assets/scenes/scene_customer_hotel.webp');
    expect(sceneUrl('street_rain')).toContain('assets/scenes/scene_street_rain.webp');
    expect(sceneUrl('shop_pet')).toContain('assets/scenes/scene_shop_pet.webp');
    expect(sceneUrl('customer_park')).toContain('assets/scenes/scene_customer_park.webp');
    expect(assetUrl('assets/scenes/scene_station.webp').includes('assets/scenes/scene_station.webp')).toBe(true);
  });
});

describe('天气、图鉴与新故事线', () => {
  it('第一天傍晚固定细雨，骑行切到雨夜街道', () => {
    let s = openStation(newJourney(5, '阿远', 'a'), 'noon');
    expect(['clear', 'breeze']).toContain(s.weatherNoon);
    for (let n = 0; n < 3; n++) {
      s = acceptOrder(s, s.orders[0].id);
      s = finishOrder(s);
    }
    expect(s.period).toBe('evening');
    expect(s.weatherEvening).toBe('rain');
    expect(currentWeather(s)).toBe('rain');
    s = acceptOrder(s, s.orders[0].id);
    expect(s.stage).toBe('street');
    expect(s.beat?.scene).toBe('street_rain');
    expect(s.beat?.title).toMatch(/雨/);
  });

  it('居家小区阶段会亮出保安大叔立绘', () => {
    let hit = false;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
      let s = openStation(newJourney(seed, '阿远', 'a'), 'noon');
      const order = s.orders.find((o) => ['customer_home', 'customer_villa'].includes(orderCustomerScene(o)));
      if (!order) continue;
      s = acceptOrder(s, order.id);
      s = playUntil(s, 'community');
      expect(s.beat?.rightId).toBe('customer_guard');
      expect(s.beat?.speakerName).toBe('老张');
      expect(portraitUrl(s.beat!.rightId!)).toContain('portrait_customer_guard.webp');
      expect(s.album.some((x) => x.id === 'customer_guard')).toBe(true);
      hit = true;
      break;
    }
    expect(hit).toBe(true);
  });

  it('送完一单后图鉴会收录遇见的人', () => {
    let s = openStation(newJourney(7, '阿远', 'a'), 'noon');
    expect(s.album).toEqual([]);
    expect(ALBUM_PEOPLE.length).toBe(17);
    s = acceptOrder(s, s.orders[0].id);
    s = finishOrder(s);
    expect(s.album.length).toBeGreaterThan(0);
    expect(s.album.every((x) => ALBUM_PEOPLE.some((p) => p.id === x.id))).toBe(true);
    const saved = deserializeJourney(serializeJourney(s))!;
    expect(saved.album.length).toBe(s.album.length);
    expect(saved.weatherEvening).toBe(s.weatherEvening);
  });

  it('新故事线能走到宠物店、蛋糕工坊、公园、医院或清吧', () => {
    const want = {
      pet: { shop: 'shop_pet', photo: 'owner_pet', home: ['customer_home', 'customer_villa'] },
      proposal: { shop: 'shop_cake', photo: 'owner_cake', home: ['customer_park'] },
      hospital: { shop: 'shop_noodle', photo: 'owner_chef', home: ['customer_hospital'] },
      bar: { shop: 'shop_pharmacy', photo: 'owner_pharmacist', home: ['customer_bar'] },
    } as const;
    const hit = new Set<string>();
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]) {
      let s = openStation(newJourney(seed, '阿远', 'a'), 'noon');
      for (let n = 0; n < 3; n++) {
        s = acceptOrder(s, s.orders[0].id);
        s = finishOrder(s);
      }
      for (const order of s.orders) {
        const spec = order.storyId ? want[order.storyId as keyof typeof want] : null;
        if (!spec || hit.has(order.storyId!)) continue;
        let t = acceptOrder(s, order.id);
        t = playUntil(t, 'shop');
        expect(t.beat?.scene).toBe(spec.shop);
        expect(t.beat?.rightId).toBe(spec.photo);
        t = playUntil(t, 'home');
        expect(spec.home).toContain(t.beat?.scene);
        hit.add(order.storyId!);
      }
      if (hit.size === 4) break;
    }
    expect([...hit].sort()).toEqual(['bar', 'hospital', 'pet', 'proposal']);
  });
});

const FOOD_SHOP_SCENE_LIST: string[] = ['shop_noodle', 'shop_tea', 'shop_bbq', 'shop_bakery', 'shop_mart'];

describe('剧情和人物对得上', () => {
  it('写到炒锅、颠勺的店里事件只会出现在小馆或烧烤摊', () => {
    for (const ev of JOURNEY_EVENTS.filter((e) => e.stage === 'shop')) {
      const text = [ev.text, ...ev.choices.map((c) => c.result)].join('');
      if (/炒|锅|颠勺/.test(text)) {
        expect(ev.shopScenes, ev.id).toBeTruthy();
        for (const sc of ev.shopScenes!) expect(['shop_noodle', 'shop_bbq'], ev.id).toContain(sc);
      }
    }
    expect(JOURNEY_EVENTS.find((e) => e.id === 'shop_rush')?.shopScenes).toEqual(['shop_noodle']);
  });

  it('每家餐饮店都有自己的取餐对话', () => {
    for (const m of MERCHANTS) {
      if (!FOOD_SHOP_SCENE_LIST.includes(shopScene(m.id) as string)) continue;
      expect(MERCHANT_TALK[m.id], m.id).toBeTruthy();
      expect(MERCHANT_TALK[m.id].choices.length, m.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('急件收件人的称呼和立绘性别一致', () => {
    for (let seed = 1; seed <= 60; seed++) {
      let s = openStation(newJourney(seed, '阿远', 'a'), 'noon');
      for (const o of s.orders) expect(nameFitsPhoto(o.customer, o.customerPhotoId), `${seed} ${o.customer} ${o.customerPhotoId}`).toBe(true);
      s = openStation(s, 'evening');
      for (const o of s.orders) expect(nameFitsPhoto(o.customer, o.customerPhotoId), `${seed} ${o.customer} ${o.customerPhotoId}`).toBe(true);
    }
  });

  it('熟客的餐从真卖这道菜的店里取，公园长椅没有门牌号', () => {
    for (let seed = 1; seed <= 80; seed++) {
      let s = openStation(newJourney(seed, '阿远', 'a'), 'noon');
      for (const period of ['noon', 'evening'] as const) {
        s = openStation(s, period);
        for (const o of s.orders) {
          if (o.kind === 'food') expect(journeyMerchant(o.merchantId).dishes, `${seed} ${o.dish}`).toContain(o.dish);
          if (orderCustomerScene(o) === 'customer_park') expect(o.room).toBe('');
        }
      }
    }
  });

  it('带台词限制的门口事件只落到合适的人身上', () => {
    expect(JOURNEY_EVENTS.find((e) => e.id === 'home_elder_phone')?.customerPhotos).toEqual(['customer_elder']);
    expect(JOURNEY_EVENTS.find((e) => e.id === 'baby_sleep')?.customerPhotos).toEqual(['customer_mom']);
    expect(JOURNEY_EVENTS.find((e) => e.id === 'elevator_repair')?.customerScenes).not.toContain('customer_park');
  });

  it('熟客都有三段故事和对得上的立绘，没有立绘的熟客不进池', () => {
    for (const [id, arc] of Object.entries(REGULAR_ARC)) {
      expect(arc.chapters, id).toHaveLength(3);
      expect(portraitUrl(arc.photo), id).toBeTruthy();
    }
    expect(REGULAR_ARC.r_worker).toBeFalsy();
    expect(REGULAR_ARC.r_kid.displayName).toBe('豆豆妈妈');
  });
});

describe('玩法：评价、体力、添置、小目标与结局', () => {
  it('送完一单会拿到星级评价和配送费', () => {
    let s = openStation(newJourney(7, '阿远', 'a'), 'noon');
    expect(s.money).toBe(0);
    expect(s.goal).toBeTruthy();
    s = acceptOrder(s, s.orders[0].id);
    expect(s.current?.quality).toBe(100);
    s = playUntil(s, 'home');
    s = choose(s, 0);
    expect(s.pendingResult).toContain('顾客评价');
    expect(s.lastRating?.stars).toBeGreaterThanOrEqual(1);
    s = continueBeat(s);
    expect(s.stage).toBe('station');
    expect(s.money).toBeGreaterThanOrEqual(8);
    expect(s.stars).toHaveLength(1);
  });

  it('路上花的时间会让餐品状态往下掉', () => {
    let s = openStation(newJourney(3, '阿远', 'a'), 'noon');
    s = acceptOrder(s, s.orders[0].id);
    s = choose(s, 0);
    expect(s.current!.quality).toBeLessThan(100);
  });

  it('骑手跑满体力后会累，换人能接着跑', () => {
    let s = openStation(newJourney(5, '阿远', 'a'), 'noon');
    expect(riderMaxStamina(s, 'me')).toBe(3);
    for (let n = 0; n < 3; n++) {
      s = acceptOrder(s, s.orders[0].id);
      s = finishOrder(s);
    }
    expect(riderTired(s, 'me')).toBe(true);
    expect(riderTired(s, 'xiaoman')).toBe(false);
    s = nextJourneyDay(closeDay(s));
    expect(riderTired(s, 'me')).toBe(false);
  });

  it('攒够钱可以在站里添置，添置过的不能再买', () => {
    let s = openStation(newJourney(9, '阿远', 'a'), 'noon');
    expect(canBuyUpgrade(s, 'thermo')).toBe(false);
    s = { ...s, money: 200 };
    s = buyUpgrade(s, 'thermo');
    expect(s.upgrades).toContain('thermo');
    expect(s.money).toBe(200 - UPGRADE.thermo.price);
    expect(canBuyUpgrade(s, 'thermo')).toBe(false);
    s = buyUpgrade(s, 'sign');
    expect(s.orders).toHaveLength(4);
    expect(riderMaxStamina(s, 'xiaoman')).toBe(2);
  });

  it('七天之后按这一周的表现给出结局', () => {
    let s = newJourney(13, '阿远', 'b');
    for (let d = 0; d < 7; d++) {
      s = openStation(s, 'noon');
      s = acceptOrder(s, s.orders[0].id);
      s = finishOrder(s);
      s = nextJourneyDay(closeDay(s));
    }
    expect(s.stage).toBe('ending');
    expect(s.ending).toBeTruthy();
    expect(s.endingText).toBeTruthy();
  });

  it('旧存档能接着玩', () => {
    const s = openStation(newJourney(21, '阿远', 'a'), 'noon');
    const old = JSON.parse(serializeJourney(s));
    old.version = 4;
    for (const k of ['money', 'stars', 'upgrades', 'goal', 'runs', 'regularVisits', 'merchantVisits', 'todayStats']) delete old[k];
    for (const o of old.orders) { delete o.quality; delete o.care; }
    const t = deserializeJourney(JSON.stringify(old))!;
    expect(t).toBeTruthy();
    expect(t.money).toBe(0);
    expect(t.orders[0].quality).toBe(100);
    const u = acceptOrder(t, t.orders[0].id);
    expect(u.stage).toBe('street');
  });
});

describe('玩法：心意、远近、连续五星与熟客回头', () => {
  it('每单都有心意，并且和备注不打架', () => {
    for (let seed = 1; seed <= 60; seed++) {
      let s = newJourney(seed, '阿远', 'a');
      for (const period of ['noon', 'evening'] as const) {
        s = openStation(s, period);
        for (const o of s.orders) {
          expect(o.wish, o.id).toBeTruthy();
          if (o.kind === 'food' && o.note.includes('不着急') && !o.regularId) expect(o.wish).not.toBe('fast');
          if (o.kind === 'food' && o.note.includes('放门口') && !o.regularId) expect(o.wish).not.toBe('warm');
        }
      }
    }
  });

  it('心意达成会多给小费，没达成会说明原因', () => {
    const base = playUntil(acceptOrder(openStation(newJourney(7, '阿远', 'a'), 'noon'), openStation(newJourney(7, '阿远', 'a'), 'noon').orders[0].id), 'home');
    const at = (care: number) => choose({ ...base, current: { ...base.current!, wish: 'steady', care, spilled: false, quality: 95 } }, 0);
    const hit = at(4);
    const miss = at(-9);
    expect(hit.lastRating?.wish).toBe(true);
    expect(hit.wishes).toBe(1);
    expect(hit.pendingResult).toContain('达成');
    expect(miss.lastRating?.wish).toBe(false);
    expect(miss.wishes).toBe(0);
    expect(miss.pendingResult).toContain('没赶上');
    expect(hit.warmth).toBe(miss.warmth + 2);
    expect(hit.money).toBeGreaterThan(miss.money);
    expect(wishMet('steady', { quality: 100, care: 5, spilled: true, warmth: 20 })).toBe(false);
  });

  it('越远配送费越高、出发时状态越低，电动车能抹平', () => {
    let far = false;
    for (let seed = 1; seed <= 40 && !far; seed++) {
      const s = openStation(newJourney(seed, '阿远', 'a'), 'noon');
      const o = s.orders.find((x) => orderDistance(x) === 'far');
      if (!o) continue;
      far = true;
      expect(orderPay(o)).toBe((o.kind === 'special' ? 12 : 6) + DISTANCE.far.pay);
      expect(acceptOrder(s, o.id).current!.quality).toBeLessThan(100);
      expect(acceptOrder({ ...s, upgrades: ['ebike'] }, o.id).current!.quality).toBe(100);
    }
    expect(far).toBe(true);
  });

  it('连续五星越多小费越多，四星不断，三星重来', () => {
    expect(nextStreak(3, 5)).toBe(4);
    expect(nextStreak(3, 4)).toBe(3);
    expect(nextStreak(3, 3)).toBe(0);
    expect([1, 2, 3, 9].map((n) => streakTip(n, 5))).toEqual([0, 1, 2, 4]);
    expect(streakTip(5, 4)).toBe(0);
  });

  it('清晨预报的天气，开工后不会变', () => {
    for (let seed = 1; seed <= 30; seed++) {
      let s = newJourney(seed, '阿远', 'a');
      s = nextJourneyDay(closeDay(s));
      const { weatherNoon, weatherEvening } = s;
      s = openStation(s, 'noon');
      while (s.period === 'noon') s = finishOrder(acceptOrder(s, s.orders[0].id));
      expect([s.weatherNoon, s.weatherEvening]).toEqual([weatherNoon, weatherEvening]);
    }
  });

  it('熟客目标当天一定有熟客单；同一天不重复来单，三段讲完不再重复', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const g = newJourney(seed, '阿远', 'a');
      g.goal = { id: 'regular', done: false };
      expect(openStation(g, 'noon').orders.some((o) => o.regularId), `seed ${seed}`).toBe(true);
      let s = newJourney(seed, '阿远', 'a');
      while (s.stage !== 'ending') {
        s = openStation(s, 'noon');
        while (s.orders.length) s = finishOrder(acceptOrder(s, s.orders[0].id));
        expect(new Set(s.todayStats.regularIds).size).toBe(s.todayStats.regularIds.length);
        s = nextJourneyDay(closeDay(s));
      }
      for (const v of Object.values(s.regularVisits)) expect(v).toBeLessThanOrEqual(3);
    }
  });

  it('大多数单的心意都达成，会走到「懂得每一扇门」', () => {
    const x = { avgStars: 4.8, delivered: 20, warmth: 100, familiarRegulars: 0, upgrades: 7, money: 500 };
    expect(pickEnding({ ...x, wishes: 16 }).id).toBe('understood');
    expect(pickEnding({ ...x, wishes: 5 }).id).toBe('five_star');
  });

  it('更新前的存档，没有心意的单也能送完', () => {
    const old = JSON.parse(serializeJourney(openStation(newJourney(21, '阿远', 'a'), 'noon')));
    for (const k of ['seenEvents', 'streak', 'bestStreak', 'wishes']) delete old[k];
    delete old.todayStats.wishes;
    delete old.todayStats.regularIds;
    for (const o of old.orders) { delete o.wish; delete o.warmth; }
    let s = deserializeJourney(JSON.stringify(old))!;
    s = playUntil(acceptOrder(s, s.orders[0].id), 'home');
    expect(orderWishMet(s.current!)).toBe(false);
    s = finishOrder(s);
    expect(s.delivered).toBe(1);
    expect(s.streak).toBeGreaterThanOrEqual(0);
    expect(Number.isFinite(s.money) && Number.isFinite(s.warmth)).toBe(true);
  });
});
