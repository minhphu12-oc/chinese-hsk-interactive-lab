import { NextResponse } from "next/server";
import {
  DEFAULT_GEMINI_MODEL,
  FAST_GEMINI_MODEL,
  analyzeChineseSentenceGrammar,
  chineseToPinyin,
  createGeminiClient,
  detectMandarinToneSandhi,
  estimateAudioMetrics,
  resolveGeminiApiKey,
} from "@/lib/gemini";

export interface DialogueTurnItem {
  role: "ai" | "user";
  zh: string;
  pinyin?: string;
  vi?: string;
}

export interface SuggestedResponseItem {
  zh: string;
  pinyin: string;
  vi: string;
}

export interface SpeakingPartnerRequest {
  scenarioId?: string;
  scenarioTitle?: string;
  hskLevel?: number;
  systemContext?: string;
  history?: DialogueTurnItem[];
  userText?: string;
  audioBase64?: string;
  mimeType?: string;
}

export interface SpeakingPartnerResponse {
  replyZh: string;
  replyPinyin: string;
  replyVi: string;
  pronunciationScore: number;
  grammarScore: number;
  correctedUserZh: string;
  feedbackVi: string;
  suggestedResponses: SuggestedResponseItem[];
  mode: "built-in-ai" | "gemini-ai";
}

interface DialogueStage {
  match?: RegExp;
  replyZh: string;
  replyPinyin: string;
  replyVi: string;
  suggestedResponses: SuggestedResponseItem[];
}

