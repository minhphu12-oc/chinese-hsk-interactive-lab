import { GoogleGenAI } from "@google/genai";
import { ALL_LESSONS, ALL_WORDS, type HskLesson, type VocabWord } from "@/data/hsk";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const FAST_GEMINI_MODEL = "gemini-3.5-flash-lite";

export function resolveGeminiApiKey(request: Request): string | null {
  const headerKey = request.headers.get("x-gemini-api-key")?.trim();
  if (headerKey) return headerKey;
  const envKey = (
    process.env.GEMINI_API_KEY ??
    process.env.Gemini_API ??
    process.env.GOOGLE_API_KEY ??
    ""
  ).trim();
  return envKey || null;
}

export function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({ apiKey });
}

// ============================================================================
// Built-in Mandarin NLP, Pinyin, Tone Sandhi & HSK 1-6 Knowledge Engine
// Works 100% zero-config out-of-the-box with no external API key required.
// ============================================================================

interface LexiconItem {
  pinyin: string;
  vi: string;
  tones?: number[];
}

const CORE_PHRASE_LEXICON: Record<string, LexiconItem> = {
  你好: { pinyin: "nǐ hǎo", vi: "xin chào" },
  您好: { pinyin: "nín hǎo", vi: "xin chào (kính ngữ)" },
  很高兴: { pinyin: "hěn gāoxìng", vi: "rất vui" },
  认识: { pinyin: "rènshi", vi: "làm quen / quen biết" },
  谢谢: { pinyin: "xièxie", vi: "cảm ơn" },
  不客气: { pinyin: "bú kèqi", vi: "đừng khách sáo" },
  对不起: { pinyin: "duìbuqǐ", vi: "xin lỗi" },
  没关系: { pinyin: "méi guānxi", vi: "không sao" },
  再见: { pinyin: "zàijiàn", vi: "tạm biệt" },
  请问: { pinyin: "qǐngwèn", vi: "xin hỏi" },
  什么: { pinyin: "shénme", vi: "cái gì" },
  名字: { pinyin: "míngzi", vi: "tên" },
  越南: { pinyin: "Yuènán", vi: "Việt Nam" },
  越南人: { pinyin: "Yuènánrén", vi: "người Việt Nam" },
  河内: { pinyin: "Hénèi", vi: "Hà Nội" },
  胡志明市: { pinyin: "Húzhìmíng Shì", vi: "TP. Hồ Chí Minh" },
  中国: { pinyin: "Zhōngguó", vi: "Trung Quốc" },
  中国人: { pinyin: "Zhōngguórén", vi: "người Trung Quốc" },
  北京: { pinyin: "Běijīng", vi: "Bắc Kinh" },
  上海: { pinyin: "Shànghǎi", vi: "Thượng Hải" },
  汉语: { pinyin: "Hànyǔ", vi: "tiếng Hán" },
  中文: { pinyin: "Zhōngwén", vi: "tiếng Trung" },
  普通话: { pinyin: "Pǔtōnghuà", vi: "tiếng Phổ thông" },
  大学生: { pinyin: "dàxuéshēng", vi: "sinh viên đại học" },
  留学生: { pinyin: "liúxuéshēng", vi: "du học sinh" },
  工程师: { pinyin: "gōngchéngshī", vi: "kỹ sư" },
  服务员: { pinyin: "fúwùyuán", vi: "nhân viên phục vụ" },
  珍珠奶茶: { pinyin: "zhēnzhū nǎichá", vi: "trà sữa trân châu" },
  奶茶: { pinyin: "nǎichá", vi: "trà sữa" },
  少冰: { pinyin: "shǎo bīng", vi: "ít đá" },
  去冰: { pinyin: "qù bīng", vi: "không đá" },
  半糖: { pinyin: "bàn táng", vi: "nửa đường (50% đường)" },
  微糖: { pinyin: "wēi táng", vi: "ít đường (30% đường)" },
  正常冰: { pinyin: "zhèngcháng bīng", vi: "đá bình thường" },
  宫保鸡丁: { pinyin: "gōngbǎo jīdīng", vi: "gà xào Cung Bảo" },
  麻婆豆腐: { pinyin: "mápó dòufu", vi: "đậu phụ Tứ Xuyên" },
  小笼包: { pinyin: "xiǎolóngbāo", vi: "tiểu long bao" },
  牛肉面: { pinyin: "niúròumiàn", vi: "mì bò" },
  扫码: { pinyin: "sǎomǎ", vi: "quét mã QR" },
  微信: { pinyin: "Wēixìn", vi: "WeChat" },
  支付宝: { pinyin: "Zhīfùbǎo", vi: "Alipay" },
  打包: { pinyin: "dǎbāo", vi: "đóng gói mang về" },
  点菜: { pinyin: "diǎncài", vi: "gọi món" },
  菜单: { pinyin: "càidān", vi: "thực đơn" },
  高铁: { pinyin: "gāotiě", vi: "tàu cao tốc" },
  火车站: { pinyin: "huǒchēzhàn", vi: "ga tàu hỏa" },
  地铁站: { pinyin: "dìtiězhàn", vi: "ga tàu điện ngầm" },
  地铁: { pinyin: "dìtiě", vi: "tàu điện ngầm" },
  出租车: { pinyin: "chūzūchē", vi: "xe taxi" },
  机场: { pinyin: "jīchǎng", vi: "sân bay" },
  酒店: { pinyin: "jiǔdiàn", vi: "khách sạn" },
  预订: { pinyin: "yùdìng", vi: "đặt trước" },
  身份证: { pinyin: "shēnfènzhèng", vi: "chứng minh thư / căn cước" },
  护照: { pinyin: "hùzhào", vi: "hộ chiếu" },
  二等座: { pinyin: "èrděngzuò", vi: "ghế hạng hai" },
  一等座: { pinyin: "yīděngzuò", vi: "ghế hạng nhất" },
  靠窗: { pinyin: "kào chuāng", vi: "cạnh cửa sổ" },
  面试: { pinyin: "miànshì", vi: "phỏng vấn" },
  简历: { pinyin: "jiǎnlì", vi: "hồ sơ CV" },
  经验: { pinyin: "jīngyàn", vi: "kinh nghiệm" },
  项目: { pinyin: "xiàngmù", vi: "dự án" },
  团队: { pinyin: "tuánduì", vi: "đội ngũ / nhóm" },
  合作: { pinyin: "hézuò", vi: "hợp tác" },
  技术: { pinyin: "jìshù", vi: "công nghệ / kỹ thuật" },
  人工智能: { pinyin: "réngōng zhìnéng", vi: "trí tuệ nhân tạo (AI)" },
  软件: { pinyin: "ruǎnjiàn", vi: "phần mềm" },
  优势: { pinyin: "yōushì", vi: "lợi thế / điểm mạnh" },
  挑战: { pinyin: "tiǎozhàn", vi: "thử thách" },
  目标: { pinyin: "mùbiāo", vi: "mục tiêu" },
  数字时代: { pinyin: "shùzì shídài", vi: "thời đại số" },
  平衡: { pinyin: "pínghéng", vi: "cân bằng" },
  效率: { pinyin: "xiàolǜ", vi: "hiệu suất" },
  压力: { pinyin: "yālì", vi: "áp lực" },
  专注: { pinyin: "zhuānzhù", vi: "tập trung" },
  自律: { pinyin: "zìlǜ", vi: "kỷ luật tự giác" },
  文化底蕴: { pinyin: "wénhuà dǐyùn", vi: "chiều sâu văn hóa" },
  传统文化: { pinyin: "chuántǒng wénhuà", vi: "văn hóa truyền thống" },
  创新: { pinyin: "chuàngxīn", vi: "đổi mới sáng tạo" },
  推陈出新: { pinyin: "tuīchén-chūxīn", vi: "gạn đục khơi trong, đổi cũ thay mới" },
  精益求精: { pinyin: "jīngyìqiújīng", vi: "đã tốt lại càng hoàn thiện hơn" },
  守正创新: { pinyin: "shǒuzhèng-chuàngxīn", vi: "giữ vững gốc rễ, sáng tạo cái mới" },
  与时俱进: { pinyin: "yǔshí-jùjìn", vi: "tiến bước cùng thời đại" },
  融会贯通: { pinyin: "rónghuì-guàntōng", vi: "dung hợp thấu suốt" },
  取长补短: { pinyin: "qǔcháng-bǔduǎn", vi: "lấy điểm mạnh bù điểm yếu" },
  一点儿: { pinyin: "yìdiǎnr", vi: "một chút" },
  一起: { pinyin: "yìqǐ", vi: "cùng nhau" },
  一下: { pinyin: "yíxià", vi: "một lát / thử xem" },
  一定: { pinyin: "yídìng", vi: "nhất định" },
  一样: { pinyin: "yíyàng", vi: "giống nhau" },
  不是: { pinyin: "bú shì", vi: "không phải" },
  不要: { pinyin: "bú yào", vi: "đừng / không cần" },
  不错: { pinyin: "bú cuò", vi: "khá tốt / không tệ" },
  不会: { pinyin: "bú huì", vi: "sẽ không / không biết" },
  没有: { pinyin: "méiyǒu", vi: "không có / chưa" },
  可以: { pinyin: "kěyǐ", vi: "có thể" },
  喜欢: { pinyin: "xǐhuan", vi: "thích" },
  觉得: { pinyin: "juéde", vi: "cảm thấy" },
  因为: { pinyin: "yīnwèi", vi: "bởi vì" },
  所以: { pinyin: "suǒyǐ", vi: "cho nên" },
  虽然: { pinyin: "suīrán", vi: "tuy rằng" },
  但是: { pinyin: "dànshì", vi: "nhưng mà" },
  不仅: { pinyin: "bùjǐn", vi: "không những" },
  而且: { pinyin: "érqiě", vi: "mà còn" },
  怎么: { pinyin: "zěnme", vi: "như thế nào" },
  为什么: { pinyin: "wèishénme", vi: "tại sao" },
  多少: { pinyin: "duōshao", vi: "bao nhiêu" },
  多少钱: { pinyin: "duōshao qián", vi: "bao nhiêu tiền" },
  哪里: { pinyin: "nǎlǐ", vi: "ở đâu" },
  今天: { pinyin: "jīntiān", vi: "hôm nay" },
  明天: { pinyin: "míngtiān", vi: "ngày mai" },
  昨天: { pinyin: "zuótiān", vi: "hôm qua" },
  现在: { pinyin: "xiànzài", vi: "bây giờ" },
  时候: { pinyin: "shíhou", vi: "lúc / khi" },
  时间: { pinyin: "shíjiān", vi: "thời gian" },
  朋友: { pinyin: "péngyou", vi: "bạn bè" },
  老师: { pinyin: "lǎoshī", vi: "giáo viên" },
  学生: { pinyin: "xuésheng", vi: "học sinh" },
  工作: { pinyin: "gōngzuò", vi: "công việc / làm việc" },
  学习: { pinyin: "xuéxí", vi: "học tập" },
  生活: { pinyin: "shēnghuó", vi: "cuộc sống" },
  公司: { pinyin: "gōngsī", vi: "công ty" },
  学校: { pinyin: "xuéxiào", vi: "trường học" },
  餐厅: { pinyin: "cāntīng", vi: "nhà hàng" },
};

