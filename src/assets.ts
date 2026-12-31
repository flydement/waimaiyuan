import { resolvePhotoId } from './engine/cast';

/** GitHub Pages 使用相对 base，静态资源必须走 BASE_URL。 */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || './';
  return `${base}${path.replace(/^\//, '')}`;
}

export const PHOTO_IDS = [
  'player_a', 'player_b', 'xiaoman', 'daliu', 'azhen', 'laosun', 'laozhou', 'fangdong',
  'owner_chef', 'owner_auntie', 'owner_barista', 'owner_bbq', 'owner_florist', 'owner_pharmacist',
  'owner_pet', 'owner_cake',
  'customer_office', 'customer_student', 'customer_mom', 'customer_elder', 'customer_couple',
  'customer_nurse', 'customer_singer', 'customer_groom', 'customer_guard',
] as const;
export type PhotoId = typeof PHOTO_IDS[number];

export function portraitUrl(id: string): string | null {
  const photo = (PHOTO_IDS as readonly string[]).includes(id) ? id : resolvePhotoId(id);
  if (photo && (PHOTO_IDS as readonly string[]).includes(photo)) {
    return assetUrl(`assets/portraits/portrait_${photo}.webp`);
  }
  return null;
}

export type SceneId =
  | 'station'
  | 'street_day'
  | 'street_evening'
  | 'street_rain'
  | 'shop_noodle'
  | 'shop_tea'
  | 'shop_bbq'
  | 'shop_bakery'
  | 'shop_mart'
  | 'shop_flower'
  | 'shop_pharmacy'
  | 'shop_pet'
  | 'shop_cake'
  | 'community_old'
  | 'community_modern'
  | 'customer_home'
  | 'customer_office'
  | 'customer_dorm'
  | 'customer_villa'
  | 'customer_hotel'
  | 'customer_hospital'
  | 'customer_bar'
  | 'customer_park';

export function sceneUrl(id: SceneId): string {
  return assetUrl(`assets/scenes/scene_${id}.webp`);
}

const preloaded = new Set<string>();
/** 提前下载接下来会用到的图，换场景时背景和立绘不会空一下再出来。 */
export function preloadImages(urls: (string | null | undefined)[]): void {
  if (typeof Image === 'undefined') return;
  for (const url of urls) {
    if (!url || preloaded.has(url)) continue;
    preloaded.add(url);
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  }
}