const SCENARIO_TREES: Record<number, DialogueStage[]> = {
  // HSK 1: Làm quen bạn mới ở Bắc Kinh — Lâm Hiểu (认识新朋友)
  1: [
    {
      match: /(越南|河内|胡志明)/,
      replyZh: "太棒了！我很喜欢越南菜。你来北京学习汉语多久了？",
      replyPinyin: "Tài bàng le! Wǒ hěn xǐhuan Yuènán cài. Nǐ lái Běijīng xuéxí Hànyǔ duō jiǔ le?",
      replyVi: "Tuyệt quá! Mình rất thích món ăn Việt Nam. Bạn đến Bắc Kinh học tiếng Hán bao lâu rồi?",
      suggestedResponses: [
        {
          zh: "我学习汉语三个月了。",
          pinyin: "Wǒ xuéxí Hànyǔ sān gè yuè le.",
          vi: "Mình học tiếng Hán được 3 tháng rồi.",
        },
        {
          zh: "我刚来北京一个星期。",
          pinyin: "Wǒ gāng lái Běijīng yí gè xīngqī.",
          vi: "Mình vừa đến Bắc Kinh được một tuần.",
        },
        {
          zh: "我在大学学习汉语，老师很好。",
          pinyin: "Wǒ zài dàxué xuéxí Hànyǔ, lǎoshī hěn hǎo.",
          vi: "Mình học tiếng Hán ở trường đại học, thầy cô rất tốt.",
        },
      ],
    },
    {
      match: /(茶|咖啡|天气)/,
      replyZh: "北京秋天的天气最舒服了！我喜欢喝热茶，你平时喜欢吃什么中国菜？",
      replyPinyin: "Běijīng qiūtiān de tiānqì zuì shūfu le! Wǒ xǐhuan hē rè chá, nǐ píngshí xǐhuan chī shénme Zhōngguó cài?",
      replyVi: "Thời tiết mùa thu Bắc Kinh dễ chịu nhất đấy! Mình thích uống trà nóng, bình thường bạn thích ăn món Trung Quốc nào?",
      suggestedResponses: [
        {
          zh: "我很喜欢吃北京烤鸭和水饺！",
          pinyin: "Wǒ hěn xǐhuan chī Běijīng kǎoyā hé shuǐjiǎo!",
          vi: "Mình rất thích ăn vịt quay Bắc Kinh và sủi cảo!",
        },
        {
          zh: "我喜欢吃牛肉面，也喜欢喝奶茶。",
          pinyin: "Wǒ xǐhuan chī niúròumiàn, yě xǐhuan hē nǎichá.",
          vi: "Mình thích ăn mì bò và cũng thích uống trà sữa.",
        },
        {
          zh: "学校食堂的米饭和菜都很好吃。",
          pinyin: "Xuéxiào shítáng de mǐfàn hé cài dōu hěn hǎochī.",
          vi: "Cơm và thức ăn ở căng-tin trường đều rất ngon.",
        },
      ],
    },
    {
      match: /(学生|学习|汉语|中文|月|星期|老师)/,
      replyZh: "你的汉语发音真清楚！今天中午你有时间吗？我们一起去学校食堂吃饭吧！",
      replyPinyin: "Nǐ de Hànyǔ fāyīn zhēn qīngchu! Jīntiān zhōngwǔ nǐ yǒu shíjiān ma? Wǒmen yìqǐ qù xuéxiào shítáng chīfàn ba!",
      replyVi: "Phát âm tiếng Hán của bạn rõ lắm! Trưa nay bạn có rảnh không? Chúng mình cùng tới căng-tin trường ăn trưa nhé!",
      suggestedResponses: [
        {
          zh: "好啊，今天中午十二点我有时间！",
          pinyin: "Hǎo a, jīntiān zhōngwǔ shí'èr diǎn wǒ yǒu shíjiān!",
          vi: "Được chứ, 12 giờ trưa nay mình có thời gian!",
        },
        {
          zh: "太好了，我想吃中国饺子，谢谢你！",
          pinyin: "Tài hǎo le, wǒ xiǎng chī Zhōngguó jiǎozi, xièxie nǐ!",
          vi: "Tuyệt quá, mình muốn ăn sủi cảo Trung Quốc, cảm ơn bạn!",
        },
        {
          zh: "中午我有一点儿忙，我们下午五点去喝茶好吗？",
          pinyin: "Zhōngwǔ wǒ yǒu yìdiǎnr máng, wǒmen xiàwǔ wǔ diǎn qù hē chá hǎo ma?",
          vi: "Buổi trưa mình hơi bận một chút, 5 giờ chiều mình đi uống trà được không?",
        },
      ],
    },
    {
      replyZh: "没问题！那我们加一下微信吧，以后可以经常一起用汉语聊天！",
      replyPinyin: "Méi wèntí! Nà wǒmen jiā yíxià Wēixìn ba, yǐhòu kěyǐ jīngcháng yìqǐ yòng Hànyǔ liáotiān!",
      replyVi: "Không vấn đề gì! Vậy chúng mình kết bạn WeChat nhé, sau này có thể thường xuyên trò chuyện bằng tiếng Hán cùng nhau!",
      suggestedResponses: [
        {
          zh: "好的，这是我的微信，一会儿见！",
          pinyin: "Hǎo de, zhè shì wǒ de Wēixìn, yíhuìr jiàn!",
          vi: "Được nhé, đây là WeChat của mình, lát nữa gặp!",
        },
        {
          zh: "认识你我很高兴，我们明天见！",
          pinyin: "Rènshi nǐ wǒ hěn gāoxìng, wǒmen míngtiān jiàn!",
          vi: "Rất vui được quen bạn, hẹn gặp lại ngày mai!",
        },
        {
          zh: "谢谢你，林晓，再见！",
          pinyin: "Xièxie nǐ, Lín Xiǎo, zàijiàn!",
          vi: "Cảm ơn bạn nhé Lâm Hiểu, tạm biệt!",
        },
      ],
    },
  ],

  // HSK 2: Gọi trà sữa & Món ăn tại quán Trung Hoa (在餐厅点菜)
  2: [
    {
      match: /(推荐|好吃|小笼包多少钱)/,
      replyZh: "我们店的小笼包二十二块钱一笼，皮薄馅大！配上一碗红烧牛肉面和珍珠奶茶最合适，您要来一份吗？",
      replyPinyin: "Wǒmen diàn de xiǎolóngbāo èrshí'èr kuài qián yì lóng, pí báo xiàn dà! Pèishàng yì wǎn hóngshāo niúròumiàn hé zhēnzhū nǎichá zuì héshì, nín yào lái yí fèn ma?",
      replyVi: "Tiểu long bao quán mình 22 tệ một xửng, vỏ mỏng nhân đầy! Ăn kèm một bát mì bò hầm và trà sữa trân châu là hợp nhất, quý khách gọi một phần nhé?",
      suggestedResponses: [
        {
          zh: "好，我要一笼小笼包和一杯珍珠奶茶，少冰半糖。",
          pinyin: "Hǎo, wǒ yào yì lóng xiǎolóngbāo hé yì bēi zhēnzhū nǎichá, shǎo bīng bàn táng.",
          vi: "Được, cho mình 1 xửng tiểu long bao và 1 ly trà sữa trân châu ít đá nửa đường.",
        },
        {
          zh: "来一碗牛肉面吧，不要太辣，谢谢。",
          pinyin: "Lái yì wǎn niúròumiàn ba, bú yào tài là, xièxie.",
          vi: "Cho một bát mì bò nhé, đừng làm cay quá, cảm ơn.",
        },
        {
          zh: "这两样我都要，请问上菜快不快？",
          pinyin: "Zhè liǎng yàng wǒ dōu yào, qǐngwèn shàngcài kuài bú kuài?",
          vi: "Cho mình cả hai món đó luôn, cho hỏi lên món có nhanh không?",
        },
      ],
    },
    {
      match: /(牛肉面|小笼包|宫保鸡丁|麻婆豆腐|饺子|米饭|菜|吃)/,
      replyZh: "好的，已经为您下单了！请问您的珍珠奶茶需要什么冰度和甜度？是在这儿吃还是打包？",
      replyPinyin: "Hǎo de, yǐjīng wèi nín xiàdān le! Qǐngwèn nín de zhēnzhū nǎichá xūyào shénme bīngdù hé tiándù? Shì zài zhèr chī háishi dǎbāo?",
      replyVi: "Vâng, mình đã lên đơn cho bạn rồi! Xin hỏi trà sữa trân châu của bạn chọn mức đá và đường thế nào, dùng tại quán hay mang về ạ?",
      suggestedResponses: [
        {
          zh: "奶茶我要少冰、半糖，我在这儿吃。",
          pinyin: "Nǎichá wǒ yào shǎo bīng, bàn táng, wǒ zài zhèr chī.",
          vi: "Trà sữa cho mình ít đá, nửa đường, mình ăn tại quán.",
        },
        {
          zh: "去冰微糖吧，请帮我打包带走。",
          pinyin: "Qù bīng wēi táng ba, qǐng bāng wǒ dǎbāo dàizǒu.",
          vi: "Không đá ít đường nhé, nhờ bạn đóng gói mang về giúp mình.",
        },
        {
          zh: "正常冰半糖，请问一共多少钱？",
          pinyin: "Zhèngcháng bīng bàn táng, qǐngwèn yígòng duōshao qián?",
          vi: "Đá bình thường nửa đường, cho hỏi tổng cộng hết bao nhiêu tiền?",
        },
      ],
    },
    {
      match: /(少冰|去冰|半糖|微糖|打包|这儿吃|多少钱|扫码|微信|买单)/,
      replyZh: "好嘞，少冰半糖记好了！一共四十六块钱，您可以用微信或者支付宝扫桌上的二维码买单。",
      replyPinyin: "Hǎolei, shǎo bīng bàn táng jì hǎo le! Yígòng sìshíliù kuài qián, nín kěyǐ yòng Wēixìn huòzhě Zhīfùbǎo sǎo zhuō shàng de èrwéimǎ mǎidān.",
      replyVi: "Vâng, ít đá nửa đường ghi xong rồi! Tổng cộng 46 tệ, bạn có thể dùng WeChat hoặc Alipay quét mã QR trên bàn để thanh toán nhé.",
      suggestedResponses: [
        {
          zh: "我已经扫码付好了，麻烦给我拿一下餐巾纸。",
          pinyin: "Wǒ yǐjīng sǎomǎ fù hǎo le, máfan gěi wǒ ná yíxià cānjīnzhǐ.",
          vi: "Mình vừa quét mã trả xong rồi, phiền bạn lấy giúp mình ít giấy ăn nhé.",
        },
        {
          zh: "好的，请问这儿有免费的无线网络吗？",
          pinyin: "Hǎo de, qǐngwèn zhèr yǒu miǎnfèi de wúxiàn wǎngluò ma?",
          vi: "Vâng, cho hỏi ở đây có Wi-Fi miễn phí không ạ?",
        },
        {
          zh: "付好了，你们上菜真快，谢谢服务员！",
          pinyin: "Fù hǎo le, nǐmen shàngcài zhēn kuài, xièxie fúwùyuán!",
          vi: "Thanh toán xong rồi, quán lên món nhanh thật, cảm ơn bạn phục vụ!",
        },
      ],
    },
    {
      replyZh: "收到您的付款啦！餐巾纸给您放桌上了，热乎的小笼包马上就来，祝您用餐愉快！",
      replyPinyin: "Shōudào nín de fùkuǎn la! Cānjīnzhǐ gěi nín fàng zhuō shàng le, rèhu de xiǎolóngbāo mǎshàng jiù lái, zhù nín yòngcān yúkuài!",
      replyVi: "Nhận được thanh toán của bạn rồi! Giấy ăn mình đặt trên bàn nhé, tiểu long bao nóng hổi ra ngay đây, chúc bạn ngon miệng!",
      suggestedResponses: [
        {
          zh: "闻起来真香，下次我一定带朋友一起来尝尝！",
          pinyin: "Wén qǐlái zhēn xiāng, xià cì wǒ yídìng dài péngyou yìqǐ lái chángchang!",
          vi: "Ngửi thơm quá đi mất, lần sau nhất định mình sẽ dẫn bạn bè tới thử!",
        },
        {
          zh: "味道比我想象的还要地道，非常满意！",
          pinyin: "Wèidào bǐ wǒ xiǎngxiàng de hái yào dìdao, fēicháng mǎnyì!",
          vi: "Hương vị còn chuẩn vị hơn mình tưởng, cực kỳ hài lòng!",
        },
        {
          zh: "谢谢你们周到的服务，再见！",
          pinyin: "Xièxie nǐmen zhōudào de fúwù, zàijiàn!",
          vi: "Cảm ơn dịch vụ chu đáo của các bạn, tạm biệt!",
        },
      ],
    },
  ],

  // HSK 3: Hỏi đường, mua vé tàu cao tốc & Đặt khách sạn đi Hàng Châu (高铁与旅行)
  3: [
    {
      match: /(票|杭州|二等座|改签)/,
      replyZh: "我帮您查了一下，下午两点十分有一班去杭州东站的高铁，还有靠窗的二等座。请出示一下您的护照好吗？",
      replyPinyin: "Wǒ bāng nín chá le yíxià, xiàwǔ liǎng diǎn shí fēn yǒu yì bān qù Hángzhōu Dōngzhàn de gāotiě, hái yǒu kào chuāng de èrděngzuò. Qǐng chūshì yíxià nín de hùzhào hǎo ma?",
      replyVi: "Mình vừa tra giúp bạn, 2 giờ 10 chiều có chuyến tàu cao tốc đi ga Hàng Châu Đông, vẫn còn ghế hạng hai cạnh cửa sổ. Bạn vui lòng xuất trình hộ chiếu nhé?",
      suggestedResponses: [
        {
          zh: "太好了，给您我的护照，请帮我选靠窗的座位。",
          pinyin: "Tài hǎo le, gěi nín wǒ de hùzhào, qǐng bāng wǒ xuǎn kào chuāng de zuòwèi.",
          vi: "Tuyệt quá, gửi bạn hộ chiếu của mình, nhờ bạn chọn giúp chỗ ngồi cạnh cửa sổ.",
        },
        {
          zh: "好的，请问这趟高铁在几楼检票？大概几点到杭州？",
          pinyin: "Hǎo de, qǐngwèn zhè tàng gāotiě zài jǐ lóu jiǎnpiào? Dàgài jǐ diǎn dào Hángzhōu?",
          vi: "Vâng, cho hỏi chuyến tàu này soát vé ở tầng mấy và mấy giờ tới Hàng Châu ạ?",
        },
        {
          zh: "我的护照在这儿。请问外国旅客走人工通道进站吗？",
          pinyin: "Wǒ de hùzhào zài zhèr. Qǐngwèn wàiguó lǚkè zǒu réngōng tōngdào jìnzhàn ma?",
          vi: "Hộ chiếu mình đây. Cho hỏi hành khách nước ngoài đi cổng kiểm tra nhân công vào ga đúng không?",
        },
      ],
    },
    {
      match: /(西湖|酒店|地铁|怎么去|方便)/,
      replyZh: "到了杭州东站不用出站，直接换乘地铁一号线坐到龙翔桥站，走五分钟就到西湖边的酒店了，非常方便！",
      replyPinyin: "Dào le Hángzhōu Dōngzhàn búyòng chūzhàn, zhíjiē huànchéng dìtiě yī hào xiàn zuò dào Lóngxiángqiáo Zhàn, zǒu wǔ fēnzhōng jiù dào Xīhú biān de jiǔdiàn le, fēicháng fāngbiàn!",
      replyVi: "Tới ga Hàng Châu Đông không cần ra khỏi ga, chuyển thẳng sang tàu điện ngầm tuyến số 1 đi tới trạm Long Tường Kiều, đi bộ 5 phút là tới khách sạn bên Tây Hồ!",
      suggestedResponses: [
        {
          zh: "原来这么近！请问杭州地铁可以直接用手机扫码乘车吗？",
          pinyin: "Yuánlái zhème jìn! Qǐngwèn Hángzhōu dìtiě kěyǐ zhíjiē yòng shǒujī sǎomǎ chéngchē ma?",
          vi: "Hóa ra gần vậy! Cho hỏi tàu điện ngầm Hàng Châu có quét mã điện thoại đi thẳng được không?",
        },
        {
          zh: "太清楚了，谢谢！那我现在去二楼候车室检票来得及吗？",
          pinyin: "Tài qīngchu le, xièxie! Nà wǒ xiànzài qù èr lóu hòuchēshì jiǎnpiào láidejí ma?",
          vi: "Rõ ràng quá, cảm ơn bạn! Giờ mình lên phòng chờ tầng 2 soát vé có kịp không?",
        },
        {
          zh: "好的，我把路线记在手机里了，请问附近哪里可以买水？",
          pinyin: "Hǎo de, wǒ bǎ lùxiàn jì zài shǒujī lǐ le, qǐngwèn fùjìn nǎlǐ kěyǐ mǎi shuǐ?",
          vi: "Vâng, mình ghi lộ trình vào điện thoại rồi, cho hỏi gần đây mua nước ở đâu được ạ?",
        },
      ],
    },
    {
      match: /(护照|检票|几楼|人工|通道|来得及)/,
      replyZh: "您的车票办好了！检票口在二楼六B口，开车前十五分钟开始检票，拿护照走人工通道很快就能进站。",
      replyPinyin: "Nín de chēpiào bàn hǎo le! Jiǎnpiàokǒu zài èr lóu liù-B kǒu, kāichē qián shíwǔ fēnzhōng kāishǐ jiǎnpiào, ná hùzhào zǒu réngōng tōngdào hěn kuài jiù néng jìnzhàn.",
      replyVi: "Vé của bạn xong rồi! Cổng soát vé ở cửa 6B tầng 2, bắt đầu soát vé trước giờ tàu chạy 15 phút, cầm hộ chiếu đi lối nhân công vào ga rất nhanh.",
      suggestedResponses: [
        {
          zh: "明白了，请问到了杭州东站怎么坐地铁去西湖附近的酒店？",
          pinyin: "Míngbai le, qǐngwèn dào le Hángzhōu Dōngzhàn zěnme zuò dìtiě qù Xīhú fùjìn de jiǔdiàn?",
          vi: "Mình rõ rồi, cho hỏi tới ga Hàng Châu Đông thì đi tàu điện ngầm về khách sạn gần Tây Hồ thế nào?",
        },
        {
          zh: "谢谢您的提醒，我把护照和车票收好就上二楼。",
          pinyin: "Xièxie nín de tíxǐng, wǒ bǎ hùzhào hé chēpiào shōu hǎo jiù shàng èr lóu.",
          vi: "Cảm ơn lời nhắc của bạn, mình cất kỹ hộ chiếu xong là lên tầng 2 ngay.",
        },
        {
          zh: "您的服务真热情，第一次坐中国高铁感觉特别安心！",
          pinyin: "Nín de fúwù zhēn rèqíng, dì-yī cì zuò Zhōngguó gāotiě gǎnjué tèbié ānxīn!",
          vi: "Bạn hỗ trợ nhiệt tình quá, lần đầu đi tàu cao tốc Trung Quốc thấy rất yên tâm!",
        },
      ],
    },
    {
      replyZh: "完全来得及，支付宝和微信都能直接扫码坐杭州地铁！祝您在杭州西湖玩得开心，一路顺风！",
      replyPinyin: "Wánquán láidejí, Zhīfùbǎo hé Wēixìn dōu néng zhíjiē sǎomǎ zuò Hángzhōu dìtiě! Zhù nín zài Hángzhōu Xīhú wán de kāixīn, yílù shùnfēng!",
      replyVi: "Hoàn toàn kịp giờ, cả Alipay và WeChat đều quét mã đi tàu điện ngầm Hàng Châu được ngay! Chúc bạn dạo chơi Tây Hồ vui vẻ, thượng lộ bình an!",
      suggestedResponses: [
        {
          zh: "太感谢您了，我现在就去候车室，再见！",
          pinyin: "Tài gǎnxiè nín le, wǒ xiànzài jiù qù hòuchēshì, zàijiàn!",
          vi: "Cảm ơn bạn nhiều lắm, mình lên phòng chờ ngay đây, tạm biệt!",
        },
        {
          zh: "谢谢您的详细介绍，祝您工作顺利！",
          pinyin: "Xièxie nín de xiángxì jièshào, zhù nín gōngzuò shùnlì!",
          vi: "Cảm ơn phần hướng dẫn chi tiết của bạn, chúc bạn công việc thuận lợi!",
        },
        {
          zh: "好的，我已经把路线记清楚了，非常感谢！",
          pinyin: "Hǎo de, wǒ yǐjīng bǎ lùxiàn jì qīngchu le, fēicháng gǎnxiè!",
          vi: "Vâng, mình đã nhớ kỹ lộ trình rồi, vô cùng cảm ơn bạn!",
        },
      ],
    },
  ],

  // HSK 4: Phỏng vấn xin việc tại công ty công nghệ — Giám đốc Trương (职场面试)
  4: [
    {
      match: /(经验|项目|越南|沟通|大学|毕业)/,
      replyZh: "既懂越南市场又能用中文流利沟通，这正是我们看重的能力！在之前的项目里，遇到紧迫的截止日期或意见分歧时你怎么处理？",
      replyPinyin: "Jì dǒng Yuènán shìchǎng yòu néng yòng Zhōngwén liúlì gōutōng, zhè zhèng shì wǒmen kànzhòng de nénglì! Zài zhīqián de xiàngmù lǐ, yùdào jǐnpò de jiézhǐ rìqī huò yìjiàn fēnqí shí nǐ zěnme chǔlǐ?",
      replyVi: "Vừa hiểu thị trường Việt Nam vừa giao tiếp tiếng Trung lưu loát đúng là năng lực chúng tôi rất coi trọng! Ở dự án trước, khi gặp hạn chót gấp gáp hoặc bất đồng ý kiến, bạn xử lý thế nào?",
      suggestedResponses: [
        {
          zh: "我会先按重要程度拆分任务，并及时和团队同步进度。",
          pinyin: "Wǒ huì xiān àn zhòngyào chéngdù chāifēn rènwu, bìng jíshí hé tuánduì tóngbù jìndù.",
          vi: "Tôi sẽ chia nhỏ đầu việc theo mức độ quan trọng trước, đồng thời cập nhật tiến độ kịp thời với nhóm.",
        },
        {
          zh: "遇到分歧时，我习惯通过用户数据和实际测试结果来达成共识。",
          pinyin: "Yùdào fēnqí shí, wǒ xíguàn tōngguò yònghù shùjù hé shíjì cèshì jiéguǒ lái dáchéng gòngshí.",
          vi: "Khi có bất đồng, tôi thường dựa trên dữ liệu người dùng và kết quả thử nghiệm thực tế để đạt đồng thuận.",
        },
        {
          zh: "我不仅会主动承担核心工作，而且乐于倾听同事的不同建议。",
          pinyin: "Wǒ bùjǐn huì zhǔdòng chéngdān héxīn gōngzuò, érqiě lèyú qīngtīng tóngshì de bùtóng jiànyì.",
          vi: "Tôi không những chủ động gánh vác phần việc cốt lõi mà còn sẵn lòng lắng nghe góp ý của đồng nghiệp.",
        },
      ],
    },
    {
      match: /(优势|压力|数据|拆分|分歧|合作|计划)/,
      replyZh: "思路非常清晰！我们深圳总部正在加速拓展东南亚市场，如果顺利入职，你对未来两年的职业规划是什么？",
      replyPinyin: "Sīlù fēicháng qīngxī! Wǒmen Shēnzhèn zǒngbù zhèngzài jiāsù tuòzhǎn Dōngnányà shìchǎng, rúguǒ shùnlì rùzhí, nǐ duì wèilái liǎng nián de zhíyè guīhuà shì shénme?",
      replyVi: "Tư duy rất mạch lạc! Trụ sở Thâm Quyến của chúng tôi đang tăng tốc mở rộng thị trường Đông Nam Á, nếu trúng tuyển, định hướng nghề nghiệp 2 năm tới của bạn là gì?",
      suggestedResponses: [
        {
          zh: "前半年我会深入熟悉产品体系，之后希望能独立负责越南本地化项目。",
          pinyin: "Qián bàn nián wǒ huì shēnrù shúxī chǎnpǐn tǐxì, zhīhòu xīwàng néng dúlì fùzé Yuènán běndìhuà xiàngmù.",
          vi: "Nửa năm đầu tôi sẽ nắm sâu hệ thống sản phẩm, sau đó mong được độc lập phụ trách dự án bản địa hóa tại Việt Nam.",
        },
        {
          zh: "我希望把跨文化沟通优势发挥出来，帮助团队提升东南亚用户满意度。",
          pinyin: "Wǒ xīwàng bǎ kuà wénhuà gōutōng yōushì fāhuī chūlái, bāngzhù tuánduì tíshēng Dōngnányà yònghù mǎnyìdù.",
          vi: "Tôi mong phát huy lợi thế giao tiếp liên văn hóa để giúp đội ngũ nâng cao độ hài lòng của người dùng Đông Nam Á.",
        },
        {
          zh: "我计划不断学习人工智能新工具，与公司共同成长。",
          pinyin: "Wǒ jìhuà búduàn xuéxí réngōng zhìnéng xīn gōngjù, yǔ gōngsī gòngtóng chéngzhǎng.",
          vi: "Tôi dự định không ngừng học các công cụ AI mới để cùng phát triển với công ty.",
        },
      ],
    },
    {
      match: /(本地化|规划|文化|贡献|人工智能|半年|成长)/,
      replyZh: "你的目标与我们部门战略非常契合！最后，关于岗位职责、团队氛围或者薪资福利，你有什么想问我的吗？",
      replyPinyin: "Nǐ de mùbiāo yǔ wǒmen bùmén zhànlüè fēicháng qìhé! Zuìhòu, guānyú gǎngwèi zhízé, tuánduì fēnwéi huòzhě xīnzī fúlì, nǐ yǒu shénme xiǎng wèn wǒ de ma?",
      replyVi: "Mục tiêu của bạn rất khớp với chiến lược phòng ban chúng tôi! Cuối cùng, về trách nhiệm vị trí, văn hóa nhóm hay chế độ đãi ngộ, bạn có muốn hỏi thêm điều gì không?",
      suggestedResponses: [
        {
          zh: "请问张经理，新人入职后会有专门的导师培训机制吗？",
          pinyin: "Qǐngwèn Zhāng jīnglǐ, xīnrén rùzhí hòu huì yǒu zhuānmén de dǎoshī péixùn jīzhì ma?",
          vi: "Xin hỏi Giám đốc Trương, nhân sự mới nhận việc có cơ chế mentor hướng dẫn riêng không ạ?",
        },
        {
          zh: "我想了解一下目前团队在越南市场最优先的目标是什么？",
          pinyin: "Wǒ xiǎng liǎojiě yíxià mùqián tuánduì zài Yuènán shìchǎng zuì yōuxiān de mùbiāo shì shénme?",
          vi: "Tôi muốn tìm hiểu mục tiêu ưu tiên hàng đầu hiện tại của nhóm ở thị trường Việt Nam là gì?",
        },
        {
          zh: "请问下一轮面试的流程和结果通知时间大概是多久？",
          pinyin: "Qǐngwèn xià yì lún miànshì de liúchéng hé jiéguǒ tōngzhī shíjiān dàgài shì duō jiǔ?",
          vi: "Xin hỏi quy trình vòng tiếp theo và thời gian thông báo kết quả khoảng bao lâu ạ?",
        },
      ],
    },
    {
      replyZh: "每位新同事都会配备资深导师，三天内人力资源部就会通知复试结果。今天你的中文表达非常出色，期待你加入团队！",
      replyPinyin: "Měi wèi xīn tóngshì dōu huì pèibèi zīshēn dǎoshī, sān tiān nèi rénlì zīyuán bù jiù huì tōngzhī fùshì jiéguǒ. Jīntiān nǐ de Zhōngwén biǎodá fēicháng chūsè, qīdài nǐ jiārù tuánduì!",
      replyVi: "Mỗi đồng nghiệp mới đều có mentor giàu kinh nghiệm đồng hành, trong 3 ngày phòng Nhân sự sẽ báo kết quả. Hôm nay khả năng diễn đạt tiếng Trung của bạn rất xuất sắc, mong sớm đón bạn vào đội ngũ!",
      suggestedResponses: [
        {
          zh: "非常感谢张经理的认可，我十分期待能与大家共事！",
          pinyin: "Fēicháng gǎnxiè Zhāng jīnglǐ de rènkě, wǒ shífēn qīdài néng yǔ dàjiā gòngshì!",
          vi: "Vô cùng cảm ơn sự ghi nhận của Giám đốc Trương, tôi rất mong được làm việc cùng mọi người!",
        },
        {
          zh: "谢谢您宝贵的时间，祝您工作顺利，再见！",
          pinyin: "Xièxie nín bǎoguì de shíjiān, zhù nín gōngzuò shùnlì, zàijiàn!",
          vi: "Cảm ơn thời gian quý báu của anh/chị, chúc anh/chị công việc thuận lợi, tạm biệt!",
        },
        {
          zh: "今天的交流让我收获很大，我会做好充分准备等候通知！",
          pinyin: "Jīntiān de jiāoliú ràng wǒ shōuhuò hěn dà, wǒ huì zuò hǎo chōngfèn zhǔnbèi děnghòu tōngzhī!",
          vi: "Buổi trao đổi hôm nay giúp tôi học hỏi được rất nhiều, tôi sẽ chuẩn bị thật tốt chờ tin báo!",
        },
      ],
    },
  ],

  // HSK 5: Thảo luận cân bằng công việc và cuộc sống số — Host Trần Triết (数字时代的平衡)
  5: [
    {
      match: /(界限|通知|人工智能|目标|内耗|效率)/,
      replyZh: "说到了点子上！很多听众也反映，即使关掉通知，心里还是忍不住想看手机。你是如何培养这种“离线专注力”的？",
      replyPinyin: "Shuō dào le diǎnzi shàng! Hěn duō tīngzhòng yě fǎnyìng, jíshǐ guāndiào tōngzhī, xīnlǐ háishi rěnbuzhù xiǎng kàn shǒujī. Nǐ shì rúhé péiyǎng zhè zhǒng \"líxiàn zhuānzhùlì\" de?",
      replyVi: "Nói trúng trọng tâm lắm! Nhiều thính giả cũng chia sẻ rằng dù đã tắt thông báo nhưng vẫn không kìm được thói quen cầm điện thoại. Bạn rèn luyện 'sự tập trung ngoại tuyến' đó bằng cách nào?",
      suggestedResponses: [
        {
          zh: "我会把手机放在另一个房间，用番茄工作法保持九十分钟深度专注。",
          pinyin: "Wǒ huì bǎ shǒujī fàng zài lìng yí gè fángjiān, yòng Fānqié gōngzuòfǎ bǎochí jiǔshí fēnzhōng shēndù zhuānzhù.",
          vi: "Tôi để điện thoại sang phòng khác và áp dụng phương pháp Pomodoro giữ 90 phút tập trung sâu.",
        },
        {
          zh: "培养线下爱好很重要，比如长跑、做饭或者阅读纸质书。",
          pinyin: "Péiyǎng xiànxià àihào hěn zhòngyào, bǐrú chángpǎo, zuòfàn huòzhě yuèdú zhǐzhì shū.",
          vi: "Nuôi dưỡng sở thích ngoài đời thực rất quan trọng, chẳng hạn chạy bộ, nấu ăn hoặc đọc sách giấy.",
        },
        {
          zh: "关键是跟团队约定好响应机制，真正紧急的事情直接打电话沟通。",
          pinyin: "Guānjiàn shì gēn tuánduì yuēdìng hǎo xiǎngyìng jīzhì, zhēnzhèng jǐnjí de shìqing zhíjiē dǎ diànhuà gōutōng.",
          vi: "Mấu chốt là thống nhất quy tắc phản hồi với nhóm: việc thực sự khẩn cấp thì gọi điện trực tiếp.",
        },
      ],
    },
    {
      match: /(房间|爱好|长跑|纸质书|团队|紧急|番茄)/,
      replyZh: "物理隔离加上团队共识，确实非常实用！那你觉得随着人工智能普及，未来人们的工作时间会缩短，还是竞争压力会更大？",
      replyPinyin: "Wùlǐ gélí jiāshàng tuánduì gòngshí, quèshí fēicháng shíyòng! Nà nǐ juéde suízhe réngōng zhìnéng pǔjí, wèilái rénmen de gōngzuò shíjiān huì suōduǎn, háishi jìngzhēng yālì huì gèng dà?",
      replyVi: "Cách ly vật lý cộng với quy ước nhóm quả thực rất thiết thực! Vậy theo bạn khi AI ngày càng phổ cập, thời gian làm việc của con người sẽ rút ngắn lại hay áp lực cạnh tranh càng lớn hơn?",
      suggestedResponses: [
        {
          zh: "一方面基础工作会更快完成，另一方面对创造力和审美能力的要求更高了。",
          pinyin: "Yì fāngmiàn jīchǔ gōngzuò huì gèng kuài wánchéng, lìng yì fāngmiàn duì chuàngzàolì hé shěnměi nénglì de yāoqiú gèng gāo le.",
          vi: "Một mặt việc cơ bản sẽ xong nhanh hơn, mặt khác yêu cầu về sức sáng tạo và thẩm mỹ lại cao hơn.",
        },
        {
          zh: "只要我们把技术当作助手而不是对手，就能腾出更多时间陪伴家人。",
          pinyin: "Zhǐyào wǒmen bǎ jìshù dàngzuò zhùshǒu ér bú shì duìshǒu, jiù néng téngchū gèng duō shíjiān péibàn jiārén.",
          vi: "Chỉ cần xem công nghệ là trợ thủ chứ không phải đối thủ, ta sẽ dành ra được nhiều thời gian bên gia đình hơn.",
        },
        {
          zh: "短期内可能会有转型焦虑，但长期来看它会推动更弹性的工作制度。",
          pinyin: "Duǎnqī nèi kěnéng huì yǒu zhuǎnxíng jiāolǜ, dàn chángqī láikàn tā huì tuīdòng gèng tánxìng de gōngzuò zhìdù.",
          vi: "Ngắn hạn có thể lo âu chuyển đổi, nhưng về dài hạn nó sẽ thúc đẩy chế độ làm việc linh hoạt hơn.",
        },
      ],
    },
    {
      replyZh: "“把技术当作助手而不是对手”这句话太精辟了！节目最后，如果给正在经历数字焦虑的年轻人提一条建议，你会说什么？",
      replyPinyin: "\"Bǎ jìshù dàngzuò zhùshǒu ér bú shì duìshǒu\" zhè jù huà tài jīngpì le! Jiémù zuìhòu, rúguǒ gěi zhèngzài jīnglì shùzì jiāolǜ de niánqīngrén tí yì tiáo jiànyì, nǐ huì shuō shénme?",
      replyVi: "Câu 'xem công nghệ là trợ thủ chứ không phải đối thủ' quá đắt giá! Khép lại chương trình, nếu gửi một lời khuyên cho các bạn trẻ đang lo âu giữa thời đại số, bạn sẽ nói gì?",
      suggestedResponses: [
        {
          zh: "允许自己偶尔“慢下来”，真正的成长往往发生在安静思考的时刻。",
          pinyin: "Yǔnxǔ zìjǐ ǒu'ěr \"màn xiàlái\", zhēnzhèng de chéngzhǎng wǎngwǎng fāshēng zài ānjìng sīkǎo de shíkè.",
          vi: "Hãy cho phép bản thân đôi lúc 'chậm lại', sự trưởng thành thực sự thường diễn ra trong khoảnh khắc tĩnh tâm suy ngẫm.",
        },
        {
          zh: "别让屏幕里的碎片信息代替真实世界里的阳光、运动和面对面交流。",
          pinyin: "Bié ràng píngmù lǐ de suìpiàn xìnxī dàitì zhēnshí shìjiè lǐ de yángguāng, yùndòng hé miànduìmiàn jiāoliú.",
          vi: "Đừng để thông tin vụn vặt trên màn hình thay thế ánh nắng, vận động và trò chuyện trực tiếp ngoài đời thực.",
        },
        {
          zh: "保持好奇心与自律，做时间的主人，生活自然会找到平衡。",
          pinyin: "Bǎochí hàoqíxīn yǔ zìlǜ, zuò shíjiān de zhǔrén, shēnghuó zìrán huì zhǎodào pínghéng.",
          vi: "Giữ trí tò mò và sự tự giác, làm chủ thời gian thì cuộc sống tự khắc tìm thấy điểm cân bằng.",
        },
      ],
    },
    {
      replyZh: "非常感谢你今天在播客里的深度分享！相信这番真诚的见解会给听众带来很多启发，期待下次再邀你做客！",
      replyPinyin: "Fēicháng gǎnxiè nǐ jīntiān zài bōkè lǐ de shēndù fēnxiǎng! Xiāngxìn zhè fān zhēnchéng de jiànjiě huì gěi tīngzhòng dàilái hěn duō qǐfā, qīdài xià cì zài yāo nǐ zuòkè!",
      replyVi: "Cảm ơn phần chia sẻ sâu sắc của bạn trên podcast hôm nay! Tin rằng những góc nhìn chân thành này sẽ truyền nhiều cảm hứng cho thính giả, hẹn dịp tới lại mời bạn ghé trò chuyện!",
      suggestedResponses: [
        {
          zh: "谢谢陈哲的邀请，今天和你交流非常愉快，下次见！",
          pinyin: "Xièxie Chén Zhé de yāoqǐng, jīntiān hé nǐ jiāoliú fēicháng yúkuài, xià cì jiàn!",
          vi: "Cảm ơn lời mời của Trần Triết, trò chuyện cùng bạn hôm nay rất vui, hẹn gặp lần tới!",
        },
        {
          zh: "也感谢各位听众的收听，祝大家都能拥有从容充实的生活！",
          pinyin: "Yě gǎnxiè gèwèi tīngzhòng de shōutīng, zhù dàjiā dōu néng yōngyǒu cóngróng chōngshí de shēnghuó!",
          vi: "Cũng xin cảm ơn quý thính giả đã lắng nghe, chúc mọi người luôn có cuộc sống ung dung và trọn vẹn!",
        },
        {
          zh: "荣幸之至，期待未来继续探讨更多有趣的话题！",
          pinyin: "Róngxìng zhī zhì, qīdài wèilái jìxù tàntǎo gèng duō yǒuqù de huàtí!",
          vi: "Rất vinh dự, mong tương lai tiếp tục bàn luận thêm nhiều chủ đề thú vị hơn nữa!",
        },
      ],
    },
  ],

  // HSK 6: Tranh biện văn hóa & Thành ngữ ứng dụng — Giáo sư Chu (文化底蕴与创新)
  6: [
    {
      match: /(相辅相成|无源之水|潜移默化|兼收并蓄|求同存异)/,
      replyZh: "立论高远！正如您所言，文化创新绝非凭空捏造。但在商业快餐文化盛行的当下，如何避免对传统符号的肤浅消费，真正做到“精益求精”？",
      replyPinyin: "Lìlùn gāoyuǎn! Zhèngrú nín suǒ yán, wénhuà chuàngxīn juéfēi píngkōng-niēzào. Dàn zài shāngyè kuàicān wénhuà shèngxíng de dāngxià, rúhé bìmiǎn duì chuántǒng fúhào de fūqiǎn xiāofèi, zhēnzhèng zuòdào \"jīngyìqiújīng\"?",
      replyVi: "Lập luận rất tầm cỡ! Đúng như bạn nói, sáng tạo văn hóa chẳng thể bịa đặt từ hư không. Nhưng giữa thời văn hóa mì ăn liền thương mại hóa, làm sao tránh việc tiêu thụ hời hợt các biểu tượng truyền thống để thực sự đạt tới sự 'tinh ích cầu tinh'?",
      suggestedResponses: [
        {
          zh: "创作者必须沉下心来考据历史内涵，切忌急功近利、流于表面。",
          pinyin: "Chuàngzuòzhě bìxū chén xià xīn lái kǎojù lìshǐ nèihán, qièjì jígōng-jìnlì, liúyú biǎomiàn.",
          vi: "Người sáng tạo phải tĩnh tâm khảo cứu nội hàm lịch sử, tuyệt đối tránh nóng vội chạy theo lợi trước mắt mà rơi vào hời hợt.",
        },
        {
          zh: "唯有将非遗匠人的严谨技艺与当代设计融会贯通，作品方能经得起时间检验。",
          pinyin: "Wéiyǒu jiāng fēiyí jiàngrén de yǎnjǐn jìyì yǔ dāngdài shèjì rónghuì-guàntōng, zuòpǐn fāng néng jīngdeqǐ shíjiān jiǎnyàn.",
          vi: "Chỉ khi dung hợp tay nghề chuẩn mực của nghệ nhân di sản với thiết kế đương đại, tác phẩm mới chịu được thử thách của thời gian.",
        },
        {
          zh: "教育与审美普及至关重要，大众鉴赏力提高了，优质文化产品自然脱颖而出。",
          pinyin: "Jiàoyù yǔ shěnměi pǔjí zhìguān zhòngyào, dàzhòng jiànshǎnglì tígāo le, yōuzhì wénhuà chǎnpǐn zìrán tuōyǐng-érchū.",
          vi: "Giáo dục và phổ cập thẩm mỹ tối quan trọng; khi sức thưởng thức của công chúng nâng cao, sản phẩm văn hóa chất lượng tự khắc tỏa sáng.",
        },
      ],
    },
    {
      match: /(急功近利|融会贯通|脱颖而出|历史|教育|设计|匠人)/,
      replyZh: "一语中的！中越两国在东方文化传统上有诸多共鸣。在跨国文化交流方面，您认为青年学者该如何扮演好桥梁角色？",
      replyPinyin: "Yìyǔ-zhòngdì! Zhōng-Yuè liǎng guó zài Dōngfāng wénhuà chuántǒng shàng yǒu zhūduō gòngmíng. Zài kuàguó wénhuà jiāoliú fāngmiàn, nín rènwéi qīngnián xuézhě gāi rúhé bànyǎn hǎo qiáoliáng juésè?",
      replyVi: "Một lời trúng đích! Trung Quốc và Việt Nam có rất nhiều nét đồng điệu trong truyền thống văn hóa phương Đông. Về giao lưu văn hóa xuyên biên giới, theo bạn các học giả trẻ nên đóng vai trò nhịp cầu như thế nào?",
      suggestedResponses: [
        {
          zh: "我们应当精通双语与两国历史，在互译和对话中消除误解、取长补短。",
          pinyin: "Wǒmen yīngdāng jīngtōng shuāngyǔ yǔ liǎng guó lìshǐ, zài hùyì hé duìhuà zhōng xiāochú wùjiě, qǔcháng-bǔduǎn.",
          vi: "Chúng ta nên tinh thông song ngữ và lịch sử hai nước, xóa bỏ hiểu lầm và học hỏi lẫn nhau qua dịch thuật đối thoại.",
        },
        {
          zh: "借助短视频、数字博物馆等新兴媒介，把东方美学故事讲得生动传神。",
          pinyin: "Jièzhù duǎnshìpín, shùzì bówùguǎn děng xīnxīng méijiè, bǎ Dōngfāng měixué gùshi jiǎng de shēngdòng chuánshén.",
          vi: "Mượn các phương tiện mới như video ngắn, bảo tàng số để kể câu chuyện mỹ học phương Đông thật sinh động có hồn.",
        },
        {
          zh: "秉持和而不同、美美与共的精神，在尊重各自特色的基础上推动深度合作。",
          pinyin: "Bǐngchí hé'ér-bùtóng, měiměi-yǔgòng de jīngshén, zài zūnzhòng gèzì tèsè de jīchǔ shàng tuīdòng shēndù hézuò.",
          vi: "Giữ tinh thần hòa hợp mà không hòa tan, cùng tôn vinh vẻ đẹp riêng để thúc đẩy hợp tác chiều sâu.",
        },
      ],
    },
    {
      replyZh: "说得入木三分！既有文化定力，又有国际视野，真正体现了“守正创新、与时俱进”的学者风范。今日与您论道，实在令人受益匪浅！",
      replyPinyin: "Shuō de rùmù-sānfēn! Jì yǒu wénhuà dìnglì, yòu yǒu guójì shìyě, zhēnzhèng tǐxiàn le \"shǒuzhèng-chuàngxīn, yǔshí-jùjìn\" de xuézhě fēngfàn. Jīnrì yǔ nín lùndào, shízài lìng rén shòuyì-fěiqiǎn!",
      replyVi: "Phân tích sắc bén thấu cốt tủy! Vừa có bản lĩnh văn hóa vừa có tầm nhìn quốc tế, thể hiện trọn vẹn phong thái học giả 'giữ gốc sáng tạo, tiến cùng thời đại'. Hôm nay đàm đạo cùng bạn thực sự vô cùng bổ ích!",
      suggestedResponses: [
        {
          zh: "周教授过奖了，聆听您的高见让我茅塞顿开、获益良多！",
          pinyin: "Zhōu jiàoshòu guòjiǎng le, língtīng nín de gāojiàn ràng wǒ máosè-dùnkāi, huòyì-liángduō!",
          vi: "Giáo sư Chu quá khen rồi, lắng nghe cao kiến của thầy giúp tôi sáng tỏ thông suốt, thu hoạch rất nhiều!",
        },
        {
          zh: "文化传承任重道远，晚辈定当继续潜心钻研，不负时代使命。",
          pinyin: "Wénhuà chuánchéng rènzhòng-dàoyuǎn, wǎnbèi dìng dāng jìxù qiánxīn zuānyán, bú fù shídài shǐmìng.",
          vi: "Truyền thừa văn hóa gánh nặng đường xa, hậu bối nhất định tiếp tục chuyên tâm nghiên cứu không phụ sứ mệnh thời đại.",
        },
        {
          zh: "感谢周教授赐教，期待日后在学术论坛上再次向您请益！",
          pinyin: "Gǎnxiè Zhōu jiàoshòu cìjiào, qīdài rìhòu zài xuéshù lùntán shàng zàicì xiàng nín qǐngyì!",
          vi: "Cảm ơn sự chỉ giáo của Giáo sư Chu, mong ngày sau lại được thỉnh giáo thầy tại diễn đàn học thuật!",
        },
      ],
    },
    {
      replyZh: "后生可畏，未来可期！愿我们共同携手，让东方文化瑰宝在世界舞台上绽放更加夺目的光彩！",
      replyPinyin: "Hòushēng-kěwèi, wèilái kě qī! Yuàn wǒmen gòngtóng xiéshǒu, ràng Dōngfāng wénhuà guībǎo zài shìjiè wǔtái shàng zhànfàng gèngjiā duómù de guāngcǎi!",
      replyVi: "Hậu sinh khả úy, tương lai rộng mở! Mong chúng ta cùng chung tay để kho tàng văn hóa phương Đông tỏa sáng rực rỡ hơn nữa trên sân khấu thế giới!",
      suggestedResponses: [
        {
          zh: "谨记教授勉励，我们定当全力以赴，再会！",
          pinyin: "Jǐnjì jiàoshòu miǎnlì, wǒmen dìng dāng quánlì-yǐfù, zàihuì!",
          vi: "Xin khắc ghi lời khích lệ của Giáo sư, chúng tôi nhất định dốc hết sức mình, hẹn gặp lại!",
        },
        {
          zh: "衷心祝愿本次文化论坛圆满成功，周教授保重！",
          pinyin: "Zhōngxīn zhùyuàn běn cì wénhuà lùntán yuánmǎn chénggōng, Zhōu jiàoshòu bǎozhòng!",
          vi: "Chân thành chúc diễn đàn văn hóa lần này thành công viên mãn, kính chúc Giáo sư Chu dồi dào sức khỏe!",
        },
        {
          zh: "志合者不以山海为远，期待与您再次相聚论道！",
          pinyin: "Zhìhézhě bù yǐ shānhǎi wéi yuǎn, qīdài yǔ nín zàicì xiāngjù lùndào!",
          vi: "Người cùng chí hướng chẳng ngại núi biển cách xa, mong sớm hội ngộ đàm đạo cùng thầy!",
        },
      ],
    },
  ],
};