const CORE_CHAR_PINYIN: Record<string, { py: string; vi: string }> = {
  我: { py: "wǒ", vi: "tôi" },
  你: { py: "nǐ", vi: "bạn" },
  您: { py: "nín", vi: "ngài/bạn" },
  他: { py: "tā", vi: "anh ấy" },
  她: { py: "tā", vi: "cô ấy" },
  它: { py: "tā", vi: "nó" },
  们: { py: "men", vi: "các" },
  的: { py: "de", vi: "của" },
  得: { py: "de", vi: "được" },
  地: { py: "de", vi: "một cách" },
  是: { py: "shì", vi: "là" },
  在: { py: "zài", vi: "ở/đang" },
  有: { py: "yǒu", vi: "có" },
  没: { py: "méi", vi: "không/chưa" },
  不: { py: "bù", vi: "không" },
  很: { py: "hěn", vi: "rất" },
  太: { py: "tài", vi: "quá" },
  真: { py: "zhēn", vi: "thật" },
  更: { py: "gèng", vi: "hơn nữa" },
  最: { py: "zuì", vi: "nhất" },
  也: { py: "yě", vi: "cũng" },
  都: { py: "dōu", vi: "đều" },
  只: { py: "zhǐ", vi: "chỉ" },
  还: { py: "hái", vi: "vẫn/còn" },
  就: { py: "jiù", vi: "thì/ngay" },
  才: { py: "cái", vi: "mới" },
  又: { py: "yòu", vi: "lại" },
  再: { py: "zài", vi: "lại" },
  想: { py: "xiǎng", vi: "muốn/nghĩ" },
  要: { py: "yào", vi: "cần/muốn" },
  会: { py: "huì", vi: "biết/sẽ" },
  能: { py: "néng", vi: "có thể" },
  可: { py: "kě", vi: "có thể" },
  以: { py: "yǐ", vi: "lấy/để" },
  爱: { py: "ài", vi: "yêu" },
  叫: { py: "jiào", vi: "tên là" },
  姓: { py: "xìng", vi: "họ" },
  谁: { py: "shuí", vi: "ai" },
  哪: { py: "nǎ", vi: "nào" },
  那: { py: "nà", vi: "đó" },
  这: { py: "zhè", vi: "này" },
  几: { py: "jǐ", vi: "mấy" },
  吗: { py: "ma", vi: "không?" },
  呢: { py: "ne", vi: "thế?" },
  吧: { py: "ba", vi: "nhé" },
  啊: { py: "a", vi: "à" },
  了: { py: "le", vi: "rồi" },
  过: { py: "guo", vi: "từng" },
  着: { py: "zhe", vi: "đang" },
  把: { py: "bǎ", vi: "đem" },
  被: { py: "bèi", vi: "được/bị" },
  比: { py: "bǐ", vi: "so với" },
  让: { py: "ràng", vi: "nhường/khiến" },
  给: { py: "gěi", vi: "cho" },
  跟: { py: "gēn", vi: "cùng" },
  和: { py: "hé", vi: "và" },
  与: { py: "yǔ", vi: "và" },
  对: { py: "duì", vi: "đúng/đối với" },
  从: { py: "cóng", vi: "từ" },
  到: { py: "dào", vi: "đến" },
  往: { py: "wǎng", vi: "hướng về" },
  向: { py: "xiàng", vi: "hướng tới" },
  离: { py: "lí", vi: "cách" },
  去: { py: "qù", vi: "đi" },
  来: { py: "lái", vi: "đến" },
  回: { py: "huí", vi: "về" },
  进: { py: "jìn", vi: "vào" },
  出: { py: "chū", vi: "ra" },
  上: { py: "shàng", vi: "lên/trên" },
  下: { py: "xià", vi: "xuống/dưới" },
  里: { py: "lǐ", vi: "trong" },
  外: { py: "wài", vi: "ngoài" },
  前: { py: "qián", vi: "trước" },
  后: { py: "hòu", vi: "sau" },
  左: { py: "zuǒ", vi: "trái" },
  右: { py: "yòu", vi: "phải" },
  旁: { py: "páng", vi: "bên cạnh" },
  边: { py: "biān", vi: "phía" },
  吃: { py: "chī", vi: "ăn" },
  喝: { py: "hē", vi: "uống" },
  买: { py: "mǎi", vi: "mua" },
  卖: { py: "mài", vi: "bán" },
  看: { py: "kàn", vi: "xem/đọc" },
  听: { py: "tīng", vi: "nghe" },
  说: { py: "shuō", vi: "nói" },
  读: { py: "dú", vi: "đọc" },
  写: { py: "xiě", vi: "viết" },
  学: { py: "xué", vi: "học" },
  做: { py: "zuò", vi: "làm" },
  作: { py: "zuò", vi: "làm" },
  住: { py: "zhù", vi: "ở" },
  坐: { py: "zuò", vi: "ngồi/đi bằng" },
  走: { py: "zǒu", vi: "đi bộ" },
  跑: { py: "pǎo", vi: "chạy" },
  开: { py: "kāi", vi: "mở/lái" },
  关: { py: "guān", vi: "đóng" },
  找: { py: "zhǎo", vi: "tìm" },
  用: { py: "yòng", vi: "dùng" },
  玩: { py: "wán", vi: "chơi" },
  睡: { py: "shuì", vi: "ngủ" },
  起: { py: "qǐ", vi: "dậy" },
  床: { py: "chuáng", vi: "giường" },
  请: { py: "qǐng", vi: "mời/xin" },
  问: { py: "wèn", vi: "hỏi" },
  答: { py: "dá", vi: "trả lời" },
  帮: { py: "bāng", vi: "giúp" },
  助: { py: "zhù", vi: "hỗ trợ" },
  等: { py: "děng", vi: "đợi" },
  送: { py: "sòng", vi: "tặng/tiễn" },
  带: { py: "dài", vi: "mang theo" },
  拿: { py: "ná", vi: "cầm" },
  放: { py: "fàng", vi: "đặt/để" },
  好: { py: "hǎo", vi: "tốt" },
  忙: { py: "máng", vi: "bận" },
  累: { py: "lèi", vi: "mệt" },
  饿: { py: "è", vi: "đói" },
  渴: { py: "kě", vi: "khát" },
  高: { py: "gāo", vi: "cao" },
  兴: { py: "xìng", vi: "hứng" },
  快: { py: "kuài", vi: "nhanh/vui" },
  乐: { py: "lè", vi: "vui" },
  慢: { py: "màn", vi: "chậm" },
  大: { py: "dà", vi: "to/lớn" },
  小: { py: "xiǎo", vi: "nhỏ" },
  多: { py: "duō", vi: "nhiều" },
  少: { py: "shǎo", vi: "ít" },
  冷: { py: "lěng", vi: "lạnh" },
  热: { py: "rè", vi: "nóng" },
  贵: { py: "guì", vi: "đắt" },
  新: { py: "xīn", vi: "mới" },
  旧: { py: "jiù", vi: "cũ" },
  老: { py: "lǎo", vi: "già/cũ" },
  年: { py: "nián", vi: "năm" },
  月: { py: "yuè", vi: "tháng" },
  日: { py: "rì", vi: "ngày" },
  号: { py: "hào", vi: "ngày/số" },
  天: { py: "tiān", vi: "ngày/trời" },
  今: { py: "jīn", vi: "nay" },
  明: { py: "míng", vi: "mai/rõ" },
  昨: { py: "zuó", vi: "hôm qua" },
  早: { py: "zǎo", vi: "sớm" },
  晚: { py: "wǎn", vi: "muộn/tối" },
  午: { py: "wǔ", vi: "trưa" },
  点: { py: "diǎn", vi: "giờ/chút/gọi" },
  分: { py: "fēn", vi: "phút/phần" },
  时: { py: "shí", vi: "thời" },
  间: { py: "jiān", vi: "gian" },
  一: { py: "yī", vi: "một" },
  二: { py: "èr", vi: "hai" },
  两: { py: "liǎng", vi: "hai" },
  三: { py: "sān", vi: "ba" },
  四: { py: "sì", vi: "bốn" },
  五: { py: "wǔ", vi: "năm" },
  六: { py: "liù", vi: "sáu" },
  七: { py: "qī", vi: "bảy" },
  八: { py: "bā", vi: "tám" },
  九: { py: "jiǔ", vi: "chín" },
  十: { py: "shí", vi: "mười" },
  百: { py: "bǎi", vi: "trăm" },
  千: { py: "qiān", vi: "nghìn" },
  万: { py: "wàn", vi: "vạn" },
  个: { py: "gè", vi: "cái/người" },
  位: { py: "wèi", vi: "vị" },
  本: { py: "běn", vi: "quyển" },
  杯: { py: "bēi", vi: "cốc/ly" },
  碗: { py: "wǎn", vi: "bát/tô" },
  瓶: { py: "píng", vi: "chai" },
  张: { py: "zhāng", vi: "tờ/vé" },
  件: { py: "jiàn", vi: "chiếc/việc" },
  块: { py: "kuài", vi: "tệ/miếng" },
  元: { py: "yuán", vi: "đồng/tệ" },
  钱: { py: "qián", vi: "tiền" },
  人: { py: "rén", vi: "người" },
  家: { py: "jiā", vi: "nhà/gia đình" },
  水: { py: "shuǐ", vi: "nước" },
  茶: { py: "chá", vi: "trà" },
  饭: { py: "fàn", vi: "cơm" },
  菜: { py: "cài", vi: "món ăn/rau" },
  肉: { py: "ròu", vi: "thịt" },
  鱼: { py: "yú", vi: "cá" },
  鸡: { py: "jī", vi: "gà" },
  牛: { py: "niú", vi: "bò" },
  面: { py: "miàn", vi: "mì/mặt" },
  书: { py: "shū", vi: "sách" },
  字: { py: "zì", vi: "chữ" },
  话: { py: "huà", vi: "lời nói" },
  语: { py: "yǔ", vi: "ngôn ngữ" },
  文: { py: "wén", vi: "văn" },
  车: { py: "chē", vi: "xe" },
  票: { py: "piào", vi: "vé" },
  路: { py: "lù", vi: "đường" },
  站: { py: "zhàn", vi: "trạm/ga" },
  房: { py: "fáng", vi: "phòng" },
  门: { py: "mén", vi: "cửa" },
  手: { py: "shǒu", vi: "tay" },
  机: { py: "jī", vi: "máy" },
  电: { py: "diàn", vi: "điện" },
  脑: { py: "nǎo", vi: "não/máy tính" },
  网: { py: "wǎng", vi: "mạng" },
  事: { py: "shì", vi: "việc" },
  情: { py: "qíng", vi: "tình" },
  心: { py: "xīn", vi: "tâm/lòng" },
  知: { py: "zhī", vi: "biết" },
  道: { py: "dào", vi: "biết/đạo" },
  希: { py: "xī", vi: "hy" },
  望: { py: "wàng", vi: "vọng" },
  欢: { py: "huān", vi: "hoan" },
  迎: { py: "yíng", vi: "nghênh" },
  男: { py: "nán", vi: "nam" },
  女: { py: "nǚ", vi: "nữ" },
  甜: { py: "tián", vi: "ngọt" },
  辣: { py: "là", vi: "cay" },
  冰: { py: "bīng", vi: "đá" },
  糖: { py: "táng", vi: "đường" },
};

