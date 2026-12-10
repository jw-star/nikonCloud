/**
 * "How to pick a recipe" guide, written from the official recipe descriptions.
 * Scene advice is only given where a description names the scene; everything else is
 * labelled as tone-only so readers know to try it themselves.
 */

export type GuideCatalog = "official" | "third";

export interface GuideRecipeRef {
  catalog: GuideCatalog;
  id: string;
  label: string;
}

export interface GuideEntry {
  title: string;
  /** What the description actually says, quoted or paraphrased. */
  basis: string;
  picks: GuideRecipeRef[];
}

export interface NamePart {
  part: string;
  example: string;
  meaning: string;
}

function official(id: string, label: string): GuideRecipeRef {
  return { catalog: "official", id, label };
}

function third(id: string, label: string): GuideRecipeRef {
  return { catalog: "third", id, label };
}

export const GUIDE_EXAMPLE_NAME = "Negative Film Red&Cyan 01b";

export const NAME_PARTS: NamePart[] = [
  { part: "颜色词", example: "Red&Cyan", meaning: "画面整体偏的色调，通常是「阴影色 & 高光色」，决定冷暖和情绪。" },
  { part: "数字", example: "01", meaning: "同一色调下的不同配方，数字之间没有强弱关系，多试几个挑顺眼的。" },
  {
    part: "字母",
    example: "a / b",
    meaning: "a 版本身压低了反差和饱和度，画面淡雅；b 版是加强版，反差和饱和度更高，清晰度也比 a 版高。",
  },
];

/** Scenes the official descriptions (or third-party authors) name explicitly. */
export const SCENE_ENTRIES: GuideEntry[] = [
  {
    title: "蓝天",
    basis: "Blue「突出天空的深蓝色」；Red&Cyan「与蓝色天空一起拍摄阴影时带来宁静感」；Yellow&Cyan 02a「蓝色天空被赋予独特的色彩」。",
    picks: [
      official("01HXE77A9Z5F3N9C5XV7P60ECZ", "Blue 01a"),
      official("01HXE77A2K6K6Z4HYFGVMV42TM", "Blue 01b"),
      official("01HXE77966V8FJYVXP1R7CPCWT", "Red&Cyan 01a"),
      official("01HXE778ZTZW1QE99J8CWXKJD8", "Red&Cyan 01b"),
      official("01HXE775X8CNFGMNTPMYZ0QYMD", "Yellow&Cyan 02a"),
    ],
  },
  {
    title: "日出日落",
    basis: "Yellow 01「生动鲜明地呈现日出和日落的景象」。",
    picks: [official("01HXE77AMQFSPRFZKZ24KZ4XDF", "Yellow 01a"), official("01HXE77AEVSPHAHFRCS43W73AR", "Yellow 01b")],
  },
  {
    title: "晴天日光",
    basis: "Yellow 03「给日光增添暖色调」，官方样片也是在晴天直射光下拍的。",
    picks: [official("01HXE778JYGDFQY9X9AP8H4G18", "Yellow 03a"), official("01HXE778FAMYVVJMKMQNF56YDG", "Yellow 03b")],
  },
  {
    title: "逆光、有光束",
    basis: "Cyan&Blue「强调光线的穿透感的通透氛围」，并整体压低暖色。",
    picks: [official("01HXE779MS5G098EA0EH9M4KZS", "Cyan&Blue 01a"), official("01HXE779AN00JPSQZFFSWFDBAM", "Cyan&Blue 01b")],
  },
  {
    title: "夜景、室内暖光",
    basis: "Tungsten Color「让典型的夜景看起来像电影场景」，要配合 3200K 左右的白平衡，官方样片用的是 3000K。",
    picks: [official("01HXE777XRC3T3FA8FNCV872H1", "Tungsten Color 01a"), official("01HXE777QD9B1067WMV45CX6PS", "Tungsten Color 01b")],
  },
  {
    title: "阴天、雨天",
    basis: "官方 Negative Film 系列没有针对阴雨天的说明；这几款是第三方作者明确说为阴雨天设计的。",
    picks: [
      third("serbanjpg-pro400h-std", "Fujicolor PRO 400H"),
      third("serbanjpg-fujicolor-s", "Fujicolor S"),
      third("scott-tucker-vintage-film-hi", "Vintage Film HI"),
    ],
  },
];

/** Recipes whose description only describes the tone, with no scene. */
export const TONE_ONLY_ENTRIES: GuideEntry[] = [
  {
    title: "清晰反差 + 怀旧青色",
    basis: "Cyan 01a：阴影加绿、高光加橙，压绿突出青。",
    picks: [official("01HXE775PCFTQPPJAX5ZRBGDTX", "Cyan 01a")],
  },
  {
    title: "通透",
    basis: "Green&Cyan：阴影加绿、高光加蓝，「透明蓝色彩营造通透感」。",
    picks: [official("01HXE779X9YPE9CZD2G07BDK7E", "Green&Cyan 01a"), official("01HXE779RR64H3G2SRMWR1FBAC", "Green&Cyan 01b")],
  },
  {
    title: "怀旧暖调",
    basis: "Yellow 02：阴影加黄绿、高光加洋红，整体强调暖色。",
    picks: [official("01HXE778TTF37VQ4ZE67GAX70G", "Yellow 02a"), official("01HXE778Q9JW9N49XFQ90F5PQP", "Yellow 02b")],
  },
  {
    title: "平静、低饱和",
    basis: "Yellow&Cyan 01a：少量调整亮度和色彩强度，营造平静氛围，也适合拍后再调色。",
    picks: [official("01HXE7761WQ0KT24DZ547E1AQD", "Yellow&Cyan 01a")],
  },
  {
    title: "魔幻色彩",
    basis: "Yellow&Green：「色彩与肉眼看到的不同」，阴影青、中间调洋红、高光绿。",
    picks: [official("01HXE7788BQFWRRP7NDXC156AV", "Yellow&Green 01a"), official("01HXE778320VAQMVG02C5ASZ5N", "Yellow&Green 01b")],
  },
];

export const GUIDE_TIPS: string[] = [
  "选 a 还是 b，主要看想要淡还是浓，和天气关系不大：尼康自己的 b 版样片大多是在晴天强光下拍的。",
  "「阴天用 b、强光用 a」只是常见的拍摄经验，官方说明里没有这样写。",
  "白平衡对色调影响很大。官方样片大多用「自然光自动」或 Auto 0，想复现样片效果就设成一样。",
  "说明里没写场景的配方，先在常拍的场景里各试一两张再决定。",
];

/** Keep only picks whose recipe is in the current catalogue (the official list changes with each scrape). */
export function availablePicks(
  picks: readonly GuideRecipeRef[],
  isAvailable: (ref: GuideRecipeRef) => boolean,
): GuideRecipeRef[] {
  return picks.filter(isAvailable);
}
