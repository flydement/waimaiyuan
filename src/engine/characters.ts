import type { Character, PortraitSpec, RiderDef } from './types';

// 肤色 / 发色 / 底色：偏水彩的手绘色
export const SKIN = { light: '#F6D9C0', warm: '#EFC6A0', tan: '#D9A57A', deep: '#B97F57', pale: '#F8E3D2' };
export const HAIR = { black: '#2B2522', brown: '#5A3B2A', gray: '#9A9590', white: '#E4E0D8', dye: '#8A4B2E', blue: '#2F3A52' };

const P = (s: Partial<PortraitSpec> & Pick<PortraitSpec, 'outfit' | 'outfitColor' | 'bg'>): PortraitSpec => ({
  skin: SKIN.warm,
  face: 'oval',
  hair: 'short',
  hairColor: HAIR.black,
  eyes: 'dot',
  ...s,
});

/** 主角两套形象 */
export const PLAYER_LOOKS: Record<'a' | 'b', PortraitSpec> = {
  a: P({ hair: 'short', face: 'oval', outfit: 'rider', outfitColor: '#F2B63D', hat: 'helmet', hatColor: '#F2B63D', bg: '#F6E7C8', extras: ['bandage'] }),
  b: P({ hair: 'ponytail', face: 'round', skin: SKIN.light, outfit: 'rider', outfitColor: '#F2B63D', hat: 'helmet', hatColor: '#F2B63D', bg: '#F6E7C8' }),
};

export const NPCS: Record<string, Character> = {
  laozhou: {
    id: 'laozhou',
    name: '老周',
    role: '老站长，退休了也天天来站里喝茶',
    portrait: P({ hair: 'buzz', hairColor: HAIR.gray, face: 'square', skin: SKIN.tan, eyes: 'line', extras: ['wrinkles', 'stubble'], outfit: 'cardigan', outfitColor: '#7C8B6A', bg: '#E9DEC6', age: 'old' }),
  },
  jiaojing: {
    id: 'jiaojing',
    name: '交警小陈',
    role: '路口执勤的交警',
    portrait: P({ hair: 'short', face: 'oval', outfit: 'uniform', outfitColor: '#3F5872', hat: 'cap', hatColor: '#E9E4D6', bg: '#DCE6EC' }),
  },
  kefu: {
    id: 'kefu',
    name: '平台客服 07 号',
    role: '耳机里永远很温柔的声音',
    portrait: P({ hair: 'bob', face: 'round', skin: SKIN.light, outfit: 'shirt', outfitColor: '#7FB3C9', bg: '#E1EEF2', extras: ['earring'] }),
  },
  fangdong: {
    id: 'fangdong',
    name: '房东何姨',
    role: '配送站门面的房东',
    portrait: P({ hair: 'curly', hairColor: HAIR.dye, face: 'round', eyes: 'round', outfit: 'cardigan', outfitColor: '#B85C6B', bg: '#F2E0DA', extras: ['earring'], age: 'mid' }),
  },
};

