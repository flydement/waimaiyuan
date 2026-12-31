import { BUILDING, DISTRICT, MERCHANT, MERCHANTS } from './data';
import { REGULAR } from './regulars';
import type { BuildingDef, DistrictId } from './types';

export const SHOP_SCENES = ['shop_noodle', 'shop_tea', 'shop_bbq', 'shop_bakery', 'shop_mart'] as const;
export const CUSTOMER_SCENES = ['customer_home', 'customer_office', 'customer_dorm', 'customer_villa'] as const;
export type ShopSceneId = typeof SHOP_SCENES[number];
export type CustomerSceneId = typeof CUSTOMER_SCENES[number];

export const OWNER_PHOTOS = ['owner_chef', 'owner_auntie', 'owner_barista', 'owner_bbq'] as const;
export const CUSTOMER_PHOTOS = ['customer_office', 'customer_student', 'customer_mom', 'customer_elder'] as const;
export type OwnerPhotoId = typeof OWNER_PHOTOS[number];
export type CustomerPhotoId = typeof CUSTOMER_PHOTOS[number];

/** 20 家店精准落到 5 种取餐场景 */
export const MERCHANT_SHOP_SCENE: Record<string, ShopSceneId> = {
  m_changfen: 'shop_noodle',
  m_shaola: 'shop_noodle',
  m_dun: 'shop_noodle',
  m_xiaochao: 'shop_noodle',
  m_zhou: 'shop_noodle',
  m_zhujiao: 'shop_noodle',
  m_chaofen: 'shop_noodle',
  m_malatang: 'shop_noodle',
  m_shitang: 'shop_noodle',
  m_tangshui: 'shop_tea',
  m_naicha: 'shop_tea',
  m_xuezhang: 'shop_tea',
  m_zhachuan: 'shop_bbq',
  m_lengmian: 'shop_bbq',
  m_kafei: 'shop_bakery',
  m_qingshi: 'shop_bakery',
  m_bento: 'shop_bakery',
  m_cake: 'shop_bakery',
  m_guoqie: 'shop_mart',
  m_xiaomai: 'shop_mart',
};

/** 老板立绘：大厨 / 老板娘 / 年轻女店主 / 烧烤便利店男店主 */
export const MERCHANT_OWNER_PHOTO: Record<string, OwnerPhotoId> = {
  m_changfen: 'owner_chef',
  m_shaola: 'owner_chef',
  m_xiaochao: 'owner_chef',
  m_zhou: 'owner_chef',
  m_zhujiao: 'owner_chef',
  m_chaofen: 'owner_chef',
  m_tangshui: 'owner_auntie',
  m_dun: 'owner_auntie',
  m_bento: 'owner_auntie',
  m_malatang: 'owner_auntie',
  m_shitang: 'owner_auntie',
  m_naicha: 'owner_barista',
  m_qingshi: 'owner_barista',
  m_guoqie: 'owner_barista',
  m_cake: 'owner_barista',
  m_kafei: 'owner_bbq',
  m_xiaomai: 'owner_bbq',
  m_xuezhang: 'owner_bbq',
  m_zhachuan: 'owner_bbq',
  m_lengmian: 'owner_bbq',
};

/** 25 栋楼落到 4 种客户场景 */
export const BUILDING_CUSTOMER_SCENE: Record<string, CustomerSceneId> = {
  lj_enning: 'customer_home',
  lj_changshou: 'customer_home',
  lj_liwan: 'customer_home',
  lj_dishifu: 'customer_home',
  lj_baohua: 'customer_home',
  xc_dong3: 'customer_home',
  xc_xi2: 'customer_home',
  xc_pai8: 'customer_home',
  xc_beifang: 'customer_home',
  xc_nanjie: 'customer_home',
  ch_6: 'customer_home',
  ch_9: 'customer_home',
  jr_ifc: 'customer_office',
  jr_jiangbin: 'customer_office',
  jr_xinghai: 'customer_office',
  jr_chuanghui: 'customer_office',
  jr_mall: 'customer_office',
  dx_taoli: 'customer_dorm',
  dx_mingde: 'customer_dorm',
  dx_lib: 'customer_dorm',
  dx_market: 'customer_dorm',
  dx_grad: 'customer_dorm',
  ch_1: 'customer_villa',
  ch_3: 'customer_villa',
  ch_12: 'customer_villa',
};

export const REGULAR_CUSTOMER_PHOTO: Record<string, CustomerPhotoId> = {
  r_coder: 'customer_office',
  r_mom: 'customer_mom',
  r_granny: 'customer_elder',
  r_guard: 'customer_office',
  r_front: 'customer_office',
  r_huang: 'customer_office',
  r_worker: 'customer_office',
  r_tenant: 'customer_mom',
  r_student: 'customer_student',
  r_teacher: 'customer_elder',
  r_kid: 'customer_mom',
  r_singer: 'customer_student',
};

const OWNER_ID_PHOTO: Record<string, OwnerPhotoId> = Object.fromEntries(
  MERCHANTS.map((m) => [m.owner.id, MERCHANT_OWNER_PHOTO[m.id]]),
);

export function shopSceneOf(merchantId: string): ShopSceneId {
  return MERCHANT_SHOP_SCENE[merchantId] ?? 'shop_noodle';
}

export function customerSceneOf(buildingId: string): CustomerSceneId {
  return BUILDING_CUSTOMER_SCENE[buildingId] ?? 'customer_home';
}

export function ownerPhotoOf(merchantId: string): OwnerPhotoId {
  return MERCHANT_OWNER_PHOTO[merchantId] ?? 'owner_chef';
}

export function customerPhotoOf(buildingId: string, regularId?: string, elderHint = false): CustomerPhotoId {
  if (regularId && REGULAR_CUSTOMER_PHOTO[regularId]) return REGULAR_CUSTOMER_PHOTO[regularId];
  const scene = customerSceneOf(buildingId);
  if (scene === 'customer_office') return 'customer_office';
  if (scene === 'customer_dorm') return 'customer_student';
  if (scene === 'customer_villa') return 'customer_mom';
  return elderHint ? 'customer_elder' : 'customer_mom';
}

export function resolvePhotoId(id: string): string | null {
  if (OWNER_ID_PHOTO[id]) return OWNER_ID_PHOTO[id];
  if (REGULAR_CUSTOMER_PHOTO[id]) return REGULAR_CUSTOMER_PHOTO[id];
  if ((OWNER_PHOTOS as readonly string[]).includes(id)) return id;
  if ((CUSTOMER_PHOTOS as readonly string[]).includes(id)) return id;
  return null;
}

export function merchantsForShop(scene: ShopSceneId) {
  return MERCHANTS.filter((m) => shopSceneOf(m.id) === scene);
}

export function buildingsForCustomer(scene: CustomerSceneId): BuildingDef[] {
  return Object.values(BUILDING).filter((b) => customerSceneOf(b.id) === scene);
}

export function districtName(id: DistrictId): string {
  return DISTRICT[id].name;
}

export function ownerRoleLabel(merchantId: string): string {
  const m = MERCHANT[merchantId];
  return `${m.owner.name} · ${m.name}`;
}

export function customerRoleLabel(customer: string, buildingId: string): string {
  const b = BUILDING[buildingId];
  return `${customer} · ${DISTRICT[b.district].name}`;
}

export function regularName(regularId?: string): string | null {
  return regularId ? REGULAR[regularId]?.name ?? null : null;
}
