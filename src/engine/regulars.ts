import type { Character, PortraitSpec, RegularDef } from './types';
import { HAIR, SKIN } from './characters';
import { STORIES } from './content/stories';

const P = (s: Partial<PortraitSpec> & Pick<PortraitSpec, 'outfit' | 'outfitColor' | 'bg'>): PortraitSpec => ({
  skin: SKIN.warm, face: 'oval', hair: 'short', hairColor: HAIR.black, eyes: 'dot', ...s,
});

type Base = Character & { building: string; order: string };

/** 12 位常客。小传（3 段事件卡）写在 content/stories.ts */
export const REGULAR_BASE: Base[] = [
  { id: 'r_coder', name: '林一凡', role: '深夜点咖啡的程序员', building: 'jr_ifc', order: '冰美式',
    portrait: P({ hair: 'side', eyes: 'sleepy', glasses: true, outfit: 'hoodie', outfitColor: '#4A5568', bg: '#E2E6EE', extras: ['stubble'] }) },
  { id: 'r_mom', name: '苏晴', role: '带娃也不忘点甜品的妈妈', building: 'ch_3', order: '芋泥卷',
    portrait: P({ hair: 'ponytail', skin: SKIN.light, outfit: 'cardigan', outfitColor: '#D99A8B', bg: '#F7E4DE', extras: ['sweat'] }) },
  { id: 'r_granny', name: '梁婆婆', role: '独居、爱点粥的老太太', building: 'lj_changshou', order: '瑶柱白粥',
    portrait: P({ hair: 'bun', hairColor: HAIR.white, face: 'round', eyes: 'line', outfit: 'cardigan', outfitColor: '#7E6AA6', bg: '#ECE5F2', extras: ['wrinkles'], age: 'old' }) },
  { id: 'r_guard', name: '老张', role: '嘴硬心软的小区保安', building: 'ch_1', order: '猪脚饭',
    portrait: P({ hair: 'short', hairColor: HAIR.gray, face: 'square', skin: SKIN.tan, eyes: 'line', outfit: 'uniform', outfitColor: '#45536A', hat: 'guard', hatColor: '#45536A', bg: '#E1E4EA', extras: ['wrinkles'], age: 'mid' }) },
  { id: 'r_front', name: '小周', role: '写字楼前台', building: 'jr_jiangbin', order: '鸡胸沙拉',
    portrait: P({ hair: 'bob', skin: SKIN.light, eyes: 'round', outfit: 'suit', outfitColor: '#2F3E55', bg: '#E4E8F0', extras: ['earring'] }) },
  { id: 'r_huang', name: '黄叔', role: '新村小卖部老板', building: 'xc_beifang', order: '干炒牛河',
    portrait: P({ hair: 'short', hairColor: HAIR.gray, face: 'round', eyes: 'line', outfit: 'tee', outfitColor: '#4F86C6', bg: '#E1EAF4', extras: ['beard'], age: 'old' }) },
  { id: 'r_worker', name: '老韩', role: '每天点同一份猪脚饭的工人', building: 'xc_pai8', order: '猪脚饭',
    portrait: P({ hair: 'buzz', skin: SKIN.deep, face: 'square', outfit: 'tee', outfitColor: '#8A7A5C', bg: '#EEE6D6', extras: ['sweat', 'stubble'], age: 'mid' }) },
  { id: 'r_tenant', name: '小米', role: '总写错地址的新手租客', building: 'xc_xi2', order: '麻辣烫',
    portrait: P({ hair: 'long', skin: SKIN.pale, eyes: 'round', outfit: 'pajama', outfitColor: '#9CC7D8', bg: '#E3F0F4' }) },
  { id: 'r_student', name: '陈可可', role: '在图书馆考研的大四学生', building: 'dx_lib', order: '四季春',
    portrait: P({ hair: 'twin', glasses: true, skin: SKIN.light, outfit: 'hoodie', outfitColor: '#E3B05A', bg: '#FAF0D9' }) },
  { id: 'r_teacher', name: '何老师', role: '退休的语文老师', building: 'lj_baohua', order: '叉烧饭',
    portrait: P({ hair: 'side', hairColor: HAIR.white, glasses: true, face: 'long', eyes: 'line', outfit: 'shirt', outfitColor: '#E8E1CF', bg: '#EFE9DA', extras: ['wrinkles'], age: 'old' }) },
  { id: 'r_kid', name: '豆豆', role: '自己学着点外卖的小学生', building: 'ch_9', order: '番茄蛋饭',
    portrait: P({ hair: 'buzz', face: 'round', skin: SKIN.pale, eyes: 'round', outfit: 'tee', outfitColor: '#F28C5A', bg: '#FCE7DA', extras: ['bandage'], age: 'kid' }) },
  { id: 'r_singer', name: '阿杰', role: '夜市里的驻唱歌手', building: 'dx_market', order: '炸串拼盘',
    portrait: P({ hair: 'long', hairColor: HAIR.brown, face: 'long', outfit: 'tee', outfitColor: '#3B3B4A', bg: '#E6E2EC', extras: ['earring', 'stubble'] }) },
];

export const REGULARS: RegularDef[] = REGULAR_BASE.map((r) => ({ ...r, stages: STORIES[r.id] ?? [] }));
export const REGULAR: Record<string, RegularDef> = Object.fromEntries(REGULARS.map((r) => [r.id, r]));
