/**
 * Hand-written Chinese copy for Scott Tucker's Nikon Z recipes, condensed from his blog posts.
 * - SCOTT_POSTS, keyed by post slug: series name and Chinese intro of the post.
 * - SCOTT_META, keyed by the NP3 file name without extension (as linked from the post):
 *   summary, details, tips, mono, and the camera settings the author recommends.
 */
import type { ThirdPartySetting } from "../src/lib/third-party/types.ts";

export interface ScottPost {
  series: string;
  intro: string;
}

export interface ScottRecipeMeta {
  summary: string;
  details: string[];
  tips?: string[];
  mono?: boolean;
  settings: ThirdPartySetting[];
}

const GRAIN_M1 = { label: "Film Grain", value: "开，中等 1" };
const GRAIN_M2 = { label: "Film Grain", value: "开，中等 2" };
const SHARED_GALLERY = "样片与同系列的其他版本共用，作者没有逐张标注用的是哪个版本。";
const LIGHTROOM_TIP = "在 Lightroom 导入 RAW 时不要勾选「相机设置」，否则 Flexible Color 方案会被错误套用，画面严重偏色。";

export const SCOTT_POSTS: Record<string, ScottPost> = {
  "scotts-polarchrome-recipe-for-nikon-z": {
    series: "PolarChrome",
    intro: "作者第一款专为偏振镜设计的尼康方案：所有用于调色的 RAW 都装着圆偏振镜拍摄。蓝色浓郁、白色偏冷，是一款经典的 Chrome 风格。",
  },
  "scotts-natura-recipe-for-nikon-z": {
    series: "Natura",
    intro: "一款不偏暖、不褪色的中庸日常方案，突出自然色彩、照顾肤色，给后续创作留出中性的底子。",
  },
  "scotts-leiter-film-recipe-for-nikon-z-cameras": {
    series: "Leiter",
    intro: "向 20 世纪街头摄影师 Saul Leiter 致敬：他常用过期 Kodachrome 和特殊冲洗配方拍出浓郁又压暗的彩色街景。这是作者在机内直出和 Lightroom 一键套用上的尽力还原。",
  },
  "scotts-gold-200-nikon-z-flexible-color-picture-control": {
    series: "Gold 200",
    intro: "作者富士 Kodak Gold 200 配方在尼康上的精神续作。主打暖调，白平衡用自然光自动或 Auto 2 时可以当作日常方案。",
  },
  "scotts-vintage-film-nikon-z-flexible-color-picture-control": {
    series: "Vintage Film",
    intro: "粉彩色的中间调、高光带一点青色、阴影偏暖，整体是褪色的老相册感。另有反差更高的 HI 版本。",
  },
  "scotts-ilford-400-film-recipe-for-nikon-z": {
    series: "Ilford 400",
    intro: "作者的第一批尼康 Picture Control，专为 Nikon Zf 固件 3.0 新增的胶片颗粒功能打造，追求 Ilford 黑白胶卷的质感。共三个反差版本。",
  },
};

