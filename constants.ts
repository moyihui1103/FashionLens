
import { ClothingCategory, ClothingItem, ModelType } from './types';

export const POSES = [
  { value: 'original', label: '保持原姿势 (Original)' },
  { value: 'Standing confidently, hands on hips', label: '自信站立/叉腰' },
  { value: 'Walking forward fashion runway style', label: 'T台走秀步' },
  { value: 'Sitting elegantly on a chair', label: '优雅坐姿' },
  { value: 'Leaning against a wall, casual', label: '休闲靠墙' },
  { value: 'Side profile view, looking over shoulder', label: '侧身回眸' },
];

export const BACKGROUNDS = [
  { value: 'original', label: '保持原背景 (Original)' },
  { value: 'Professional white photography studio background', label: '纯白摄影棚' },
  { value: 'Cyberpunk city street at night with neon lights', label: '赛博朋克霓虹街道' },
  { value: 'Sunny minimal interior with soft shadows', label: '极简阳光室内' },
  { value: 'Parisian street cafe, daylight', label: '巴黎街头咖啡馆' },
  { value: 'Nature garden with blurred bokeh background', label: '自然花园 (虚化)' },
];

export const ASPECT_RATIOS = [
  { value: '1:1', label: '1:1 (正方形)' },
  { value: '3:4', label: '3:4 (人像)' },
  { value: '4:3', label: '4:3 (横向)' },
  { value: '9:16', label: '9:16 (手机全屏)' },
  { value: '16:9', label: '16:9 (电影感)' },
];

export const TUCK_STYLES = [
  { value: 'original', label: '默认/不指定' },
  { value: 'untucked', label: '不塞进裤腰 (Untucked)' },
  { value: 'french_tuck', label: '前塞后不塞 (French Tuck)' },
  { value: 'tucked', label: '全塞进裤腰 (Tucked In)' },
];