// Build sorted lookup table once on module load
const SORTED_PHRASE_ENTRIES: { zh: string; pinyin: string; vi: string; word?: VocabWord }[] = (() => {
  const map = new Map<string, { zh: string; pinyin: string; vi: string; word?: VocabWord }>();
  for (const [zh, meta] of Object.entries(CORE_PHRASE_LEXICON)) {
    map.set(zh, { zh, pinyin: meta.pinyin, vi: meta.vi });
  }
  for (const w of ALL_WORDS) {
    map.set(w.hanzi, {
      zh: w.hanzi,
      pinyin: w.pinyin,
      vi: w.meaning,
      word: w,
    });
    // Also populate single-char fallback from HSK words with 1 character
    if (Array.from(w.hanzi).length === 1 && !CORE_CHAR_PINYIN[w.hanzi]) {
      CORE_CHAR_PINYIN[w.hanzi] = { py: w.pinyin, vi: w.meaning };
    }
  }
  return Array.from(map.values()).sort((a, b) => b.zh.length - a.zh.length);
})();

const PUNCT_MAP: Record<string, string> = {
  "，": ", ",
  "。": ".",
  "！": "!",
  "？": "?",
  "；": "; ",
  "：": ": ",
  "、": ", ",
  "“": '"',
  "”": '"',
  "（": "(",
  "）": ")",
};

