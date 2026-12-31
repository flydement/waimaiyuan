import { resolvePhotoId } from './engine/cast';

/** GitHub Pages 使用相对 base，静态资源必须走 BASE_URL。 */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || './';
  return `${base}${path.replace(/^\//, '')}`;
}

export const PHOTO_IDS = [
  'player_a', 'player_b', 'xiaoman', 'daliu', 'azhen', 'laosun', 'laozhou', 'fangdong',
  'owner_chef', 'owner_auntie', 'owner_barista', 'owner_bbq', 'owner_florist', 'owner_pharmacist',
  'customer_office', 'customer_student', 'customer_mom', 'customer_elder', 'customer_couple',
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
  | 'shop_noodle'
  | 'shop_tea'
  | 'shop_bbq'
  | 'shop_bakery'
  | 'shop_mart'
  | 'shop_flower'
  | 'shop_pharmacy'
  | 'community_old'
  | 'community_modern'
  | 'customer_home'
  | 'customer_office'
  | 'customer_dorm'
  | 'customer_villa'
  | 'customer_hotel';

export function sceneUrl(id: SceneId): string {
  return assetUrl(`assets/scenes/scene_${id}.webp`);
}