export const WARDROBE_INVENTORY: ClothingItem[] = [
    // --- 童模部分 ---
    // --- headwears ---
    { 
        id: 'local_chw01', 
        name: '白色竖纹针织冷帽', 
        description: 'A white ribbed knit beanie made of soft, fine-knit fabric. It features a classic rolled cuff design, with a simple small label decoration on the front', 
        category: ClothingCategory.HEADWEAR, 
        imagePath: './images/wardrobe/child/headwears/White_Ribbed_Knit_Beanie.png',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_chw03', 
        name: '米白色毛毡贝雷帽', 
        description: 'An off-white felt beret made of soft and fluffy felt fabric', 
        category: ClothingCategory.HEADWEAR, 
        imagePath: './images/wardrobe/child/headwears/Off_White_Felt_Beret.png',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_chw04', 
        name: '卡其色宽边布艺发箍', 
        description: 'A khaki wide fabric headband wrapped in fine-textured fabric, with a soft suede lining inside (to enhance wearing comfort)', 
        category: ClothingCategory.HEADWEAR, 
        imagePath: './images/wardrobe/child/headwears/Khaki_Wide_Fabric_Headband.png',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_chw05', 
        name: '浅粉色褶皱缎面发箍', 
        description: 'A light pink ruched satin headband wrapped in smooth satin fabric', 
        category: ClothingCategory.HEADWEAR, 
        imagePath: './images/wardrobe/child/headwears/Light_Pink_Ruched_Satin_Headband.jpg',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_chw06', 
        name: '白色珍珠串饰发箍', 
        description: 'A white pearl strand headband made of round, uniform faux pearls, densely arranged to cover the entire surface of the headband', 
        category: ClothingCategory.HEADWEAR, 
        imagePath: './images/wardrobe/child/headwears/White_Pearl_Strand_Headband.jpg',
        compatibleTypes: [ModelType.CHILD] 
    },  
    { 
        id: 'local_chw07', 
        name: '卡其色做旧水洗棒球帽', 
        description: 'A khaki vintage washed baseball cap made of soft cotton fabric, with a natural vintage texture through washing process', 
        category: ClothingCategory.HEADWEAR, 
        imagePath: './images/wardrobe/child/headwears/Khaki_Vintage_Washed_Baseball _Cap.png',
        compatibleTypes: [ModelType.CHILD, ModelType.FEMALE_REGULAR] 
    },    
    { 
        id: 'local_chw08', 
        name: '浅棕色编织平顶宽檐草帽', 
        description: 'A light brown woven flat-top wide-brim straw hat made of natural straw material (with fine and neat texture)', 
        category: ClothingCategory.HEADWEAR, 
        imagePath: './images/wardrobe/child/headwears/Light_Brown_Woven_Flat_Top_Wide_Brim_Straw_Hat.png',
        compatibleTypes: [ModelType.CHILD, ModelType.FEMALE_REGULAR] 
    },     
    { 
        id: 'local_chw09', 
        name: '米白色扭结宽边发箍', 
        description: 'An off-white twisted wide headband wrapped in smooth suede fabric', 
        category: ClothingCategory.HEADWEAR, 
        imagePath: './images/wardrobe/child/headwears/Off_White_Twisted_Wide_Headband.png',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_chw10', 
        name: '藏青色佩斯利花纹发带', 
        description: 'A navy blue paisley print headband made of lightweight and breathable fabric', 
        category: ClothingCategory.HEADWEAR, 
        imagePath: './images/wardrobe/child/headwears/Navy_Blue_Paisley_Print_Headband.png',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_chw11', 
        name: '灰蓝拼色针织宽边发带', 
        description: 'A gray-blue color-block knit wide headband made of vertical ribbed knit fabric (soft texture and good elasticity)', 
        category: ClothingCategory.HEADWEAR, 
        imagePath: './images/wardrobe/child/headwears/Gray_Blue_Color_Block_Knit_Wide_Headband.png',
        compatibleTypes: [ModelType.CHILD, ModelType.FEMALE_REGULAR] 
    },

    // --- glasses ---
    { 
        id: 'local_cgl01', 
        name: '黑色大框方形墨镜', 
        description: 'A pair of black oversized square sunglasses with a glossy plastic frame and dark full-shield lenses', 
        category: ClothingCategory.GLASSES, 
        imagePath: './images/wardrobe/child/glasses/Black_Oversized_Square_Sunglasses.png',
        compatibleTypes: [ModelType.CHILD] 
    },

    // --- tops ---
    { 
        id: 'local_ct01', 
        name: '白色长袖衬衫', 
        description: 'a pure white loose-fitting long-sleeved shirt', 
        category: ClothingCategory.TOPS, 
        imagePath: './images/wardrobe/child/tops/white_long_sleeved_shirt.jpg',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_ct02', 
        name: '白色长袖上衣', 
        description: 'A pure white long-sleeve crew-neck top for kids', 
        category: ClothingCategory.TOPS, 
        imagePath: './images/wardrobe/child/tops/White_Long_Sleeve_Top.png',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_ct03', 
        name: '白色爱心装饰针织开衫', 
        description: 'A white knit cardigan made of soft and fine knit fabric', 
        category: ClothingCategory.TOPS, 
        imagePath: './images/wardrobe/child/tops/White_Knit_Cardigan_with_Heart_Decorations.png',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_ct04', 
        name: '米白色坑条无袖背心', 
        description: 'An off-white ribbed sleeveless tank top made of stretch knit fabric (the ribbed texture enhances fit and breathability)', 
        category: ClothingCategory.TOPS, 
        imagePath: './images/wardrobe/child/tops/Off_White_Ribbed_Sleeveless_Tank_Top.png',
        compatibleTypes: [ModelType.CHILD] 
    },

    // --- outerwear ---
    { 
        id: 'local_cow01', 
        name: '黑色皮质棒球领夹克', 
        description: 'A black leather baseball collar jacket made of matte leather fabric (soft texture with drapability)', 
        category: ClothingCategory.OUTERWEAR, 
        imagePath: './images/wardrobe/child/outerwear/Black_Leather_Baseball_Collar_Jacket.jpg',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_cow02', 
        name: '卡其色宽松翻领中长款风衣', 
        description: 'A khaki loose lapel mid-length trench coat made of soft cotton fabric', 
        category: ClothingCategory.OUTERWEAR, 
        imagePath: './images/wardrobe/child/outerwear/Khaki_Loose_Lapel_Mid-Length_Trench_Coat.jpg',
        compatibleTypes: [ModelType.CHILD] 
    },
    
    // --- bottoms ---
    { 
        id: 'local_cb02', 
        name: '黑色宽松牛仔裤', 
        description: 'A pair of black baggy jeans for kids, with a wide-leg straight-leg design', 
        category: ClothingCategory.BOTTOMS, 
        imagePath: './images/wardrobe/child/bottoms/Black_Baggy_Jeans.jpg',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_cb04', 
        name: '白色短款百褶裙', 
        description: 'A white short pleated skirt for kids, with a high-waisted design that fits the waistline, dense and evenly distributed pleats, and a naturally flared A-line silhouette', 
        category: ClothingCategory.BOTTOMS, 
        imagePath: './images/wardrobe/child/bottoms/White_Short _Pleated_Skirt.jpg',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_cb05', 
        name: '白色蕾丝层叠长裙', 
        description: 'A white lace tiered maxi skirt for kids, featuring a multi-layered splicing design', 
        category: ClothingCategory.BOTTOMS, 
        imagePath: './images/wardrobe/child/bottoms/White_Lace_Tiered_Maxi_Skirt.jpg',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_cb06', 
        name: '黑色破边喇叭牛仔裤', 
        description: 'A pair of black flared jeans for kids, made of vintage denim fabric', 
        category: ClothingCategory.BOTTOMS, 
        imagePath: './images/wardrobe/child/bottoms/Black_Distressed_Flare_Jeans.jpg',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_cb07', 
        name: '深色牛仔阔腿长裤', 
        description: 'A pair of dark denim wide-leg pants for kids, made of thick denim fabric', 
        category: ClothingCategory.BOTTOMS, 
        imagePath: './images/wardrobe/child/bottoms/Dark_Denim_Wide_Leg_Pants.jpg',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_cb08', 
        name: '黑色高腰五分瑜伽裤', 
        description: 'A pair of black high-waisted capri yoga pants made of stretchy tight fabric (balancing comfort and shaping effect)', 
        category: ClothingCategory.BOTTOMS, 
        imagePath: './images/wardrobe/child/bottoms/Black_High_Waisted_Yoga_Pants.png',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_cb09', 
        name: '白色多层荷叶边短裙', 
        description: 'A white multi-layer ruffled mini skirt made of lightweight and breathable crinkled fabric', 
        category: ClothingCategory.BOTTOMS, 
        imagePath: './images/wardrobe/child/bottoms/White_Multi_Layer_Ruffled_Mini_Skirt.png',
        compatibleTypes: [ModelType.CHILD] 
    },

    // --- bags ---
    { 
        id: 'local_cbag01', 
        name: '棕色迷你方形手提斜挎包', 
        description: 'A brown mini square bag made of smooth leather fabric, designed as a dual-use style (handheld + crossbody), equipped with a thin leather shoulder strap (with a metal adjustment buckle)', 
        category: ClothingCategory.BAGS, 
        imagePath: './images/wardrobe/child/bags/Brown_Mini_Square_Handbag&Crossbody_Bag.png',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_cbag02', 
        name: '黑色迷你机能风胸包', 
        description: 'A black mini utility chest bag made of durable canvas fabric', 
        category: ClothingCategory.BAGS, 
        imagePath: './images/wardrobe/child/bags/Black_Mini_Utility_Chest _Bag.png',
        compatibleTypes: [ModelType.CHILD] 
    },
    
    // --- socks ---
    { 
        id: 'local_cso01', 
        name: '米白色竖坑条堆堆袜', 
        description: 'A pair of off-white vertical ribbed slouch socks made of soft knit fabric', 
        category: ClothingCategory.SOCKS, 
        imagePath: './images/wardrobe/child/socks/Off_White_Vertical_Ribbed_Slouch_Socks.png',
        compatibleTypes: [ModelType.CHILD] 
    },
    { 
        id: 'local_cso02', 
        name: '黑色竖坑条长筒袜', 
        description: 'A pair of black vertical ribbed knee-high socks made of soft knit fabric', 
        category: ClothingCategory.SOCKS, 
        imagePath: './images/wardrobe/child/socks/Black_Vertical_Ribbed_Knee_High_Socks.png',
        compatibleTypes: [ModelType.CHILD] 
    },  

    // --- shoes ---
    { 
        id: 'local_csh01', 
        name: '白色网面儿童老爹鞋', 
        description: 'A pair of white mesh kids chunky sneakers, made of breathable mesh fabric with leather accents', 
        category: ClothingCategory.SHOES, 
        imagePath: './images/wardrobe/child/shoes/White_Mesh_Kids_Chunky_Sneakers.png',
        compatibleTypes: [ModelType.CHILD] 
    },  
    { 
        id: 'local_csh02', 
        name: '黑色厚底儿童帆布鞋', 
        description: 'A pair of black platform kids canvas sneakers, made of canvas fabric (black upper, off-white toe cap and sole), paired with white laces and side decorative lines', 
        category: ClothingCategory.SHOES, 
        imagePath: './images/wardrobe/child/shoes/Black_Platform_Kids_Leather_Shoes.png',
        compatibleTypes: [ModelType.CHILD] 
    }, 
    { 
        id: 'local_csh03', 
        name: '黑色厚底儿童皮鞋', 
        description: 'A pair of black platform kids leather shoes, made of glossy leather fabric', 
        category: ClothingCategory.SHOES, 
        imagePath: './images/wardrobe/child/shoes/Black_Platform_Kids_Canvas_Sneakers.png',
        compatibleTypes: [ModelType.CHILD] 
    },  
    { 
        id: 'local_csh04', 
        name: '白色厚底休闲鞋', 
        description: 'A pair of white platform casual shoes made of matte leather fabric', 
        category: ClothingCategory.SHOES, 
        imagePath: './images/wardrobe/child/shoes/Whit_Platform_Breathable_Casual_Shoes.png',
        compatibleTypes: [ModelType.CHILD] 
    }, 

    // --- 常规女模部分 ---
    // --- headwears ---
    {
        id: 'local_frhw01', 
        name: '黑色毛毡贝雷帽', 
        description: 'A black felt beret made of soft, fine felt fabric', 
        category: ClothingCategory.HEADWEAR, 
        imagePath: './images/wardrobe/child/headwears/Black_Felt_Beret.png',
        compatibleTypes: [ModelType.FEMALE_REGULAR] 
    },
    { 
        id: 'local_frhw02', 
        name: '米白色毛毡贝雷帽', 
        description: 'An off-white felt beret made of soft and fluffy felt fabric', 
        category: ClothingCategory.HEADWEAR, 
        imagePath: './images/wardrobe/child/headwears/Off_White_Felt_Beret.png',
        compatibleTypes: [ModelType.FEMALE_REGULAR] 
    }, 
    { 
        id: 'local_frhw03', 
        name: '卡其色做旧水洗棒球帽', 
        description: 'A khaki vintage washed baseball cap made of soft cotton fabric, with a natural vintage texture through washing process', 
        category: ClothingCategory.HEADWEAR, 
        imagePath: './images/wardrobe/child/headwears/Khaki_Vintage_Washed_Baseball _Cap.png',
        compatibleTypes: [ModelType.FEMALE_REGULAR] 
    }, 
    { 
        id: 'local_frhw04', 
        name: '棕色R字母刺绣软顶棒球帽', 
        description: 'A brown soft-top baseball cap made of washed canvas fabric (with a soft texture). It features a classic six-panel design, a 3D white "R" embroidery on the front, and a curved short brim', 
        category: ClothingCategory.HEADWEAR, 
        imagePath: './images/wardrobe/child/headwears/Brown_Soft_Top_Baseball_Cap_with_Embroidered_R.png',
        compatibleTypes: [ModelType.FEMALE_REGULAR] 
    },
];

export const CATEGORIES = Object.values(ClothingCategory);