const TONE_VOWEL_MAP: Record<string, { base: string; tone: number }> = {
  ā: { base: "a", tone: 1 },
  á: { base: "a", tone: 2 },
  ǎ: { base: "a", tone: 3 },
  à: { base: "a", tone: 4 },
  ē: { base: "e", tone: 1 },
  é: { base: "e", tone: 2 },
  ě: { base: "e", tone: 3 },
  è: { base: "e", tone: 4 },
  ī: { base: "i", tone: 1 },
  í: { base: "i", tone: 2 },
  ǐ: { base: "i", tone: 3 },
  ì: { base: "i", tone: 4 },
  ō: { base: "o", tone: 1 },
  ó: { base: "o", tone: 2 },
  ǒ: { base: "o", tone: 3 },
  ò: { base: "o", tone: 4 },
  ū: { base: "u", tone: 1 },
  ú: { base: "u", tone: 2 },
  ǔ: { base: "u", tone: 3 },
  ù: { base: "u", tone: 4 },
  ǖ: { base: "ü", tone: 1 },
  ǘ: { base: "ü", tone: 2 },
  ǚ: { base: "ü", tone: 3 },
  ǜ: { base: "ü", tone: 4 },
};

export function stripPinyinTones(input: string): string {
  let out = "";
  for (const ch of input.toLowerCase()) {
    const hit = TONE_VOWEL_MAP[ch];
    out += hit ? hit.base : ch;
  }
  return out.replace(/[1-5]/g, "");
}