export const SCOTT_META: Record<string, ScottRecipeMeta> = {
  "Scott-s-PolarChrome": {
    summary: "为偏振镜打造的冷调 Chrome 方案：天空蓝色深沉，白色干净，肤色依然讨喜。",
    details: [
      "作者发现偏振镜是拍出浓郁色彩、尤其是深蓝天空的「作弊码」。但他以前的方案都是用没装偏振镜的照片调出来的，所以这一款从头开始，全部基于装了 Maven 圆偏振镜的 RAW 制作。",
      "这也是他第一次尝试偏冷的「Chrome」风格：大部分样片的色温在 4900K–5100K 之间，重点放在蓝色和其他冷色上，同时保留干净的白色和自然的肤色。",
      "想要暖一点，白天把色温调到 5500K 即可。不装偏振镜也能用，只是天空不会那么浓。",
    ],
    tips: ["配合圆偏振镜或线偏振镜使用效果最好。", "白平衡跟着太阳走：烈日下 4900K，日落时逐渐调到 5300K。"],
    settings: [
      { label: "Active D-Lighting", value: "低" },
      GRAIN_M1,
      { label: "Exposure Compensation", value: "+1/3 ～ +1/2" },
      { label: "White Balance", value: "4900K（强日光）→ 5300K（日落）" },
    ],
  },
  "Scott-s-Natura": {
    summary: "中性的日常方案：突出自然色彩、照顾肤色，冷暖全靠白平衡控制。",
    details: [
      "一款「中间路线」的方案：不刻意偏暖，也不走褪色风，而是强调自然的色彩和好看的肤色，适合日常随手拍。",
      "白色主要由白平衡决定：用 A0 拍会是很冷的方案，改成阴天白平衡就能明显变暖。边拍边调白平衡，可以得到很多种结果。",
    ],
    tips: ["大多数情况下用自然光自动白平衡。", "动态 D-Lighting 开到标准或高，再加 1/3～2/3 档曝光，画面更通透。"],
    settings: [
      { label: "Active D-Lighting", value: "标准 ～ 高" },
      GRAIN_M1,
      { label: "Exposure Compensation", value: "+1/3 ～ +2/3" },
      { label: "White Balance", value: "自然光自动" },
    ],
  },
  "Scott-s-Leiter": {
    summary: "致敬 Saul Leiter 的过期 Kodachrome 街拍：深沉暖蓝、饱和红色、柔和如画。",
    details: [
      "灵感来自 Saul Leiter 的彩色街头摄影。作者坦言，Leiter 用过期 Kodachrome 和独特冲洗工艺得到的色彩无法精确复刻，这只是他的最佳尝试。",
      "调色重点：蓝色深沉且偏暖，红色鲜艳饱和，绿色深而带泥土感，黄色收敛但依然显眼。肤色比 Leiter 原作处理得更平衡，没有那么红或发白。",
      "这是作者最柔和的方案，清晰度设为 -2.0，刻意削弱锐利的细节，接近 Leiter 彩色作品里的绘画感。机内颗粒会让画面更软。",
      "最适合城市街景，画面里有 2～3 种强烈的原色时效果最好；不适合人像或大片绿植。",
    ],
    tips: [
      "白平衡是这个方案最关键的设置：太阳在天上时用晴天 0/0，太阳下山后改用阴天。",
      "最好在太阳位于身后或头顶时拍。因为色度推得很高，画面里有直射光或天空渐变时，色块之间会出现生硬的分界。",
      "不要用来拍人像或大脸特写，嘴唇颜色可能会怪。",
      "动态 D-Lighting 平时关闭，只有反差极大且主体在阴影里时才打开。",
    ],
    settings: [
      { label: "Active D-Lighting", value: "关" },
      GRAIN_M1,
      { label: "Exposure Compensation", value: "-0.3 ～ 0" },
      { label: "White Balance", value: "晴天 0/0（日落后改阴天）" },
    ],
  },
  "Scott-s-Leiter-CLR": {
    summary: "Leiter 的常规清晰度版本：同样的色彩，细节更锐利。",
    details: [
      "与 Scott's Leiter 色彩相同，只是把清晰度从 -2.0 调回作者其他方案常用的 -0.75，不那么柔、细节更多。",
      "如果觉得标准版太软，或者打算再叠加机内颗粒，可以用这一版。适用场景同样是有强烈原色的城市街景。",
      SHARED_GALLERY,
    ],
    tips: [
      "白平衡是关键：太阳在天上时用晴天 0/0，太阳下山后改用阴天。",
      "太阳在身后或头顶时拍效果最好，避免画面里有直射光。",
    ],
    settings: [
      { label: "Active D-Lighting", value: "关" },
      GRAIN_M1,
      { label: "Exposure Compensation", value: "-0.3 ～ 0" },
      { label: "White Balance", value: "晴天 0/0（日落后改阴天）" },
    ],
  },
  "Scott-s-Gold-200": {
    summary: "温暖的柯达 Gold 200 风日常方案：日出日落时最出彩，高光柔和、肤色红润。",
    details: [
      "作者富士 Kodak Gold 200 配方的尼康版续作，主打暖色调。",
      "绿色和蓝色的基础参考了 Stephen Morais 的 Cubano 方案，但黄色、红色完全重做，色调曲线也大幅修改。",
      "白平衡用作者推荐的自然光自动 A5.0 时最有「原汁原味」的暖意；换成 Auto 2 A0/G0 则更中性，但依然偏暖，适合日常各种场景。",
    ],
    tips: [
      "日出、日落时效果最好，高光柔和，肤色饱满。",
      "动态 D-Lighting 开到低或标准时，曝光补偿调到 -0.3。",
      "作者在 2025-12-23 修正过文件，下载的是新版。",
    ],
    settings: [
      { label: "Active D-Lighting", value: "低 ～ 标准" },
      { label: "Film Grain", value: "开，中等 1 或 2" },
      { label: "Exposure Compensation", value: "0（开 D-Lighting 时 -0.3）" },
      { label: "White Balance", value: "自然光自动 A5.0 G0（或 Auto 2 A0 G0）" },
    ],
  },
  "Scott-s-Vintage-Film": {
    summary: "老相册感：粉彩中间调、高光带青、阴影偏暖，整体褪色。",
    details: [
      "中间调是粉彩般的粉色，高光透出一点青色，阴影偏暖，整体是褪色的复古质感，像父母那辈的老相册。",
      "蓝色被推向青色，阴影和高光里都带着奶油般的棕色调。",
      "白天用阴天或阴影白平衡，日落和蓝调时刻的照片会特别出彩。",
    ],
    tips: [
      "白天用阴天或阴影白平衡；觉得太暖就退到 6700K 左右。",
      "动态 D-Lighting 会降低反差，所以曝光补偿常设在 +1/3 或 +2/3。",
    ],
    settings: [
      { label: "Active D-Lighting", value: "标准（反差极大时用高）" },
      GRAIN_M2,
      { label: "Exposure Compensation", value: "+1/3 ～ +2/3" },
      { label: "White Balance", value: "阴天或阴影（太暖时约 6700K）" },
    ],
  },
  "Scott-s-Vintage-Film-HI": {
    summary: "Vintage Film 的高反差版：色调相同，高光更亮、画面更有冲击力，适合阴天。",
    details: [
      "与 Vintage Film 色调相同，粉彩中间调、青色高光、暖色阴影，但反差更高、高光更亮，画面更「冲」。",
      "作者推荐在阴天使用，用额外的反差弥补平淡的光线。",
      SHARED_GALLERY,
    ],
    tips: ["阴天首选这一版。", "白天用阴天或阴影白平衡；觉得太暖就退到 6700K 左右。"],
    settings: [
      { label: "Active D-Lighting", value: "标准（反差极大时用高）" },
      GRAIN_M2,
      { label: "Exposure Compensation", value: "+1/3 ～ +2/3" },
      { label: "White Balance", value: "阴天或阴影（太暖时约 6700K）" },
    ],
  },
  "Scott-s-Ilford-400": {
    summary: "Ilford 400 黑白的高反差版：影调有力，搭配机内颗粒很有胶片味。",
    mono: true,
    details: [
      "作者的第一款尼康 Picture Control，专为 Nikon Zf 固件 3.0 的胶片颗粒功能开发，追求 Ilford 黑白胶卷的直出质感。",
      "三个版本中反差最高的一个，基于 Flexible Color 制作。另外两个低、中反差版本更接近扫描胶片的效果。",
      SHARED_GALLERY,
    ],
    tips: [
      "所有黑白方案作者都把白平衡手动设为 10000K，让白色更亮。",
      "动态 D-Lighting 会降低反差，所以曝光补偿常设在 +1/3 或 +2/3。",
      LIGHTROOM_TIP,
    ],
    settings: [
      { label: "Active D-Lighting", value: "标准（反差极大时用高）" },
      GRAIN_M2,
      { label: "Exposure Compensation", value: "+1/3 ～ +2/3" },
      { label: "White Balance", value: "10000K" },
    ],
  },
  "Scott-s-Ilford-400-MID": {
    summary: "Ilford 400 黑白的中反差版：介于平淡与有力之间，像扫描出来的胶片。",
    mono: true,
    details: [
      "Ilford 400 三个版本中的中间档，反差适中，更接近扫描胶片的观感。",
      "如果标准版太硬、LO 版又太灰，可以从这一版开始。",
      SHARED_GALLERY,
    ],
    tips: ["白平衡手动设为 10000K，让白色更亮。", LIGHTROOM_TIP],
    settings: [
      { label: "Active D-Lighting", value: "低" },
      GRAIN_M2,
      { label: "Exposure Compensation", value: "+1/3" },
      { label: "White Balance", value: "10000K" },
    ],
  },
  "Scott-s-Ilford-400-LO": {
    summary: "Ilford 400 黑白的低反差版：平淡柔和，保留最多的影调层次。",
    mono: true,
    details: [
      "Ilford 400 三个版本中反差最低的一个，画面平淡柔和，像刚扫描、还没加反差的黑白负片。",
      "层次保留得最多，适合想在后期再加反差的人，或高反差的强光场景。",
      SHARED_GALLERY,
    ],
    tips: ["这一版不开动态 D-Lighting，曝光保持 0。", "白平衡手动设为 10000K，让白色更亮。", LIGHTROOM_TIP],
    settings: [
      { label: "Active D-Lighting", value: "关" },
      GRAIN_M2,
      { label: "Exposure Compensation", value: "0" },
      { label: "White Balance", value: "10000K" },
    ],
  },
};
