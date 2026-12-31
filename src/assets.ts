/** GitHub Pages 使用相对 base，静态资源必须走 BASE_URL。 */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || './';
  return `${base}${path.replace(/^\//, '')}`;
}

export const PHOTO_IDS = ['player_a', 'player_b', 'xiaoman', 'daliu', 'azhen', 'laosun', 'laozhou', 'fangdong'] as const;
export type PhotoId = typeof PHOTO_IDS[number];

export function portraitUrl(id: string): string | null {
  if ((PHOTO_IDS as readonly string[]).includes(id)) return assetUrl(`assets/portraits/portrait_${id}.webp`);
  return null;
}

export type SceneId =
  | 'station'
  | 'street_day'
  | 'street_evening'
  | 'shop_noodle'
  | 'shop_tea'
  | 'community_old'
  | 'community_modern'
  | 'customer_home';

export function sceneUrl(id: SceneId): string {
  return assetUrl(`assets/scenes/scene_${id}.webp`);
}