/** 顾客路人：按片区挑一张脸 */
export const CUSTOMERS: Record<string, PortraitSpec[]> = {
  qilou: [
    P({ hair: 'bun', hairColor: HAIR.gray, eyes: 'line', extras: ['wrinkles'], outfit: 'cardigan', outfitColor: '#A3624A', bg: '#F1E2CF', age: 'old' }),
    P({ hair: 'side', outfit: 'tee', outfitColor: '#5E8C7B', bg: '#E5EEDF' }),
    P({ hair: 'bald', skin: SKIN.tan, eyes: 'sleepy', extras: ['beard'], outfit: 'pajama', outfitColor: '#C7B48A', bg: '#F3E8D2', age: 'old' }),
  ],
  office: [
    P({ hair: 'side', glasses: true, outfit: 'suit', outfitColor: '#3D4A5C', bg: '#E2E6EC' }),
    P({ hair: 'long', skin: SKIN.light, outfit: 'shirt', outfitColor: '#E7E1D6', bg: '#EDE6F0', extras: ['earring'] }),
    P({ hair: 'buzz', eyes: 'sleepy', outfit: 'hoodie', outfitColor: '#56607A', bg: '#E3E5EA', extras: ['sweat'] }),
  ],
  residence: [
    P({ hair: 'bob', skin: SKIN.light, eyes: 'round', outfit: 'pajama', outfitColor: '#E3A9B0', bg: '#F6E3E3' }),
    P({ hair: 'short', face: 'round', outfit: 'tee', outfitColor: '#7FA36B', bg: '#E9F0DE', extras: ['stubble'] }),
    P({ hair: 'twin', face: 'round', skin: SKIN.pale, eyes: 'round', outfit: 'tee', outfitColor: '#F0C04A', bg: '#FBF0D2', age: 'kid' }),
  ],
  village: [
    P({ hair: 'short', skin: SKIN.deep, outfit: 'tee', outfitColor: '#9C5B3B', bg: '#F0E0CC', extras: ['sweat'] }),
    P({ hair: 'ponytail', skin: SKIN.tan, outfit: 'apron', outfitColor: '#5F7FA0', bg: '#E2E9F0' }),
    P({ hair: 'curly', outfit: 'hoodie', outfitColor: '#3E3E46', bg: '#E6E2DE', eyes: 'sleepy' }),
  ],
  campus: [
    P({ hair: 'long', skin: SKIN.light, glasses: true, outfit: 'hoodie', outfitColor: '#9FB9D9', bg: '#E5ECF6' }),
    P({ hair: 'side', outfit: 'tee', outfitColor: '#E0745A', bg: '#F8E4DC', extras: ['freckles'] }),
    P({ hair: 'buzz', outfit: 'hoodie', outfitColor: '#4F6E57', bg: '#E1ECE3' }),
  ],
};

