import type { HskLevelNumber } from "@/data/hsk/types";

export interface DialogueLine {
  zh: string;
  pinyin: string;
  vi: string;
}

export interface ScenarioKeyVocab {
  hanzi: string;
  pinyin: string;
  meaning: string;
}

export interface SpeakingScenario {
  id: string;
  hskLevel: HskLevelNumber;
  title: string;
  titleZh: string;
  titlePinyin: string;
  situationVi: string;
  aiRole: string;
  userRole: string;
  openingLine: DialogueLine;
  starterPrompts: DialogueLine[];
  keyVocab: ScenarioKeyVocab[];
}

export const SPEAKING_SCENARIOS: SpeakingScenario[] = [
  {
    id: "hsk1-new-friend",
    hskLevel: 1,
    title: "Làm quen bạn mới ở Bắc Kinh",
    titleZh: "认识新朋友",
    titlePinyin: "Rènshi xīn péngyou",
    situationVi:
      "Bạn vừa đến khuôn viên Đại học Bắc Kinh và gặp một người bạn bản xứ thân thiện tại quán cà phê sinh viên. Hãy chào hỏi, giới thiệu tên, quốc tịch và hỏi thăm sở thích cơ bản.",
    aiRole: "Lâm Hiểu (林晓) — Sinh viên bản xứ tại Bắc Kinh",
    userRole: "Người học tiếng Trung mới đến Bắc Kinh giao lưu",
    openingLine: {
      zh: "你好！很高兴认识你。我叫林晓，我是中国人。你叫什么名字？你是哪国人？",
      pinyin:
        "Nǐ hǎo! Hěn gāoxìng rènshi nǐ. Wǒ jiào Lín Xiǎo, wǒ shì Zhōngguó rén. Nǐ jiào shénme míngzi? Nǐ shì nǎ guó rén?",
      vi: "Xin chào! Rất vui được làm quen với bạn. Mình tên là Lâm Hiểu, mình là người Trung Quốc. Bạn tên là gì? Bạn là người nước nào?",
    },
    starterPrompts: [
      {
        zh: "你好！我叫明安，我是越南人。很高兴认识你！",
        pinyin: "Nǐ hǎo! Wǒ jiào Míng'ān, wǒ shì Yuènán rén. Hěn gāoxìng rènshi nǐ!",
        vi: "Xin chào! Mình tên là Minh An, mình là người Việt Nam. Rất vui được làm quen với bạn!",
      },
      {
        zh: "你好，我是学生。我现在学习汉语，汉语很有意思。",
        pinyin: "Nǐ hǎo, wǒ shì xuésheng. Wǒ xiànzài xuéxí Hànyǔ, Hànyǔ hěn yǒuyìsi.",
        vi: "Xin chào, mình là sinh viên. Hiện tại mình đang học tiếng Trung, tiếng Trung rất thú vị.",
      },
      {
        zh: "我也很高兴认识你！今天北京天气很好，你喜欢喝茶还是喝咖啡？",
        pinyin:
          "Wǒ yě hěn gāoxìng rènshi nǐ! Jīntiān Běijīng tiānqì hěn hǎo, nǐ xǐhuan hē chá háishì hē kāfēi?",
        vi: "Mình cũng rất vui được gặp bạn! Hôm nay thời tiết Bắc Kinh rất đẹp, bạn thích uống trà hay cà phê?",
      },
    ],
    keyVocab: [
      { hanzi: "认识", pinyin: "rènshi", meaning: "làm quen, quen biết" },
      { hanzi: "高兴", pinyin: "gāoxìng", meaning: "vui mừng, phấn khởi" },
      { hanzi: "名字", pinyin: "míngzi", meaning: "tên" },
      { hanzi: "越南人", pinyin: "Yuènán rén", meaning: "người Việt Nam" },
      { hanzi: "学习", pinyin: "xuéxí", meaning: "học tập" },
      { hanzi: "朋友", pinyin: "péngyou", meaning: "bạn bè" },
    ],
  },
  {
    id: "hsk2-order-food",
    hskLevel: 2,
    title: "Gọi trà sữa & Món ăn tại quán Trung Hoa",
    titleZh: "在餐厅点菜",
    titlePinyin: "Zài cāntīng diǎncài",
    situationVi:
      "Bạn bước vào một tiệm ẩm thực & trà sữa nổi tiếng ở Thượng Hải giờ ăn trưa. Hãy gọi món ăn, chọn mức đá/đường cho trà sữa, hỏi về độ cay và thanh toán.",
    aiRole: "Nhân viên phục vụ nhà hàng Thượng Hải (服务员)",
    userRole: "Thực khách gọi món ăn trưa và trà sữa",
    openingLine: {
      zh: "欢迎光临！请问您几位？今天我们有招牌小笼包、牛肉面和珍珠奶茶，您想点什么？",
      pinyin:
        "Huānyíng guānglín! Qǐngwèn nín jǐ wèi? Jīntiān wǒmen yǒu zhāopái xiǎolóngbāo, niúròumiàn hé zhēnzhū nǎichá, nín xiǎng diǎn shénme?",
      vi: "Chào mừng quý khách! Xin hỏi quý khách đi mấy người ạ? Hôm nay quán có tiểu long bao đặc trưng, mì bò và trà sữa trân châu, quý khách muốn gọi món gì?",
    },
    starterPrompts: [
      {
        zh: "我一个人。我要一碗牛肉面，不要太辣，再来一杯珍珠奶茶。",
        pinyin:
          "Wǒ yí gè rén. Wǒ yào yì wǎn niúròumiàn, bú yào tài là, zài lái yì bēi zhēnzhū nǎichá.",
        vi: "Mình đi một người. Cho mình một bát mì bò đừng cay quá, và thêm một ly trà sữa trân châu.",
      },
      {
        zh: "奶茶我要少冰、半糖。请问小笼包多少钱一笼？",
        pinyin: "Nǎichá wǒ yào shǎo bīng, bàn táng. Qǐngwèn xiǎolóngbāo duōshao qián yì lóng?",
        vi: "Trà sữa cho mình ít đá, nửa đường nhé. Xin hỏi tiểu long bao bao nhiêu tiền một xửng?",
      },
      {
        zh: "我们两个人。请给我们推荐一下店里最好吃的菜吧！",
        pinyin: "Wǒmen liǎng gè rén. Qǐng gěi wǒmen tuījiàn yíxià diàn lǐ zuì hǎochī de cài ba!",
        vi: "Chúng mình đi hai người. Nhờ bạn gợi ý giúp món ngon nhất của quán nhé!",
      },
    ],
    keyVocab: [
      { hanzi: "点菜", pinyin: "diǎncài", meaning: "gọi món" },
      { hanzi: "珍珠奶茶", pinyin: "zhēnzhū nǎichá", meaning: "trà sữa trân châu" },
      { hanzi: "少冰半糖", pinyin: "shǎo bīng bàn táng", meaning: "ít đá, 50% đường" },
      { hanzi: "牛肉面", pinyin: "niúròumiàn", meaning: "mì bò" },
      { hanzi: "不要太辣", pinyin: "bú yào tài là", meaning: "đừng cay quá" },
      { hanzi: "买单", pinyin: "mǎidān", meaning: "thanh toán hóa đơn" },
    ],
  },
  {
    id: "hsk3-highspeed-travel",
    hskLevel: 3,
    title: "Hỏi đường, mua vé tàu cao tốc & Đặt khách sạn",
    titleZh: "高铁与旅行",
    titlePinyin: "Gāotiě yǔ lǚxíng",
    situationVi:
      "Bạn đang ở ga tàu cao tốc chuẩn bị đi Hàng Châu du lịch cuối tuần. Bạn cần đổi chuyến tàu sớm hơn, hỏi lối ra cổng soát vé và nhờ tư vấn cách đi tàu điện ngầm về khách sạn gần Tây Hồ.",
    aiRole: "Nhân viên quầy hỗ trợ ga tàu cao tốc & Du lịch (车站客服)",
    userRole: "Hành khách tự túc đi tàu cao tốc đến Hàng Châu",
    openingLine: {
      zh: "您好！这里是高铁服务中心。请问您是要买去杭州的高铁票，还是需要改签车票呢？",
      pinyin:
        "Nín hǎo! Zhèlǐ shì gāotiě fúwù zhōngxīn. Qǐngwèn nín shì yào mǎi qù Hángzhōu de gāotiě piào, háishì xūyào gǎiqiān chēpiào ne?",
      vi: "Xin chào! Đây là trung tâm hỗ trợ tàu cao tốc. Xin hỏi bạn muốn mua vé đi Hàng Châu hay cần đổi giờ vé tàu ạ?",
    },
    starterPrompts: [
      {
        zh: "您好，我想买今天下午去杭州东站的两张二等座票，请问还有票吗？",
        pinyin:
          "Nín hǎo, wǒ xiǎng mǎi jīntiān xiàwǔ qù Hángzhōu Dōngzhàn de liǎng zhāng èrděngzuò piào, qǐngwèn hái yǒu piào ma?",
        vi: "Xin chào, mình muốn mua hai vé ghế hạng hai chiều nay đi ga Hàng Châu Đông, cho hỏi còn vé không ạ?",
      },
      {
        zh: "我已经订好酒店了，在西湖附近。到了杭州以后，坐地铁怎么去最方便？",
        pinyin:
          "Wǒ yǐjīng dìng hǎo jiǔdiàn le, zài Xīhú fùjìn. Dào le Hángzhōu yǐhòu, zuò dìtiě zěnme qù zuì fāngbiàn?",
        vi: "Mình đã đặt xong khách sạn ở gần Tây Hồ rồi. Khi tới Hàng Châu thì đi tàu điện ngầm thế nào tiện nhất?",
      },
      {
        zh: "麻烦问一下，我的护照放在背包里了，检票口在几楼？怎么走？",
        pinyin:
          "Máfan wèn yíxià, wǒ de hùzhào fàng zài bēibāo lǐ le, jiǎnpiàokǒu zài jǐ lóu? Zěnme zǒu?",
        vi: "Phiền bạn cho hỏi, hộ chiếu mình để trong ba lô rồi, cổng soát vé ở tầng mấy và đi lối nào ạ?",
      },
    ],
    keyVocab: [
      { hanzi: "高铁", pinyin: "gāotiě", meaning: "tàu cao tốc" },
      { hanzi: "二等座", pinyin: "èrděngzuò", meaning: "ghế hạng hai" },
      { hanzi: "改签", pinyin: "gǎiqiān", meaning: "đổi vé / đổi chuyến" },
      { hanzi: "检票口", pinyin: "jiǎnpiàokǒu", meaning: "cổng soát vé" },
      { hanzi: "预订酒店", pinyin: "yùdìng jiǔdiàn", meaning: "đặt trước khách sạn" },
      { hanzi: "护照", pinyin: "hùzhào", meaning: "hộ chiếu" },
    ],
  },
  {
    id: "hsk4-job-interview",
    hskLevel: 4,
    title: "Phỏng vấn xin việc tại công ty công nghệ",
    titleZh: "职场面试",
    titlePinyin: "Zhíchǎng miànshì",
    situationVi:
      "Bạn tham gia buổi phỏng vấn vị trí Chuyên viên Phát triển Sản phẩm / Thị trường Quốc tế tại một tập đoàn công nghệ ở Thâm Quyến. Hãy giới thiệu kinh nghiệm, điểm mạnh và cách giải quyết áp lực công việc.",
    aiRole: "Giám đốc Tuyển dụng tại Thâm Quyến (张经理 — HR Manager)",
    userRole: "Ứng viên ứng tuyển vị trí Quốc tế hóa sản phẩm",
    openingLine: {
      zh: "你好，欢迎参加今天的面试！我看过你的简历，印象很深。请先用中文简单介绍一下你的工作经验和专业优势吧。",
      pinyin:
        "Nǐ hǎo, huānyíng cānjiā jīntiān de miànshì! Wǒ kànguò nǐ de jiǎnlì, yìnxiàng hěn shēn. Qǐng xiān yòng Zhōngwén jiǎndān jièshào yíxià nǐ de gōngzuò jīngyàn hé zhuānyè yōushì ba.",
      vi: "Chào bạn, chào mừng đến buổi phỏng vấn hôm nay! Tôi đã xem CV của bạn và rất ấn tượng. Trước tiên hãy dùng tiếng Trung giới thiệu ngắn gọn kinh nghiệm làm việc và thế mạnh chuyên môn của bạn nhé.",
    },
    starterPrompts: [
      {
        zh: "张经理您好！我大学毕业后有两年的项目管理经验，既熟悉越南市场，也能用中文与团队高效沟通。",
        pinyin:
          "Zhāng jīnglǐ nín hǎo! Wǒ dàxué bìyè hòu yǒu liǎng nián de xiàngmù guǎnlǐ jīngyàn, jì shúxī Yuènán shìchǎng, yě néng yòng Zhōngwén yǔ tuánduì gāoxiào gōutōng.",
        vi: "Chào Giám đốc Trương! Sau khi tốt nghiệp đại học, tôi có 2 năm kinh nghiệm quản lý dự án, vừa am hiểu thị trường Việt Nam vừa có thể giao tiếp hiệu quả bằng tiếng Trung với đội ngũ.",
      },
      {
        zh: "我最大的优势是学习能力强、适应变化快。遇到压力时，我会先分析问题并制定清晰的计划。",
        pinyin:
          "Wǒ zuì dà de yōushì shì xuéxí nénglì qiáng, shìyìng biànhuà kuài. Yùdào yālì shí, wǒ huì xiān fēnxī wèntí bìng zhìdìng qīngxī de jìhuà.",
        vi: "Thế mạnh lớn nhất của tôi là khả năng tự học tốt và thích nghi nhanh. Khi gặp áp lực, tôi luôn phân tích vấn đề trước và lập kế hoạch rõ ràng.",
      },
      {
        zh: "我很认同贵公司的创新文化，希望能有机会为东南亚业务的发展做出贡献。",
        pinyin:
          "Wǒ hěn rèntóng guì gōngsī de chuàngxīn wénhuà, xīwàng néng yǒu jīhuì wèi Dōngnányà yèwù de fāzhǎn zuòchū gòngxiàn.",
        vi: "Tôi rất đồng điệu với văn hóa đổi mới của quý công ty, hy vọng có cơ hội đóng góp cho sự phát triển mảng kinh doanh Đông Nam Á.",
      },
    ],
    keyVocab: [
      { hanzi: "简历", pinyin: "jiǎnlì", meaning: "sơ yếu lý lịch (CV)" },
      { hanzi: "工作经验", pinyin: "gōngzuò jīngyàn", meaning: "kinh nghiệm làm việc" },
      { hanzi: "优势", pinyin: "yōushì", meaning: "ưu thế, điểm mạnh" },
      { hanzi: "高效沟通", pinyin: "gāoxiào gōutōng", meaning: "giao tiếp hiệu quả" },
      { hanzi: "适应", pinyin: "shìyìng", meaning: "thích nghi" },
      { hanzi: "贡献", pinyin: "gòngxiàn", meaning: "cống hiến, đóng góp" },
    ],
  },
  {
    id: "hsk5-digital-balance",
    hskLevel: 5,
    title: "Thảo luận cân bằng công việc và cuộc sống số",
    titleZh: "数字时代的平衡",
    titlePinyin: "Shùzì shídài de pínghéng",
    situationVi:
      "Trong một buổi tọa đàm podcast tiếng Trung về lối sống hiện đại, bạn và người dẫn chương trình bàn luận về làm việc từ xa, trí tuệ nhân tạo (AI) và cách giữ sự tập trung sâu giữa thời đại bùng nổ thông tin.",
    aiRole: "Trần Triết (陈哲) — Host Podcast Công nghệ & Đời sống",
    userRole: "Khách mời chia sẻ quan điểm về hiệu suất & sức khỏe tinh thần",
    openingLine: {
      zh: "欢迎来到我们的播客！如今智能手机和人工智能让工作效率大幅提高，但也让很多人陷入“随时在线”的焦虑。你平时如何平衡高效工作与个人生活？",
      pinyin:
        "Huānyíng láidào wǒmen de bōkè! Rújīn zhìnéng shǒujī hé réngōng zhìnéng ràng gōngzuò xiàolǜ dàfú tígāo, dàn yě ràng hěn duō rén xiànrù 'suíshí zàixiàn' de jiāolǜ. Nǐ píngshí rúhé pínghéng gāoxiào gōngzuò yǔ gèrén shēnghuó?",
      vi: "Chào mừng bạn đến với podcast của chúng tôi! Ngày nay smartphone và AI giúp hiệu suất công việc tăng mạnh, nhưng cũng khiến nhiều người rơi vào nỗi lo 'luôn phải trực tuyến'. Thường ngày bạn cân bằng giữa làm việc hiệu quả và đời sống cá nhân như thế nào?",
    },
    starterPrompts: [
      {
        zh: "我认为关键在于明确界限。下班后我会主动关闭工作通知，留出深度阅读和运动的时间。",
        pinyin:
          "Wǒ rènwéi guānjiàn zàiyú míngquè jièxiàn. Xiàbān hòu wǒ huì zhǔdòng guānbì gōngzuò tōngzhī, liúchū shēndù yuèdú hé yùndòng de shíjiān.",
        vi: "Tôi cho rằng mấu chốt nằm ở việc vạch rõ ranh giới. Sau giờ làm tôi chủ động tắt thông báo công việc để dành thời gian đọc sâu và tập thể dục.",
      },
      {
        zh: "人工智能确实能帮我们处理重复性的任务，但独立思考和专注力依然是不可替代的核心竞争力。",
        pinyin:
          "Réngōng zhìnéng quèshí néng bāng wǒmen chǔlǐ chóngfùxìng de rènwu, dàn dúlì sīkǎo hé zhuānzhùlì yīrán shì bùkě tìdài de héxīn jìngzhēnglì.",
        vi: "AI quả thực giúp chúng ta xử lý các tác vụ lặp lại, nhưng tư duy độc lập và sự tập trung vẫn là năng lực cạnh tranh cốt lõi không thể thay thế.",
      },
      {
        zh: "与其追求表面的忙碌，不如每天设定三个最重要的目标，这样既能保证效率，也能减少精神内耗。",
        pinyin:
          "Yǔqí zhuīqiú biǎomiàn de mánglù, bùrú měitiān shèdìng sān gè zuì zhòngyào de mùbiāo, zhèyàng jì néng bǎozhèng xiàolǜ, yě néng jiǎnshǎo jīngshén nèihào.",
        vi: "Thay vì chạy theo sự bận rộn bề nổi, chi bằng mỗi ngày đặt ra 3 mục tiêu quan trọng nhất; như vậy vừa đảm bảo hiệu suất vừa giảm tiêu hao năng lượng tinh thần.",
      },
    ],
    keyVocab: [
      { hanzi: "效率", pinyin: "xiàolǜ", meaning: "hiệu suất" },
      { hanzi: "焦虑", pinyin: "jiāolǜ", meaning: "lo âu, sốt ruột" },
      { hanzi: "平衡", pinyin: "pínghéng", meaning: "cân bằng" },
      { hanzi: "人工智能", pinyin: "réngōng zhìnéng", meaning: "trí tuệ nhân tạo (AI)" },
      { hanzi: "专注力", pinyin: "zhuānzhùlì", meaning: "khả năng tập trung" },
      { hanzi: "精神内耗", pinyin: "jīngshén nèihào", meaning: "bào mòn tinh thần nội tại" },
    ],
  },
  {
    id: "hsk6-cultural-debate",
    hskLevel: 6,
    title: "Tranh biện văn hóa & Thành ngữ ứng dụng",
    titleZh: "文化底蕴与创新",
    titlePinyin: "Wénhuà dǐyùn yǔ chuàngxīn",
    situationVi:
      "Tại diễn đàn giao lưu học thuật Á Đông, bạn cùng học giả văn hóa thảo luận sâu về mối quan hệ giữa bảo tồn di sản truyền thống và đổi mới sáng tạo trong kỷ nguyên toàn cầu hóa, vận dụng linh hoạt thành ngữ bốn chữ (成语).",
    aiRole: "Giáo sư Chu Minh Viễn (周明远教授) — Học giả Nghiên cứu Văn hóa",
    userRole: "Diễn giả trẻ tham luận về bảo tồn văn hóa & đổi mới sáng tạo",
    openingLine: {
      zh: "在全球化浪潮中，有人担心传统文化会逐渐式微，也有人认为现代科技能让古老智慧焕发新生。依您之见，我们应当如何做到“推陈出新”而不失文化根脉？",
      pinyin:
        "Zài quánqiúhuà làngcháo zhōng, yǒu rén dānxīn chuántǒng wénhuà huì zhújiàn shìwēi, yě yǒu rén rènwéi xiàndài kējì néng ràng gǔlǎo zhìhuì huànfā xīnshēng. Yī nín zhī jiàn, wǒmen yīngdāng rúhé zuòdào 'tuīchén-chūxīn' ér bù shī wénhuà gēnmài?",
      vi: "Trong làn sóng toàn cầu hóa, có người lo ngại văn hóa truyền thống sẽ dần mai một, nhưng cũng có ý kiến cho rằng công nghệ hiện đại giúp trí tuệ cổ xưa bừng sức sống mới. Theo kiến giải của bạn, chúng ta nên làm thế nào để 'thôi trần xuất tân' (đổi mới từ nền cũ) mà không đánh mất cội rễ văn hóa?",
    },
    starterPrompts: [
      {
        zh: "传承与创新并非水火不容，而是相辅相成的。只有深入了解历史底蕴，创新才不会成为无源之水。",
        pinyin:
          "Chuánchéng yǔ chuàngxīn bìngfēi shuǐhuǒ-bùróng, ér shì xiāngfǔ-xiāngchéng de. Zhǐyǒu shēnrù liǎojiě lìshǐ dǐyùn, chuàngxīn cái búhuì chéngwéi wúyuán-zhīshuǐ.",
        vi: "Kế thừa và đổi mới hoàn toàn không đối lập như nước với lửa, mà bổ trợ lẫn nhau. Chỉ khi thấu hiểu chiều sâu lịch sử, sự sáng tạo mới không trở thành nước không nguồn.",
      },
      {
        zh: "我们可以借助数字媒体与现代设计，让年轻一代在潜移默化中感受到传统美学的独特魅力。",
        pinyin:
          "Wǒmen kěyǐ jièzhù shùzì méitǐ yǔ xiàndài shèjì, ràng niánqīng yídài zài qiányí-mòhuà zhōng gǎnshòu dào chuántǒng měixué de dútè mèilì.",
        vi: "Chúng ta có thể mượn sức mạnh của truyền thông số và thiết kế đương đại để thế hệ trẻ cảm nhận sức hút độc đáo của mỹ học truyền thống một cách thấm dần tự nhiên.",
      },
      {
        zh: "各国文化交流应当秉持求同存异、兼收并蓄的态度，既坚守自身特色，又以开放的胸怀拥抱时代变革。",
        pinyin:
          "Gè guó wénhuà jiāoliú yīngdāng bǐngchí qiútóng-cúnyì, jiānshōu-bìngxù de tàidù, jì jiānshǒu zìshēn tèsè, yòu yǐ kāifàng de xiōnghuái yōngbào shídài biàngé.",
        vi: "Giao lưu văn hóa giữa các quốc gia nên giữ tinh thần cầu đồng tồn dị và tiếp thu chọn lọc, vừa giữ vững bản sắc riêng vừa mở rộng tấm lòng đón nhận biến chuyển của thời đại.",
      },
    ],
    keyVocab: [
      { hanzi: "推陈出新", pinyin: "tuīchén-chūxīn", meaning: "gạn đục khơi trong, đổi mới sáng tạo" },
      { hanzi: "相辅相成", pinyin: "xiāngfǔ-xiāngchéng", meaning: "bổ trợ, gắn kết chặt chẽ với nhau" },
      { hanzi: "潜移默化", pinyin: "qiányí-mòhuà", meaning: "mưa dầm thấm lâu, chuyển hóa tự nhiên" },
      { hanzi: "兼收并蓄", pinyin: "jiānshōu-bìngxù", meaning: "tiếp thu rộng rãi và dung hợp tinh hoa" },
      { hanzi: "底蕴", pinyin: "dǐyùn", meaning: "bề dày, chiều sâu văn hóa" },
      { hanzi: "焕发新生", pinyin: "huànfā xīnshēng", meaning: "bừng lên sức sống mới" },
    ],
  },
];

export function getSpeakingScenarioById(
  id: string,
): SpeakingScenario | undefined {
  return SPEAKING_SCENARIOS.find((scenario) => scenario.id === id);
}

export function getSpeakingScenariosByLevel(
  level: HskLevelNumber,
): SpeakingScenario[] {
  return SPEAKING_SCENARIOS.filter((scenario) => scenario.hskLevel === level);
}