function inferScenarioLevel(body: SpeakingPartnerRequest): number {
  if (body.hskLevel && body.hskLevel >= 1 && body.hskLevel <= 6) {
    return Math.round(body.hskLevel);
  }
  const combined = `${body.scenarioId ?? ""} ${body.scenarioTitle ?? ""} ${body.systemContext ?? ""}`;
  if (/6|文化|成语|chuàngxīn/i.test(combined)) return 6;
  if (/5|数字|平衡/i.test(combined)) return 5;
  if (/4|面试|职场/i.test(combined)) return 4;
  if (/3|高铁|旅行|酒店/i.test(combined)) return 3;
  if (/2|餐厅|点菜|奶茶/i.test(combined)) return 2;
  return 1;
}

function buildBuiltInRoleplayTurn(
  body: SpeakingPartnerRequest,
): SpeakingPartnerResponse {
  const level = inferScenarioLevel(body);
  const rawUserText = (body.userText ?? "").trim();
  const history = body.history ?? [];
  const audioInfo = estimateAudioMetrics(body.audioBase64);

  const effectiveUserZh =
    rawUserText ||
    (level === 1
      ? "你好，很高兴认识你！"
      : level === 2
        ? "你好，我想点一份宫保鸡丁和一杯奶茶。"
        : level === 3
          ? "请问去高铁站怎么走？"
          : level === 4
            ? "面试官您好，我有两年的软件开发经验。"
            : level === 5
              ? "我觉得数字时代需要合理规划工作和休息时间。"
              : "我认为传统文化与现代创新可以相辅相成。");

  const hasHanzi = /[\u4e00-\u9fff]/.test(effectiveUserZh);
  const grammarDiag = hasHanzi
    ? analyzeChineseSentenceGrammar(effectiveUserZh)
    : {
        correctedZh: effectiveUserZh,
        issues: ["Hãy ưu tiên trả lời bằng chữ Hán hoặc bấm chọn câu gợi ý bên dưới để luyện mặt chữ nhé!"],
        grammarTip: "Kết hợp vừa nhìn chữ Hán vừa phát âm to giúp ghi nhớ gấp đôi.",
        penalty: 20,
      };

  const sandhiNotes = hasHanzi ? detectMandarinToneSandhi(grammarDiag.correctedZh) : [];
  const charCount = (effectiveUserZh.match(/[\u4e00-\u9fff]/g) ?? []).length;

  // Pick next contextual AI reply that hasn't been spoken yet in history
  const tree = SCENARIO_TREES[level] ?? SCENARIO_TREES[1];
  const pastAiReplies = new Set(
    history.filter((h) => h.role === "ai").map((h) => h.zh.trim()),
  );

  let chosenStage =
    tree.find(
      (stage) =>
        stage.match &&
        stage.match.test(effectiveUserZh) &&
        !pastAiReplies.has(stage.replyZh),
    ) ??
    tree.find((stage) => !pastAiReplies.has(stage.replyZh)) ??
    tree[history.filter((h) => h.role === "user").length % tree.length];

  // Dynamic adaptation if user explicitly asked "你呢" / "你叫什么" on HSK 1
  if (level === 1 && /叫什么/.test(effectiveUserZh) && !pastAiReplies.has("我叫林明，是北京大学的大学生。你平时喜欢做什么？")) {
    chosenStage = {
      replyZh: "我叫林明，是北京大学的大学生。你平时喜欢做什么？",
      replyPinyin: "Wǒ jiào Lín Míng, shì Běijīng Dàxué de dàxuéshēng. Nǐ píngshí xǐhuan zuò shénme?",
      replyVi: "Mình tên là Lâm Minh, sinh viên Đại học Bắc Kinh. Bình thường bạn thích làm gì?",
      suggestedResponses: [
        {
          zh: "我平时喜欢听音乐和看中国电影。",
          pinyin: "Wǒ píngshí xǐhuan tīng yīnyuè hé kàn Zhōngguó diànyǐng.",
          vi: "Bình thường mình thích nghe nhạc và xem phim Trung Quốc.",
        },
        {
          zh: "我喜欢去旅行，也喜欢吃北京烤鸭！",
          pinyin: "Wǒ xǐhuan qù lǚyóu, yě xǐhuan chī Běijīng kǎoyā!",
          vi: "Mình thích đi du lịch và cũng thích ăn vịt quay Bắc Kinh!",
        },
        {
          zh: "我喜欢运动，周末常和朋友去跑步。",
          pinyin: "Wǒ xǐhuan yùndòng, zhōumò cháng hé péngyou qù pǎobù.",
          vi: "Mình thích thể thao, cuối tuần hay đi chạy bộ với bạn bè.",
        },
      ],
    };
  }

  const baseGrammar = hasHanzi
    ? Math.min(98, Math.max(60, 86 + Math.min(10, charCount) - grammarDiag.penalty))
    : 58;

  const basePronunciation = audioInfo.hasAudio
    ? audioInfo.isLikelySilentOrTooShort
      ? 62
      : Math.min(97, 84 + Math.min(11, Math.round(charCount * 0.8)))
    : hasHanzi
      ? Math.min(96, 85 + Math.min(9, Math.round(charCount * 0.7)))
      : 68;

  let feedbackVi: string;
  if (!rawUserText && audioInfo.hasAudio) {
    feedbackVi =
      "Đã nhận tín hiệu giọng nói của bạn! Hãy tiếp tục đọc to rõ thanh điệu theo câu gợi ý hoặc tự do mở rộng ý bằng tiếng Trung nhé.";
  } else if (grammarDiag.issues.length > 0) {
    feedbackVi = grammarDiag.issues[0];
  } else if (sandhiNotes.length > 0) {
    feedbackVi = `Câu trả lời rất tự nhiên! Lưu ý phát âm: ${sandhiNotes[0]}`;
  } else {
    feedbackVi = `Phản xạ giao tiếp HSK ${level} rất tốt! Cách dùng từ «${grammarDiag.correctedZh.slice(0, 12)}${grammarDiag.correctedZh.length > 12 ? "…" : ""}» mạch lạc, đúng ngữ cảnh.`;
  }

  return {
    replyZh: chosenStage.replyZh,
    replyPinyin: chosenStage.replyPinyin || chineseToPinyin(chosenStage.replyZh),
    replyVi: chosenStage.replyVi,
    pronunciationScore: basePronunciation,
    grammarScore: baseGrammar,
    correctedUserZh: grammarDiag.correctedZh,
    feedbackVi,
    suggestedResponses: chosenStage.suggestedResponses,
    mode: "built-in-ai",
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SpeakingPartnerRequest;
    if (!body.userText?.trim() && !body.audioBase64) {
      return NextResponse.json(
        { error: "Vui lòng nói hoặc nhập câu tiếng Trung để hội thoại." },
        { status: 400 },
      );
    }

    const apiKey = resolveGeminiApiKey(request);
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Phòng hội thoại AI chưa được kết nối. Em không muốn trả lời theo kịch bản có sẵn khi chưa hiểu câu anh vừa nói.",
        },
        { status: 503 },
      );
    }

    try {
      const ai = createGeminiClient(apiKey);
      const level = inferScenarioLevel(body);
      const historyTranscript = (body.history ?? [])
        .slice(-8)
        .map((turn) => `${turn.role === "ai" ? "AI" : "Người học"}: ${turn.zh}`)
        .join("\n");

      const prompt = [
        `Bạn đang đóng vai đối tác hội thoại tiếng Trung thực tế ở cấp độ HSK ${level}.`,
        `Chủ đề kịch bản: "${body.scenarioTitle ?? body.scenarioId ?? "Giao tiếp HSK"}".`,
        body.systemContext ? `Ngữ cảnh vai diễn: ${body.systemContext}` : "",
        historyTranscript ? `Lịch sử hội thoại gần nhất:\n${historyTranscript}` : "",
        body.userText?.trim()
          ? `Câu người học vừa nói/nhập: "${body.userText.trim()}"`
          : "Người học vừa gửi đoạn thu âm giọng nói tiếng Trung đính kèm.",
        "Nhiệm vụ:",
        "Ưu tiên nội dung câu mới nhất của người học. Kịch bản chỉ là bối cảnh, không phải danh sách câu trả lời bắt buộc. Không tự chuyển sang chủ đề khác hoặc dùng câu thoại mẫu nếu câu đó không liên quan trực tiếp.",
        "Nếu người học nói ngoài chủ đề, hãy trả lời đúng điều họ vừa nói trước rồi mới nhẹ nhàng nối lại tình huống. Nếu âm thanh hoặc ý nghĩa chưa rõ, hãy nói rằng bạn chưa hiểu và hỏi lại ngắn gọn; tuyệt đối không đoán ý rồi trả lời một chủ đề khác.",
        body.audioBase64
          ? "Âm thanh là nguồn chính. Nếu transcript nhận dạng từ trình duyệt không khớp âm thanh, hãy dựa vào âm thanh và sửa transcript trong correctedUserZh. Nếu không nghe rõ, hãy yêu cầu người học nhắc lại."
          : "Trả lời theo câu người học vừa nhập, không suy diễn thêm thông tin họ chưa nói.",
        `1. Đáp lại tự nhiên, đúng vai diễn bằng tiếng Trung phù hợp từ vựng HSK ${level} (replyZh, replyPinyin có dấu thanh điệu, replyVi dịch tiếng Việt tự nhiên) và đặt 1 câu hỏi mở để duy trì cuộc trò chuyện.`,
        "2. Chấm điểm phát âm (pronunciationScore 0-100), ngữ pháp (grammarScore 0-100), sửa câu của người học cho tự nhiên như người bản xứ (correctedUserZh) và nhận xét ngắn gọn bằng tiếng Việt (feedbackVi).",
        "3. Đưa ra đúng 3 câu gợi ý trả lời tiếp theo (suggestedResponses: mỗi câu gồm zh, pinyin, vi) phù hợp trực tiếp với câu hỏi bạn vừa đặt.",
      ]
        .filter(Boolean)
        .join("\n");

      const cleanMime = (body.mimeType ?? "audio/webm").split(";")[0];
      const modelToUse = body.audioBase64 ? FAST_GEMINI_MODEL : DEFAULT_GEMINI_MODEL;
      const inputPayload = body.audioBase64
        ? [
            { type: "text" as const, text: prompt },
            {
              type: "audio" as const,
              data: body.audioBase64,
              mime_type: cleanMime,
            },
          ]
        : prompt;

      const response = await ai.interactions.create({
        model: modelToUse,
        input: inputPayload,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              replyZh: { type: "string" },
              replyPinyin: { type: "string" },
              replyVi: { type: "string" },
              pronunciationScore: { type: "number" },
              grammarScore: { type: "number" },
              correctedUserZh: { type: "string" },
              feedbackVi: { type: "string" },
              suggestedResponses: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    zh: { type: "string" },
                    pinyin: { type: "string" },
                    vi: { type: "string" },
                  },
                  required: ["zh", "pinyin", "vi"],
                },
              },
            },
            required: [
              "replyZh",
              "replyPinyin",
              "replyVi",
              "pronunciationScore",
              "grammarScore",
              "correctedUserZh",
              "feedbackVi",
              "suggestedResponses",
            ],
          },
        },
      });

      if (response.output_text) {
        const parsed = JSON.parse(response.output_text) as Omit<
          SpeakingPartnerResponse,
          "mode"
        >;
        if (parsed.replyZh && Array.isArray(parsed.suggestedResponses)) {
          return NextResponse.json({
            ...parsed,
            suggestedResponses: parsed.suggestedResponses.slice(0, 3),
            mode: "gemini-ai",
          } satisfies SpeakingPartnerResponse);
        }
      }
    } catch {
      return NextResponse.json(
        {
          error:
            "AI chưa xử lý được câu vừa nói. Em chưa tạo câu trả lời thay thế để tránh lạc đề; anh thử lại sau nhé.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        error:
          "AI không trả về câu trả lời hợp lệ. Em chưa tạo câu thay thế để tránh phản hồi sai ý.",
      },
      { status: 502 },
    );
  } catch {
    return NextResponse.json(
      { error: "Không thể xử lý lượt hội thoại lúc này." },
      { status: 500 },
    );
  }
}