/** 骑手：主角之外的同事与候选人 */
export const RIDERS: RiderDef[] = [
  {
    id: 'xiaoman', name: '小满', age: 22, minDay: 1, signFee: 0, helmet: '#4FA3D9',
    traits: ['local', 'gentle'],
    bio: '老街土生土长，跟老周跑了两年。认得每一条巷子，也认得每一只狗。',
    quote: '站长，今天也是好天气！',
    portrait: P({ hair: 'short', face: 'round', skin: SKIN.light, eyes: 'round', outfit: 'rider', outfitColor: '#4FA3D9', hat: 'helmet', hatColor: '#4FA3D9', bg: '#DDEBF4', extras: ['freckles'] }),
  },
  {
    id: 'daliu', name: '大刘', age: 38, minDay: 1, signFee: 180, helmet: '#E05A47',
    traits: ['veteran', 'tough'],
    bio: '跑了八年，单王拿过三回。话少，送得稳。家里俩孩子念初中。',
    quote: '给我派远单，近的留给年轻人。',
    portrait: P({ hair: 'buzz', face: 'square', skin: SKIN.tan, eyes: 'line', extras: ['stubble'], outfit: 'rider', outfitColor: '#E05A47', bg: '#F4DEDA', age: 'mid' }),
  },
  {
    id: 'azhen', name: '阿珍', age: 29, minDay: 1, signFee: 150, helmet: '#E58FB0',
    traits: ['sweet'],
    bio: '以前在商场卖化妆品，嘴甜，顾客都爱给她五星。',
    quote: '笑一笑，好评就到手啦。',
    portrait: P({ hair: 'long', skin: SKIN.light, eyes: 'round', outfit: 'rider', outfitColor: '#E58FB0', bg: '#F8E1EA', extras: ['earring'] }),
  },
  {
    id: 'wanghao', name: '王浩', age: 20, minDay: 2, signFee: 100, helmet: '#7BC86C',
    traits: ['hasty'],
    bio: '刚从职校毕业，骑车飞快，就是总被交警叫住。',
    quote: '三分钟！我三分钟就到！',
    portrait: P({ hair: 'side', hairColor: HAIR.dye, face: 'long', outfit: 'rider', outfitColor: '#7BC86C', bg: '#E4F2DE', extras: ['bandage'] }),
  },
  {
    id: 'laosun', name: '老孙', age: 52, minDay: 3, signFee: 120, helmet: '#C9A36A',
    traits: ['honest', 'tough'],
    bio: '下岗前是厂里的质检员，每张小票都要核三遍。',
    quote: '慢一点不要紧，送错了才要紧。',
    portrait: P({ hair: 'side', hairColor: HAIR.gray, face: 'square', skin: SKIN.tan, glasses: true, extras: ['wrinkles'], outfit: 'rider', outfitColor: '#C9A36A', bg: '#F1E7D4', age: 'old' }),
  },
  {
    id: 'xiaoyu', name: '林小雨', age: 19, minDay: 3, signFee: 80, helmet: '#9C87D6',
    traits: ['student', 'sweet'],
    bio: '望江大学大二，晚上出来跑两小时，攒钱买相机。',
    quote: '下了课就来！只跑晚班哦。',
    portrait: P({ hair: 'twin', face: 'round', skin: SKIN.pale, eyes: 'round', outfit: 'hoodie', outfitColor: '#9C87D6', bg: '#ECE6F7' }),
  },
  {
    id: 'abu', name: '阿布', age: 24, minDay: 4, signFee: 90, helmet: '#F08A3C',
    traits: ['lost', 'tough'],
    bio: '刚从山里来临江，力气大，就是看不懂导航。',
    quote: '这条路……昨天好像不是这样的？',
    portrait: P({ hair: 'curly', skin: SKIN.deep, face: 'round', eyes: 'round', outfit: 'rider', outfitColor: '#F08A3C', bg: '#F6E3D2' }),
  },
  {
    id: 'zhoujie', name: '周姐', age: 41, minDay: 5, signFee: 140, helmet: '#5DB3A6',
    traits: ['honest', 'gentle'],
    bio: '孩子上了寄宿学校，她出来跑单。谁心情不好都爱找她聊。',
    quote: '饭要趁热送，话要慢慢说。',
    portrait: P({ hair: 'bun', face: 'oval', outfit: 'rider', outfitColor: '#5DB3A6', bg: '#DFF0EC', extras: ['mole'], age: 'mid' }),
  },
  {
    id: 'zihao', name: '宋子豪', age: 26, minDay: 6, signFee: 220, helmet: '#2E2E38',
    traits: ['hasty', 'veteran'],
    bio: '外号小黑，前单王，从别的站跳槽过来。脾气冲，本事大。',
    quote: '提成给够，单王就是你站的。',
    portrait: P({ hair: 'side', face: 'long', skin: SKIN.tan, eyes: 'line', outfit: 'rider', outfitColor: '#2E2E38', bg: '#E2E1E6', extras: ['earring'] }),
  },
  {
    id: 'lili', name: '莉莉', age: 23, minDay: 7, signFee: 130, helmet: '#F2D04B',
    traits: ['local', 'sweet'],
    bio: '新村长大，会说三种方言，跟小卖部黄叔是远房亲戚。',
    quote: '新村的门牌？我闭着眼都找得到。',
    portrait: P({ hair: 'ponytail', skin: SKIN.warm, eyes: 'round', outfit: 'rider', outfitColor: '#F2D04B', bg: '#FAF1D2', extras: ['freckles'] }),
  },
  {
    id: 'laoma', name: '老马', age: 45, minDay: 8, signFee: 160, helmet: '#6E8BC7',
    traits: ['veteran', 'gentle'],
    bio: '以前开出租，临江的路全在脑子里。爱哼粤剧。',
    quote: '路是死的，人是活的。',
    portrait: P({ hair: 'short', hairColor: HAIR.gray, face: 'square', eyes: 'line', extras: ['beard'], outfit: 'rider', outfitColor: '#6E8BC7', bg: '#E1E7F4', age: 'mid' }),
  },
  {
    id: 'aguang', name: '阿光', age: 31, minDay: 10, signFee: 110, helmet: '#B4654A',
    traits: ['tough', 'local'],
    bio: '白天在工地，晚上跑单。说是要给女儿攒学费。',
    quote: '累？睡一觉就好了。',
    portrait: P({ hair: 'buzz', skin: SKIN.deep, face: 'square', eyes: 'dot', outfit: 'rider', outfitColor: '#B4654A', bg: '#F1E0D6', extras: ['sweat'] }),
  },
];
