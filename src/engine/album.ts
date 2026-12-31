export type AlbumKind = 'owner' | 'customer' | 'guard';

export interface AlbumPerson {
  id: string;
  name: string;
  role: string;
  photoId: string;
  kind: AlbumKind;
}

export interface AlbumUnlock {
  id: string;
  fragments: string[];
}

/** 烟火图鉴：老板、顾客与小区保安。骑手和站里的人不算收集对象。 */
export const ALBUM_PEOPLE: AlbumPerson[] = [
  { id: 'owner_chef', name: '灶上师傅', role: '烟火小馆老板', photoId: 'owner_chef', kind: 'owner' },
  { id: 'owner_auntie', name: '店里阿姨', role: '糖水与家常菜老板娘', photoId: 'owner_auntie', kind: 'owner' },
  { id: 'owner_barista', name: '吧台店员', role: '饮品与轻食店主', photoId: 'owner_barista', kind: 'owner' },
  { id: 'owner_bbq', name: '夜市店主', role: '烧烤与便利店老板', photoId: 'owner_bbq', kind: 'owner' },
  { id: 'owner_florist', name: '林夏', role: '花间集花艺女老板', photoId: 'owner_florist', kind: 'owner' },
  { id: 'owner_pharmacist', name: '沈药师', role: '康宁 24H 药房夜班药师', photoId: 'owner_pharmacist', kind: 'owner' },
  { id: 'owner_pet', name: '阿柚', role: '橘猫生活馆店主', photoId: 'owner_pet', kind: 'owner' },
  { id: 'owner_cake', name: '甜甜', role: '甜心蛋糕工坊甜品师', photoId: 'owner_cake', kind: 'owner' },
  { id: 'customer_office', name: '写字楼客人', role: '赶稿或开会的白领', photoId: 'customer_office', kind: 'customer' },
  { id: 'customer_student', name: '宿舍同学', role: '大学城的学生', photoId: 'customer_student', kind: 'customer' },
  { id: 'customer_mom', name: '居家客人', role: '家门口等餐的住户', photoId: 'customer_mom', kind: 'customer' },
  { id: 'customer_elder', name: '巷口老人', role: '等一句生日快乐的长辈', photoId: 'customer_elder', kind: 'customer' },
  { id: 'customer_couple', name: '酒店客人', role: '纪念日出行的年轻丈夫', photoId: 'customer_couple', kind: 'customer' },
  { id: 'customer_nurse', name: '夜班护士', role: '医院走廊里的陪护与值班人', photoId: 'customer_nurse', kind: 'customer' },
  { id: 'customer_singer', name: '驻唱歌手', role: '清吧里马上要登台的人', photoId: 'customer_singer', kind: 'customer' },
  { id: 'customer_groom', name: '准新郎', role: '江畔长椅旁紧张的求婚人', photoId: 'customer_groom', kind: 'customer' },
  { id: 'customer_guard', name: '老张', role: '爱唠叨的小区保安大叔', photoId: 'customer_guard', kind: 'guard' },
];

export const ALBUM_PERSON: Record<string, AlbumPerson> = Object.fromEntries(ALBUM_PEOPLE.map((p) => [p.id, p]));

export function albumPersonOf(photoId: string): AlbumPerson | null {
  return ALBUM_PERSON[photoId] ?? null;
}

export function unlockAlbum(album: AlbumUnlock[], photoId: string, fragment?: string): AlbumUnlock[] {
  const person = albumPersonOf(photoId);
  if (!person) return album;
  const next = album.map((x) => ({ ...x, fragments: [...x.fragments] }));
  const hit = next.find((x) => x.id === person.id);
  if (!hit) {
    next.push({ id: person.id, fragments: fragment ? [fragment] : [] });
    return next;
  }
  if (fragment && !hit.fragments.includes(fragment)) hit.fragments.push(fragment);
  return next;
}