export function extractSyllableTones(pinyin: string): { syllable: string; base: string; tone: number }[] {
  const rawTokens = pinyin
    .trim()
    .split(/[\s\-.,!?;:'"“”()（）]+/)
    .filter(Boolean);

  return rawTokens.map((tok) => {
    let detectedTone = 5; // neutral tone default
    let base = "";
    for (const ch of tok.toLowerCase()) {
      const hit = TONE_VOWEL_MAP[ch];
      if (hit) {
        detectedTone = hit.tone;
        base += hit.base;
      } else if (/[1-4]/.test(ch)) {
        detectedTone = Number(ch);
      } else if (ch !== "5") {
        base += ch;
      }
    }
    return { syllable: tok, base, tone: detectedTone };
  });
}

export function tokenizeMandarin(text: string): {
  tokens: { zh: string; pinyin: string; vi: string; isPunct: boolean; word?: VocabWord }[];
  matchedWords: VocabWord[];
} {
  const tokens: { zh: string; pinyin: string; vi: string; isPunct: boolean; word?: VocabWord }[] = [];
  const matchedWordMap = new Map<string, VocabWord>();
  let idx = 0;

  while (idx < text.length) {
    const rest = text.slice(idx);
    const ch = text[idx];

    if (/\s/.test(ch)) {
      idx += 1;
      continue;
    }

    if (PUNCT_MAP[ch] || /[,.!?;:'"()\-]/.test(ch)) {
      tokens.push({
        zh: ch,
        pinyin: PUNCT_MAP[ch] ?? ch,
        vi: "",
        isPunct: true,
      });
      idx += 1;
      continue;
    }

    let matchedPhrase: (typeof SORTED_PHRASE_ENTRIES)[number] | null = null;
    for (const entry of SORTED_PHRASE_ENTRIES) {
      if (rest.startsWith(entry.zh)) {
        matchedPhrase = entry;
        break;
      }
    }

    if (matchedPhrase) {
      tokens.push({
        zh: matchedPhrase.zh,
        pinyin: matchedPhrase.pinyin,
        vi: matchedPhrase.vi,
        isPunct: false,
        word: matchedPhrase.word,
      });
      if (matchedPhrase.word) {
        matchedWordMap.set(matchedPhrase.word.id, matchedPhrase.word);
      }
      idx += matchedPhrase.zh.length;
      continue;
    }

    const singleHit = CORE_CHAR_PINYIN[ch];
    if (singleHit) {
      tokens.push({
        zh: ch,
        pinyin: singleHit.py,
        vi: singleHit.vi,
        isPunct: false,
      });
      idx += 1;
      continue;
    }

    // ASCII / numbers / unknown Hanzi
    const asciiMatch = rest.match(/^[A-Za-z0-9]+/);
    if (asciiMatch) {
      tokens.push({
        zh: asciiMatch[0],
        pinyin: asciiMatch[0],
        vi: asciiMatch[0],
        isPunct: false,
      });
      idx += asciiMatch[0].length;
      continue;
    }

    tokens.push({
      zh: ch,
      pinyin: ch,
      vi: ch,
      isPunct: false,
    });
    idx += 1;
  }

  return { tokens, matchedWords: Array.from(matchedWordMap.values()) };
}

export function chineseToPinyin(zh: string): string {
  const { tokens } = tokenizeMandarin(zh);
  let result = "";
  let capitalizeNext = true;

  for (const tok of tokens) {
    if (tok.isPunct) {
      result = result.trimEnd() + tok.pinyin;
      if (/[.!?]/.test(tok.pinyin)) {
        capitalizeNext = true;
        result += " ";
      }
      continue;
    }

    let py = tok.pinyin;
    if (capitalizeNext && py.length > 0) {
      py = py[0].toUpperCase() + py.slice(1);
      capitalizeNext = false;
    }

    if (result && !result.endsWith(" ") && !result.endsWith('"') && !result.endsWith("(")) {
      result += " ";
    }
    result += py;
  }

  return result.trim();
}

export function glossChineseToVi(zh: string): string {
  // Check exact match against ALL_WORDS examples first
  const clean = zh.trim();
  for (const w of ALL_WORDS) {
    if (w.example.zh === clean) {
      return w.example.vi;
    }
  }
  for (const lesson of ALL_LESSONS) {
    for (const g of lesson.grammarPoints) {
      if (g.exampleZh === clean) {
        return g.exampleVi;
      }
    }
  }

  const { tokens } = tokenizeMandarin(clean);
  const parts = tokens
    .filter((t) => !t.isPunct && t.vi)
    .map((t) => t.vi.split("/")[0].trim());

  if (parts.length === 0) return "Câu tiếng Trung thực hành";
  const joined = parts.join(" ");
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}

export function detectMandarinToneSandhi(
  zh: string,
  pinyin?: string,
): string[] {
  const resolvedPy = pinyin?.trim() || chineseToPinyin(zh);
  const syllables = extractSyllableTones(resolvedPy);
  const hanziChars = Array.from(zh).filter((c) => /[\u4e00-\u9fff]/.test(c));
  const notes: string[] = [];

  // 1. Tone 3 + Tone 3 sandhi
  for (let i = 0; i < syllables.length - 1; i++) {
    if (syllables[i].tone === 3 && syllables[i + 1].tone === 3) {
      const pairZh =
        hanziChars.length === syllables.length
          ? `${hanziChars[i]}${hanziChars[i + 1]}`
          : `${syllables[i].syllable} ${syllables[i + 1].syllable}`;
      notes.push(
        `Biến điệu 3 + 3 ở «${pairZh}»: hai thanh 3 đi liền nhau, âm đầu «${syllables[i].syllable}» đọc lướt lên thành thanh 2 trước «${syllables[i + 1].syllable}».`,
      );
      break;
    }
  }

  // 2. 不 (bù) sandhi
  const buIndex = hanziChars.indexOf("不");
  if (buIndex >= 0 && buIndex + 1 < syllables.length) {
    const nextSys = syllables[buIndex + 1];
    const nextChar = hanziChars[buIndex + 1] ?? "";
    if (nextSys?.tone === 4) {
      notes.push(
        `Biến điệu chữ «不» trong «不${nextChar}»: đứng trước thanh 4 (${nextSys.syllable}), «不» chuyển từ thanh 4 (bù) sang thanh 2 đọc là «bú ${nextSys.syllable}».`,
      );
    } else if (nextSys) {
      notes.push(
        `Chữ «不» trong «不${nextChar}»: đứng trước thanh ${nextSys.tone} (${nextSys.syllable}), giữ nguyên thanh 4 dứt khoát «bù».`,
      );
    }
  }

  // 3. 一 (yī) sandhi
  const yiIndex = hanziChars.indexOf("一");
  if (yiIndex >= 0 && yiIndex + 1 < syllables.length) {
    const prevChar = yiIndex > 0 ? hanziChars[yiIndex - 1] : "";
    const nextSys = syllables[yiIndex + 1];
    const nextChar = hanziChars[yiIndex + 1] ?? "";
    if (prevChar === "第") {
      notes.push(
        `Chữ «一» trong số thứ tự «第一» giữ nguyên thanh 1 cao đều (dì-yī).`,
      );
    } else if (nextSys?.tone === 4) {
      notes.push(
        `Biến điệu chữ «一» trong «一${nextChar}»: đứng trước thanh 4 (${nextSys.syllable}), «一» đọc thành thanh 2 «yí ${nextSys.syllable}».`,
      );
    } else if (nextSys && nextSys.tone >= 1 && nextSys.tone <= 3) {
      notes.push(
        `Biến điệu chữ «一» trong «一${nextChar}»: đứng trước thanh ${nextSys.tone} (${nextSys.syllable}), «一» hạ xuống thanh 4 «yì ${nextSys.syllable}».`,
      );
    }
  }

  // 4. Challenging initials/finals for Vietnamese speakers
  if (/\b(zh|ch|sh|r)/i.test(resolvedPy)) {
    notes.push(
      "Âm cong lưỡi (zh / ch / sh / r): uốn nhẹ đầu lưỡi chạm vòm cứng để âm dày và chuẩn giọng Bắc Kinh.",
    );
  } else if (/\b(j|q|x)/i.test(resolvedPy)) {
    notes.push(
      "Nhóm âm mặt lưỡi (j / q / x): đặt đầu lưỡi chạm mặt sau răng dưới, chú ý bật hơi rõ nếu có «q».",
    );
  } else if (/[üǖǘǚǜ]/.test(resolvedPy)) {
    notes.push(
      "Vận mẫu tròn môi «ü»: giữ vị trí lưỡi của âm «i» nhưng tròn vành môi suốt lúc phát âm.",
    );
  }

  return notes;
}

export interface GrammarCheckDiagnostic {
  correctedZh: string;
  issues: string[];
  grammarTip: string;
  penalty: number;
}

export function analyzeChineseSentenceGrammar(
  rawSentence: string,
): GrammarCheckDiagnostic {
  let corrected = rawSentence.trim();
  const issues: string[] = [];
  let grammarTip =
    "Trật tự câu tiếng Trung chuẩn: Chủ ngữ + (Thời gian) + (Tại + Địa điểm) + Động từ + Tân ngữ.";
  let penalty = 0;

  // 1. 不有 -> 没有
  if (corrected.includes("不有")) {
    corrected = corrected.replace(/不有/g, "没有");
    issues.push("Động từ «有» (có) luôn phủ định bằng «没有», tuyệt đối không dùng «不有».");
    grammarTip = "Quy tắc phủ định: «没有» dùng cho sở hữu và quá khứ; «不» dùng cho thói quen/ý muốn/tính từ.";
    penalty += 18;
  }

  // 2. 是 + bare common adjective (我是忙 -> 我很忙)
  const shiAdjMatch = corrected.match(/(我|你|他|她|我们|今天|天气)是(忙|累|好|高兴|漂亮|贵|冷|热|饿|渴)([。！？!?]|$)/);
  if (shiAdjMatch) {
    corrected = corrected.replace(
      shiAdjMatch[0],
      `${shiAdjMatch[1]}很${shiAdjMatch[2]}${shiAdjMatch[3]}`,
    );
    issues.push(
      `Trong tiếng Trung không dùng «是» trực tiếp trước tính từ «${shiAdjMatch[2]}» — hãy dùng phó từ mức độ «很» (${shiAdjMatch[1]}很${shiAdjMatch[2]}).`,
    );
    grammarTip = "Câu vị ngữ tính từ: Chủ ngữ + 很/非常/太 + Tính từ (không dùng 是 trừ cấu trúc nhấn mạnh 是…的).";
    penalty += 16;
  }

  // 3. 比...很 + adj -> remove 很 in 比 comparative
  const biHenMatch = corrected.match(/比([^，。！？]{1,8})很([\u4e00-\u9fff]{1,3})/);
  if (biHenMatch) {
    corrected = corrected.replace(
      biHenMatch[0],
      `比${biHenMatch[1]}${biHenMatch[2]}得多`,
    );
    issues.push(
      "Trong câu so sánh hơn «A 比 B + Tính từ», không đặt «很» trước tính từ; nếu muốn nhấn mạnh hãy thêm «得多» ở sau.",
    );
    grammarTip = "Công thức so sánh: A + 比 + B + Tính từ (+ 一点儿 / 得多).";
    penalty += 14;
  }

  // 4. Interrogative pronoun + 吗 redundancy
  if (/(什么|谁|哪里|哪儿|怎么|为什么|多少)[^，。！？]*吗[？?。]?$/.test(corrected)) {
    corrected = corrected.replace(/吗([？?。]?)$/, "？");
    issues.push(
      "Câu đã có đại từ nghi vấn (什么 / 谁 / 哪里 / 怎么 / 为什么 / 多少) thì không thêm trợ từ «吗» ở cuối câu.",
    );
    grammarTip = "Chỉ dùng «吗» cho câu hỏi Có/Không; câu có từ để hỏi dùng dấu «？» hoặc trợ từ «呢».";
    penalty += 12;
  }

  // 5. Time word placed at very end after verb+object (e.g. 我去北京明天 -> 我明天去北京)
  const trailingTimeMatch = corrected.match(
    /^(我|你|他|她|我们)(去|来|看|吃|学|买|做)([\u4e00-\u9fff]{1,5})(今天|明天|昨天|现在)([。！？!?]?)$/,
  );
  if (trailingTimeMatch) {
    const [, subj, verb, obj, timeWord, punct] = trailingTimeMatch;
    corrected = `${subj}${timeWord}${verb}${obj}${punct || "。"}`;
    issues.push(
      `Trạng ngữ chỉ thời gian «${timeWord}» cần đặt trước động từ «${verb}» (sau hoặc trước chủ ngữ), không đặt cuối câu như tiếng Việt.`,
    );
    grammarTip = `Trật tự chuẩn: ${subj} + ${timeWord} + ${verb} + ${obj}。`;
    penalty += 15;
  }

  // 6. Missing measure word in common number+noun pairs (一书 -> 一本书, 一人 -> 一个人, 两咖啡 -> 两杯咖啡)
  const missingMwRules: [RegExp, string, string][] = [
    [/([一二两三四五])书/g, "$1本书", "«书» đi với lượng từ «本» (一本书)"],
    [/([一二两三四五])人/g, "$1个人", "«人» cần lượng từ «个» hoặc «位» ở giữa (一个人)"],
    [/([一二两三四五])(咖啡|茶|奶茶|水)/g, "$1杯$2", "Đồ uống đi với lượng từ «杯» (一杯...)"],
  ];
  for (const [regex, replacement, msg] of missingMwRules) {
    if (regex.test(corrected)) {
      corrected = corrected.replace(regex, replacement);
      issues.push(`Thiếu lượng từ giữa số từ và danh từ: ${msg}.`);
      grammarTip = "Cấu trúc danh ngữ: Số từ / Đại từ chỉ định (这/那) + Lượng từ + Danh từ.";
      penalty += 12;
    }
  }

  // Ensure proper Chinese sentence-ending punctuation
  if (/[\u4e00-\u9fff]$/.test(corrected)) {
    const isQuestion = /(吗|呢|什么|谁|哪|怎么|为什么|多少|几)/.test(corrected);
    corrected = `${corrected}${isQuestion ? "？" : "。"}`;
  } else if (/[.]$/.test(corrected)) {
    corrected = `${corrected.slice(0, -1)}。`;
  } else if (/[?]$/.test(corrected)) {
    corrected = `${corrected.slice(0, -1)}？`;
  } else if (/[!]$/.test(corrected)) {
    corrected = `${corrected.slice(0, -1)}！`;
  }

  return {
    correctedZh: corrected,
    issues,
    grammarTip,
    penalty,
  };
}

export function estimateAudioMetrics(audioBase64?: string): {
  hasAudio: boolean;
  byteLength: number;
  isLikelySilentOrTooShort: boolean;
  estimatedDurationSec: number;
} {
  if (!audioBase64 || audioBase64.length < 32) {
    return {
      hasAudio: false,
      byteLength: 0,
      isLikelySilentOrTooShort: false,
      estimatedDurationSec: 0,
    };
  }
  const byteLength = Math.floor((audioBase64.length * 3) / 4);
  // Opus/WebM speech typically encodes at ~4KB-8KB per second
  const estimatedDurationSec = Number((byteLength / 5800).toFixed(1));
  return {
    hasAudio: true,
    byteLength,
    isLikelySilentOrTooShort: byteLength < 1400,
    estimatedDurationSec,
  };
}

export function searchHskKnowledge(query: string, preferredLevel?: number): {
  words: VocabWord[];
  lessons: HskLesson[];
} {
  const q = query.trim().toLowerCase();
  if (!q) return { words: [], lessons: [] };

  const scoredWords: { word: VocabWord; score: number }[] = [];
  for (const w of ALL_WORDS) {
    let score = 0;
    if (query.includes(w.hanzi)) score += 100 + w.hanzi.length * 10;
    if (q.includes(w.pinyin.toLowerCase())) score += 70;
    if (stripPinyinTones(q).includes(stripPinyinTones(w.pinyin)) && w.pinyin.length >= 3) {
      score += 35;
    }
    if (w.meaning.toLowerCase().split(/[,;/]/).some((m) => m.trim().length >= 3 && q.includes(m.trim()))) {
      score += 50;
    }
    if (preferredLevel && w.hskLevel === preferredLevel && score > 0) {
      score += 15;
    }
    if (score > 0) {
      scoredWords.push({ word: w, score });
    }
  }

  scoredWords.sort((a, b) => b.score - a.score);

  const matchedLessons = ALL_LESSONS.filter(
    (l) =>
      q.includes(l.title.toLowerCase()) ||
      query.includes(l.titleZh) ||
      l.grammarPoints.some(
        (g) => q.includes(g.title.toLowerCase()) || query.includes(g.pattern),
      ),
  );

  return {
    words: scoredWords.slice(0, 6).map((s) => s.word),
    lessons: matchedLessons.slice(0, 3),
  };
}
