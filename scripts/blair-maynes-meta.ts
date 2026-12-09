/**
 * Hand-written Chinese copy for Blair Maynes's Nikon Imaging Recipes, condensed from his recipe page.
 * Keyed by the name stored inside each NP3 file (what the camera shows).
 */
import type { ThirdPartySetting } from "../src/lib/third-party/types.ts";

export interface BlairRecipeMeta {
  summary: string;
  details: string[];
  tips?: string[];
  mono?: boolean;
  settings: ThirdPartySetting[];
}

export const BLAIR_INTRO =
  "Blair Maynes 用 NX Studio 制作的一组尼康 Imaging Recipes，彩色和黑白都有。他的样片都是加了柔光镜（Tiffen Glimmer Glass 1 或 Black Pro Mist 1/4）拍的，所以画面会比裸拍更柔、高光带一点光晕。";

const DIFFUSION = { label: "柔光滤镜", value: "Glimmer Glass 1 或 Black Pro Mist 1/4" };
const COLOR_BASE = [
  { label: "White Balance", value: "Auto 2" },
  { label: "Active D-Lighting", value: "自动" },
];
const MONO_BASE = [{ label: "Active D-Lighting", value: "自动" }];
const DIFFUSION_TIP = "作者的样片都加了柔光镜；不加的话画面会更锐利，高光也不会有光晕。";
const GRAIN_TIP = "颗粒在 Zf、Z5IIc 上可以机内添加，其他机型可以在 NX Studio 里后期加。";

function grain(value: string): ThirdPartySetting {
  return { label: "Film Grain", value };
}

export const BLAIR_META: Record<string, BlairRecipeMeta> = {
  Chromex: {
    summary: "温暖、鲜艳、影调丰富的招牌方案，作者自己 Gallery 页面的照片全用它拍。",
    details: [
      "这是一款「有态度」的方案：整体偏暖，色彩鲜艳，影调层次丰富。",
      "作者个人喜欢给它加一点颗粒。他网站 Gallery 页面里的所有照片都是用这个方案拍的，可以当作它的代表作。",
    ],
    tips: ["加一点颗粒更有味道，样片用的是强度 2、尺寸小。", GRAIN_TIP, DIFFUSION_TIP],
    settings: [...COLOR_BASE, grain("按喜好（样片：强度 2，小）"), DIFFUSION],
  },
  Vita: {
    summary: "全能型日常方案：色彩浓而不腻，暗部宽容，什么光线、什么题材都能用。",
    details: [
      "作者口中的「全能选手」，为各种光线条件和各种摄影题材而设计。",
      "色彩浓郁但不过分，阴影部分处理得很宽容，不容易死黑，适合当作相机里的默认方案。",
    ],
    tips: ["样片没有加颗粒。", DIFFUSION_TIP],
    settings: [...COLOR_BASE, grain("按喜好（样片：关）"), DIFFUSION],
  },
  Clover: {
    summary: "泥土感与空气感并存，绿色偏蓝，拍人像格外出色。",
    details: [
      "画面有一种朴实的泥土感，同时又很通透、有空气感。",
      "绿色向蓝色偏移，让植物显得清冷，也让肤色更突出，作者认为它拍人像特别出色。",
    ],
    tips: ["人像首选。", "样片没有加颗粒。", DIFFUSION_TIP],
    settings: [...COLOR_BASE, grain("按喜好（样片：关）"), DIFFUSION],
  },
  Flagstone: {
    summary: "作者的「复古胶片」方案：柔和、低饱和、经典，加颗粒才算完整。",
    details: [
      "作者把它称作自己的「Vintage Film」方案：反差柔和、饱和度偏低，有一种经典的老照片感。",
      "他特别强调，这个方案加上颗粒才算完整。",
    ],
    tips: ["一定要加颗粒，样片用的是强度 3、中等尺寸。", GRAIN_TIP, DIFFUSION_TIP],
    settings: [...COLOR_BASE, grain("按喜好（样片：强度 3，中）"), DIFFUSION],
  },
  Cinemade: {
    summary: "作者版的电影青橙色调，为视频设计，拍照片同样好用。",
    details: [
      "作者对经典「青橙」（teal & orange）调色的诠释，这种色调因为许多电影而广为人知。",
      "它原本是为拍视频设计的，但用来拍照片效果也很好。",
    ],
    tips: ["拍视频时直接套用，省去后期调色。", "样片没有加颗粒。", DIFFUSION_TIP],
    settings: [...COLOR_BASE, grain("按喜好（样片：关）"), DIFFUSION],
  },
  "Helix BW": {
    summary: "纪实黑白：影调曲线平缓，高光不过曝，暗部不死黑。",
    mono: true,
    details: [
      "作者的「Documentary Monochrome」纪实黑白方案。",
      "色调曲线平缓均匀：高光不会过曝，阴影也不会被压死，保留完整的层次，适合记录性的街头和日常。",
    ],
    tips: ["样片没有加颗粒。", DIFFUSION_TIP],
    settings: [...MONO_BASE, grain("按喜好（样片：关）"), DIFFUSION],
  },
  "Clubhouse BW": {
    summary: "情绪黑白：深沉的黑色，强烈的高反差。",
    mono: true,
    details: ["作者的「Moody Monochrome」情绪黑白方案。", "黑色深沉，反差非常强烈，适合想要戏剧化、有冲击力的黑白画面。"],
    tips: ["和 Helix BW 搭配使用：一个保层次，一个要冲击力。", "样片没有加颗粒。", DIFFUSION_TIP],
    settings: [...MONO_BASE, grain("按喜好（样片：关）"), DIFFUSION],
  },
};
