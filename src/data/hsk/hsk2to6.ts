import type { HskLesson, HskLevelNumber, VocabWord } from "./types";

type CompactRow = [
  id: string,
  hanzi: string,
  pinyin: string,
  toneNumbers: string,
  hanViet: string,
  meaning: string,
  pos: string,
  radical: string,
  exampleZh: string,
  examplePinyin: string,
  exampleVi: string,
  memoryTip: string,
];

function makeLevelWords(
  hskLevel: HskLevelNumber,
  lessonSlug: string,
  rows: CompactRow[],
): VocabWord[] {
  return rows.map(
    ([
      id,
      hanzi,
      pinyin,
      toneNumbers,
      hanViet,
      meaning,
      pos,
      radical,
      zh,
      examplePinyin,
      vi,
      memoryTip,
    ]) => ({
      id,
      hskLevel,
      lessonSlug,
      hanzi,
      pinyin,
      toneNumbers,
      hanViet,
      meaning,
      pos,
      radical,
      memoryTip,
      example: { zh, pinyin: examplePinyin, vi },
    }),
  );
}

export const HSK2_TO_6_LESSONS: HskLesson[] = [
  // ================= HSK 2 =================
  {
    id: "hsk2-l1",
    slug: "du-lich-suc-khoe-va-so-sanh",
    hskLevel: 2,
    order: 1,
    title: "Du lịch, Sức khỏe & Câu so sánh 比",
    titleZh: "旅游、健康与比较句",
    titlePinyin: "Lǚyóu, jiànkāng yǔ bǐjiàojù",
    summary:
      "Nâng cấp khả năng giao tiếp HSK 2 với câu so sánh hơn 比 (bǐ), kinh nghiệm từng trải 过 (guo) và chủ đề rèn luyện sức khỏe.",
    estimatedMinutes: 22,
    grammarPoints: [
      {
        title: "Câu so sánh hơn với 比 (bǐ)",
        pattern: "A + 比 + B + Tính từ (+ 一点儿 / 得多)",
        explanation:
          "Lưu ý không đặt 很 (hěn) trước tính từ trong câu so sánh 比; nếu muốn nhấn mạnh mức độ chênh lệch hãy thêm 得多 hoặc 一点儿 sau tính từ.",
        exampleZh: "今天比昨天冷得多。",
        examplePinyin: "Jīntiān bǐ zuótiān lěng de duō.",
        exampleVi: "Hôm nay lạnh hơn hôm qua rất nhiều.",
      },
      {
        title: "Trợ từ động thái chỉ trải nghiệm 过 (guo)",
        pattern: "Chủ ngữ + Động từ + 过 + Tân ngữ",
        explanation:
          "Diễn tả hành động đã từng trải qua ít nhất một lần trong quá khứ.",
        exampleZh: "我去过两次上海。",
        examplePinyin: "Wǒ qùguo liǎng cì Shànghǎi.",
        exampleVi: "Tôi đã từng đi Thượng Hải hai lần.",
      },
    ],
    words: makeLevelWords(2, "du-lich-suc-khoe-va-so-sanh", [
      ["hsk2-001", "旅游", "lǚyóu", "lv3you2", "lữ du", "du lịch", "Động từ", "方 (phương)", "暑假我们打算去云南旅游。", "Shǔjià wǒmen dǎsuàn qù Yúnnán lǚyóu.", "Kỳ nghỉ hè chúng tôi dự định đi Vân Nam du lịch.", "旅 (hành trình) + 游 (du ngoạn)."],
      ["hsk2-002", "比", "bǐ", "bi3", "tỷ", "so với, hơn", "Giới từ", "比 (tỷ)", "坐高铁比坐公共汽车快。", "Zuò gāotiě bǐ zuò gōnggòng qìchē kuài.", "Đi tàu cao tốc nhanh hơn đi xe buýt.", "Hai chữ 匕 đứng sát nhau như hai người đứng đo chiều cao."],
      ["hsk2-003", "身体", "shēntǐ", "shen1ti3", "thân thể", "sức khỏe, cơ thể", "Danh từ", "身 (thân)", "祝爷爷身体健康！", "Zhù yéye shēntǐ jiànkāng!", "Chúc ông nội dồi dào sức khỏe!", "Hỏi thăm sức khỏe: 你身体怎么样？"],
      ["hsk2-004", "运动", "yùndòng", "yun4dong4", "vận động", "tập thể thao, vận động", "Động từ / Danh từ", "辶 (sước)", "每天运动对身体很好。", "Měitiān yùndòng duì shēntǐ hěn hǎo.", "Tập thể dục mỗi ngày rất tốt cho sức khỏe.", "运 (di chuyển) + 动 (hoạt động)."],
      ["hsk2-005", "跑步", "pǎobù", "pao3bu4", "bào bộ", "chạy bộ", "Động từ ly hợp", "足 (túc)", "我早上六点去公园跑步。", "Wǒ zǎoshang liù diǎn qù gōngyuán pǎobù.", "6 giờ sáng tôi ra công viên chạy bộ.", "Bộ Túc (足 - bàn chân) chỉ hoạt động chạy nhảy."],
      ["hsk2-006", "生病", "shēngbìng", "sheng1bing4", "sinh bệnh", "bị ốm, đổ bệnh", "Động từ ly hợp", "疒 (nạch)", "他生病了，今天不能来上课。", "Tā shēngbìng le, jīntiān bù néng lái shàngkè.", "Cậu ấy bị ốm rồi, hôm nay không thể đi học.", "Bộ Nạch (疒) bao quanh biểu thị bệnh tật."],
      ["hsk2-007", "吃药", "chī yào", "chi1 yao4", "khiết dược", "uống thuốc", "Cụm động từ", "艹 (thảo)", "你要按时吃药，多喝热水。", "Nǐ yào ànshí chī yào, duō hē rè shuǐ.", "Bạn nhớ uống thuốc đúng giờ và uống nhiều nước ấm.", "Tiếng Trung nói 'ăn thuốc' (吃药) thay vì 'uống thuốc'."],
      ["hsk2-008", "休息", "xiūxi", "xiu1xi5", "hưu tức", "nghỉ ngơi", "Động từ", "亻 (nhân)", "累了就休息一会儿吧。", "Lèi le jiù xiūxi yíhuìr ba.", "Mệt rồi thì nghỉ ngơi một lát nhé.", "Chữ 休 vẽ người (亻) tựa lưng vào gốc cây (木) nghỉ mát."],
      ["hsk2-009", "准备", "zhǔnbèi", "zhun3bei4", "chuẩn bị", "chuẩn bị, dự định", "Động từ", "冫 (băng)", "我已经准备好明天的考试了。", "Wǒ yǐjīng zhǔnbèi hǎo míngtiān de kǎoshì le.", "Tôi đã chuẩn bị xong cho kỳ thi ngày mai rồi.", "Âm Hán Việt tương đồng hoàn toàn với nghĩa tiếng Việt."],
      ["hsk2-010", "机场", "jīchǎng", "ji1chang3", "cơ trường", "sân bay", "Danh từ", "木 (mộc)", "我们提前两个小时到机场。", "Wǒmen tíqián liǎng ge xiǎoshí dào jīchǎng.", "Chúng tôi đến sân bay sớm hai tiếng đồng hồ.", "飞机场 rút gọn thành 机场."],
      ["hsk2-011", "便宜", "piányi", "pian2yi5", "tiện nghi", "rẻ, giá mềm", "Tính từ", "亻 (nhân)", "这家超市的水果很便宜。", "Zhè jiā chāoshì de shuǐguǒ hěn piányi.", "Trái cây ở siêu thị này rất rẻ.", "Chú ý 便 ở đây đọc là pián (rẻ), khác với fāngbiàn (thuận tiện)."],
      ["hsk2-012", "觉得", "juéde", "jue2de5", "giác đắc", "cảm thấy, cho rằng", "Động từ", "见 (kiến)", "你觉得这件衬衫怎么样？", "Nǐ juéde zhè jiàn chènshān zěnmeyàng?", "Bạn thấy chiếc áo sơ mi này thế nào?", "Nêu cảm nhận cá nhân nhẹ nhàng lịch sự."],
    ]),
  },
  {
    id: "hsk2-l2",
    slug: "thoi-quen-cong-so-va-lien-tu",
    hskLevel: 2,
    order: 2,
    title: "Nhịp sống Công sở & Cấu trúc 因為…所以…",
    titleZh: "职场节奏与因果关联词",
    titlePinyin: "Zhíchǎng jiézòu yǔ yīnguǒ guānliáncí",
    summary:
      "Nối câu mạch lạc bằng cặp liên từ nhân quả 因为…所以… (bởi vì... cho nên...) và diễn đạt khoảng cách 离 (lí).",
    estimatedMinutes: 20,
    grammarPoints: [
      {
        title: "Cặp liên từ nhân quả 因为…，所以…",
        pattern: "因为 + Nguyên nhân，所以 + Kết quả",
        explanation:
          "Trong tiếng Trung được phép dùng đồng thời cả 因为 và 所以 trong cùng một câu ghép.",
        exampleZh: "因为外面下大雨，所以我们坐地铁去公司。",
        examplePinyin: "Yīnwèi wàimiàn xià dàyǔ, suǒyǐ wǒmen zuò dìtiě qù gōngsī.",
        exampleVi: "Vì bên ngoài mưa lớn nên chúng tôi đi tàu điện ngầm đến công ty.",
      },
    ],
    words: makeLevelWords(2, "thoi-quen-cong-so-va-lien-tu", [
      ["hsk2-013", "因为", "yīnwèi", "yin1wei4", "nhân vi", "bởi vì", "Liên từ", "囗 (vi)", "因为工作忙，他昨晚很晚才睡。", "Yīnwèi gōngzuò máng, tā zuówǎn hěn wǎn cái shuì.", "Vì công việc bận nên tối qua anh ấy ngủ rất muộn.", "Thường đi cặp với 所以 (suǒyǐ)."],
      ["hsk2-014", "所以", "suǒyǐ", "suo3yi3", "sở dĩ", "cho nên, vì vậy", "Liên từ", "户 (hộ)", "他每天练习，所以汉语说得很流利。", "Tā měitiān liànxí, suǒyǐ Hànyǔ shuō de hěn liúlì.", "Cậu ấy luyện mỗi ngày nên nói tiếng Trung rất lưu loát.", "Hai thanh 3 đi liền: suóyǐ."],
      ["hsk2-015", "但是", "dànshì", "dan4shi4", "đãn thị", "nhưng, tuy nhiên", "Liên từ", "亻 (nhân)", "这道题很难，但是很有意思。", "Zhè dào tí hěn nán, dànshì hěn yǒuyìsi.", "Câu hỏi này rất khó nhưng rất thú vị.", "Thường đi cặp với 虽然 (suīrán - mặc dù)."],
      ["hsk2-016", "公司", "gōngsī", "gong1si1", "công ty", "công ty", "Danh từ", "八 (bát)", "我家离公司不太远。", "Wǒ jiā lí gōngsī bú tài yuǎn.", "Nhà tôi cách công ty không xa lắm.", "Âm Hán Việt chính là 'công ty'."],
      ["hsk2-017", "时间", "shíjiān", "shi2jian1", "thời gian", "thời gian", "Danh từ", "日 (nhật)", "请问你现在有时间吗？", "Qǐngwèn nǐ xiànzài yǒu shíjiān ma?", "Xin hỏi bây giờ bạn có thời gian không?", "间 vẽ ánh mặt trời (日) chiếu lọt qua khe cửa (门)."],
      ["hsk2-018", "事情", "shìqing", "shi4qing5", "sự tình", "sự việc, công chuyện", "Danh từ", "忄 (tâm)", "我有一件重要的事情想告诉你。", "Wǒ yǒu yí jiàn zhòngyào de shìqing xiǎng gàosu nǐ.", "Tôi có một việc quan trọng muốn nói với bạn.", "Lượng từ thường dùng là 件 (jiàn)."],
      ["hsk2-019", "帮助", "bāngzhù", "bang1zhu4", "bang trợ", "giúp đỡ, hỗ trợ", "Động từ / Danh từ", "巾 (cân)", "非常感谢大家对我的帮助。", "Fēicháng gǎnxiè dàjiā duì wǒ de bāngzhù.", "Vô cùng cảm ơn sự giúp đỡ của mọi người dành cho tôi.", "帮 (giúp) + 助 (trợ lực)."],
      ["hsk2-020", "希望", "xīwàng", "xi1wang4", "hy vọng", "hy vọng, mong ước", "Động từ / Danh từ", "巾 (cân)", "希望我们以后还能再见面。", "Xīwàng wǒmen yǐhòu hái néng zài jiànmiàn.", "Hy vọng sau này chúng ta còn có thể gặp lại.", "Âm Hán Việt trùng khớp 'hy vọng'."],
      ["hsk2-021", "问题", "wèntí", "wen4ti2", "vấn đề", "câu hỏi, vấn đề", "Danh từ", "门 (môn)", "没问题，包在我身上！", "Méi wèntí, bāo zài wǒ shēn shàng!", "Không thành vấn đề, cứ để tôi lo!", "问 (miệng 口 hỏi ở cửa 门) + 题 (đề mục)."],
      ["hsk2-022", "考试", "kǎoshì", "kao3shi4", "khảo thí", "thi cử, bài kiểm tra", "Động từ / Danh từ", "讠 (ngôn)", "下周我们要参加HSK考试。", "Xià zhōu wǒmen yào cānjiā HSK kǎoshì.", "Tuần sau chúng tôi sẽ tham gia kỳ thi HSK.", "考 (khảo sát) + 试 (thử nghiệm)."],
    ]),
  },

  // ================= HSK 3 =================
  {
    id: "hsk3-l1",
    slug: "ke-hoach-giao-tiep-xa-hoi-va-cau-chu-ba",
    hskLevel: 3,
    order: 1,
    title: "Kế hoạch Cá nhân & Câu chữ 把 (bǎ)",
    titleZh: "个人计划与“把”字句",
    titlePinyin: "Gèrén jìhuà yǔ 'bǎ' zìjù",
    summary:
      "Bước sang trình độ trung cấp HSK 3: làm chủ cấu trúc xử lý tân ngữ 把 (bǎ), bổ ngữ xu hướng và từ vựng lên kế hoạch học tập - làm việc.",
    estimatedMinutes: 25,
    grammarPoints: [
      {
        title: "Câu chữ 把 (Đưa tân ngữ lên trước động từ để xử lý)",
        pattern: "Chủ ngữ + 把 + Tân ngữ xác định + Động từ + Thành phần khác (了/在/到/给...)",
        explanation:
          "Dùng khi hành động tác động làm thay đổi vị trí hoặc trạng thái của sự vật xác định. Động từ trong câu chữ 把 không bao giờ đứng trơ trọi một mình.",
        exampleZh: "请把今天的生词写在笔记本上。",
        examplePinyin: "Qǐng bǎ jīntiān de shēngcí xiě zài bǐjìběn shàng.",
        exampleVi: "Xin hãy chép từ mới hôm nay vào cuốn sổ tay.",
      },
    ],
    words: makeLevelWords(3, "ke-hoach-giao-tiep-xa-hoi-va-cau-chu-ba", [
      ["hsk3-001", "打算", "dǎsuàn", "da3suan4", "đả toán", "dự định; kế hoạch", "Động từ / Danh từ", "扌 (thủ)", "毕业以后你有什么打算？", "Bìyè yǐhòu nǐ yǒu shénme dǎsuàn?", "Sau khi tốt nghiệp bạn có dự định gì?", "Dùng linh hoạt cả làm động từ lẫn danh từ."],
      ["hsk3-002", "决定", "juédìng", "jue2ding4", "quyết định", "quyết định", "Động từ / Danh từ", "冫 (băng)", "我决定每天背二十个汉字。", "Wǒ juédìng měitiān bèi èrshí ge Hànzì.", "Tôi quyết định mỗi ngày học thuộc 20 chữ Hán.", "决 (dứt khoát) + 定 (ấn định)."],
      ["hsk3-003", "把", "bǎ", "ba3", "bả", "đem, lấy (giới từ câu chữ 把); chiếc", "Giới từ / Lượng từ", "扌 (thủ)", "别忘了把窗户关上。", "Bié wàng le bǎ chuānghu guānshàng.", "Đừng quên đóng cửa sổ lại nhé.", "Phủ định (不/没/别) phải đặt TRƯỚC chữ 把."],
      ["hsk3-004", "习惯", "xíguàn", "xi2guan4", "tập quán", "quen với; thói quen", "Động từ / Danh từ", "忄 (tâm)", "我已经习惯早起学习了。", "Wǒ yǐjīng xíguàn zǎoqǐ xuéxí le.", "Tôi đã quen với việc dậy sớm học bài rồi.", "养成好习惯 = rèn luyện thói quen tốt."],
      ["hsk3-005", "环境", "huánjìng", "huan2jing4", "hoàn cảnh", "môi trường, hoàn cảnh", "Danh từ", "土 (thổ)", "这里的学习环境非常安静。", "Zhèlǐ de xuéxí huánjìng fēicháng ānjìng.", "Môi trường học tập ở đây vô cùng yên tĩnh.", "保护环境 = bảo vệ môi trường."],
      ["hsk3-006", "参加", "cānjiā", "can1jia1", "tham gia", "tham gia, tham dự", "Động từ", "厶 (khư)", "欢迎大家参加中文角活动。", "Huānyíng dàjiā cānjiā Zhōngwénjiǎo huódòng.", "Chào mừng mọi người tham gia hoạt động Góc tiếng Trung.", "参加比赛 / 参加会议."],
      ["hsk3-007", "影响", "yǐngxiǎng", "ying3xiang3", "ảnh hưởng", "ảnh hưởng, tác động", "Động từ / Danh từ", "彡 (sam)", "睡眠不足会影响第二天的工作。", "Shuìmián bùzú huì yǐngxiǎng dì-èr tiān de gōngzuò.", "Thiếu ngủ sẽ ảnh hưởng đến công việc ngày hôm sau.", "影 (hình bóng) + 响 (tiếng vang)."],
      ["hsk3-008", "认真", "rènzhēn", "ren4zhen1", "nhận chân", "nghiêm túc, chăm chú", "Tính từ", "讠 (ngôn)", "她做事一直很认真。", "Tā zuòshì yìzhí hěn rènzhēn.", "Cô ấy làm việc luôn rất nghiêm túc.", "Khen thái độ học tập/làm việc cẩn thận."],
      ["hsk3-009", "努力", "nǔlì", "nu3li4", "nỗ lực", "cố gắng, nỗ lực", "Tính từ / Động từ", "力 (lực)", "只要努力，一定能通过HSK。", "Zhǐyào nǔlì, yídìng néng tōngguò HSK.", "Chỉ cần nỗ lực, nhất định sẽ thi đỗ HSK.", "Cả hai chữ đều chứa bộ Lực (力 - sức mạnh)."],
      ["hsk3-010", "终于", "zhōngyú", "zhong1yu2", "chung vu", "cuối cùng thì (đạt kết quả mong đợi)", "Phó từ", "纟 (mịch)", "经过半年学习，我终于听懂中文广播了。", "Jīngguò bàn nián xuéxí, wǒ zhōngyú tīngdǒng Zhōngwén guǎngbō le.", "Sau nửa năm học, cuối cùng tôi đã nghe hiểu đài tiếng Trung.", "Phân biệt với 最后 (thứ tự cuối cùng)."],
      ["hsk3-011", "其实", "qíshí", "qi2shi2", "kỳ thực", "thực ra, kỳ thực", "Phó từ", "八 (bát)", "汉字看起来难，其实很有规律。", "Hànzì kàn qǐlái nán, qíshí hěn yǒu guīlǜ.", "Chữ Hán nhìn có vẻ khó, thực ra rất có quy luật.", "Dùng để đính chính nhẹ nhàng hoặc bổ sung sự thật."],
      ["hsk3-012", "关心", "guānxīn", "guan1xin1", "quan tâm", "quan tâm, chăm sóc", "Động từ", "心 (tâm)", "谢谢你一直这么关心我。", "Xièxie nǐ yìzhí zhème guānxīn wǒ.", "Cảm ơn bạn đã luôn quan tâm tôi như vậy.", "Âm Hán Việt trùng hoàn toàn với tiếng Việt."],
    ]),
  },
  {
    id: "hsk3-l2",
    slug: "van-hoa-cong-nghe-va-giai-quyet-van-de",
    hskLevel: 3,
    order: 2,
    title: "Văn hóa, Đô thị & Giải quyết vấn đề",
    titleZh: "文化交流与解决问题",
    titlePinyin: "Wénhuà jiāoliú yǔ jiějué wèntí",
    summary:
      "Mở rộng vốn từ giao lưu văn hóa, tìm hiểu sự khác biệt và sử dụng cấu trúc điều kiện 只要…就… (chỉ cần... thì...).",
    estimatedMinutes: 22,
    grammarPoints: [
      {
        title: "Cấu trúc điều kiện đủ 只要…，就…",
        pattern: "只要 + Điều kiện，Chủ ngữ + 就 + Kết quả",
        explanation:
          "Nhấn mạnh chỉ cần đạt được điều kiện nêu ở vế đầu thì kết quả ở vế sau tất yếu xảy ra.",
        exampleZh: "只要每天坚持复习，就不会忘记生词。",
        examplePinyin: "Zhǐyào měitiān jiānchí fùxí, jiù bú huì wàngjì shēngcí.",
        exampleVi: "Chỉ cần kiên trì ôn tập mỗi ngày thì sẽ không quên từ mới.",
      },
    ],
    words: makeLevelWords(3, "van-hoa-cong-nghe-va-giai-quyet-van-de", [
      ["hsk3-013", "文化", "wénhuà", "wen2hua4", "văn hóa", "văn hóa", "Danh từ", "文 (văn)", "我对中国传统文化很感兴趣。", "Wǒ duì Zhōngguó chuántǒng wénhuà hěn gǎn xìngqù.", "Tôi rất có hứng thú với văn hóa truyền thống Trung Quốc.", "对...感兴趣 = có hứng thú với..."],
      ["hsk3-014", "历史", "lìshǐ", "li4shi3", "lịch sử", "lịch sử", "Danh từ", "厂 (hán)", "这座城市有一千多年的历史。", "Zhè zuò chéngshì yǒu yìqiān duō nián de lìshǐ.", "Thành phố này có lịch sử hơn một nghìn năm.", "Âm Hán Việt chuẩn 'lịch sử'."],
      ["hsk3-015", "解决", "jiějué", "jie3jue2", "giải quyết", "giải quyết", "Động từ", "角 (giác)", "我们一起商量怎么解决这个问题吧。", "Wǒmen yìqǐ shāngliang zěnme jiějué zhège wèntí ba.", "Chúng ta cùng bàn bạc cách giải quyết vấn đề này nhé.", "解决问题 = giải quyết vấn đề."],
      ["hsk3-016", "办法", "bànfǎ", "ban4fa3", "biện pháp", "cách làm, biện pháp", "Danh từ", "力 (lực)", "你想到什么好办法了吗？", "Nǐ xiǎngdào shénme hǎo bànfǎ le ma?", "Bạn đã nghĩ ra cách hay nào chưa?", "想办法 = tìm cách."],
      ["hsk3-017", "变化", "biànhuà", "bian4hua4", "biến hóa", "thay đổi, biến đổi", "Danh từ / Động từ", "又 (hựu)", "最近几年家乡的变化真大。", "Zuìjìn jǐ nián jiāxiāng de biànhuà zhēn dà.", "Mấy năm gần đây sự thay đổi của quê hương thật lớn.", "发生变化 = xảy ra thay đổi."],
      ["hsk3-018", "方便", "fāngbiàn", "fang1bian4", "phương tiện", "thuận tiện, tiện lợi", "Tính từ", "方 (phương)", "坐地铁上班既快又方便。", "Zuò dìtiě shàngbān jì kuài yòu fāngbiàn.", "Đi làm bằng tàu điện ngầm vừa nhanh vừa tiện.", "Chú ý 便 ở đây đọc là biàn (khác với piányi)."],
      ["hsk3-019", "复习", "fùxí", "fu4xi2", "phục tập", "ôn tập", "Động từ", "夂 (truy)", "睡前复习十分钟效果最好。", "Shuìqián fùxí shí fēnzhōng xiàoguǒ zuì hǎo.", "Ôn bài 10 phút trước khi ngủ mang lại hiệu quả tốt nhất.", "复 (lặp lại) + 习 (học tập)."],
      ["hsk3-020", "提高", "tígāo", "ti2gao1", "đề cao", "nâng cao, cải thiện", "Động từ", "扌 (thủ)", "多听多说能快速提高口语水平。", "Duō tīng duō shuō néng kuàisù tígāo kǒuyǔ shuǐpíng.", "Nghe nhiều nói nhiều giúp nâng cao trình độ khẩu ngữ nhanh chóng.", "提高水平 / 提高效率."],
    ]),
  },

  // ================= HSK 4 =================
  {
    id: "hsk4-l1",
    slug: "kinh-nghiem-nghe-nghiep-va-giao-tiep-chuyen-sau",
    hskLevel: 4,
    order: 1,
    title: "Phát triển Sự nghiệp & Giao tiếp Nơi làm việc",
    titleZh: "职业发展与职场沟通",
    titlePinyin: "Zhíyè fāzhǎn yǔ zhíchǎng gōutōng",
    summary:
      "Từ vựng HSK 4 trọng tâm cho phỏng vấn, tích lũy kinh nghiệm, quản lý áp lực và cấu trúc Không những... mà còn... 不仅…而且…",
    estimatedMinutes: 25,
    grammarPoints: [
      {
        title: "Cấu trúc tăng tiến 不仅…，而且… (Không những... mà còn...)",
        pattern: "Chủ ngữ + 不仅 + Vế 1，而且 + (还/也) + Vế 2",
        explanation:
          "Nếu cùng một chủ ngữ, đặt chủ ngữ đứng trước 不仅; nếu hai chủ ngữ khác nhau, đặt từng chủ ngữ sau 不仅 và 而且.",
        exampleZh: "他不仅会说流利的汉语，而且很了解中国文化。",
        examplePinyin: "Tā bùjǐn huì shuō liúlì de Hànyǔ, érqiě hěn liǎojiě Zhōngguó wénhuà.",
        exampleVi: "Anh ấy không những nói tiếng Trung lưu loát mà còn rất hiểu văn hóa Trung Quốc.",
      },
    ],
    words: makeLevelWords(4, "kinh-nghiem-nghe-nghiep-va-giao-tiep-chuyen-sau", [
      ["hsk4-001", "经验", "jīngyàn", "jing1yan4", "kinh nghiệm", "kinh nghiệm", "Danh từ", "纟 (mịch)", "他在软件开发方面有丰富的经验。", "Tā zài ruǎnjiàn kāifā fāngmiàn yǒu fēngfù de jīngyàn.", "Anh ấy có kinh nghiệm phong phú trong mảng phát triển phần mềm.", "Phân biệt với 经历 (jīnglì - từng trải/quá trình đã qua)."],
      ["hsk4-002", "交流", "jiāoliú", "jiao1liu2", "giao lưu", "giao tiếp, trao đổi", "Động từ", "氵 (thủy)", "用中文跟母语者交流很有收获。", "Yòng Zhōngwén gēn mǔyǔzhě jiāoliú hěn yǒu shōuhuò.", "Trò chuyện bằng tiếng Trung với người bản xứ thu hoạch được rất nhiều.", "交流经验 / 文化交流."],
      ["hsk4-003", "压力", "yālì", "ya1li4", "áp lực", "áp lực", "Danh từ", "厂 (hán)", "适当的压力可以变成动力。", "Shìdàng de yālì kěyǐ biànchéng dònglì.", "Áp lực vừa phải có thể biến thành động lực.", "减轻压力 = giảm bớt áp lực."],
      ["hsk4-004", "坚持", "jiānchí", "jian1chi2", "kiên trì", "kiên trì, bền bỉ", "Động từ", "土 (thổ)", "学习语言最重要的是每天坚持。", "Xuéxí yǔyán zuì zhòngyào de shì měitiān jiānchí.", "Học ngôn ngữ điều quan trọng nhất là kiên trì mỗi ngày.", "坚持到底 = kiên trì đến cùng."],
      ["hsk4-005", "负责", "fùzé", "fu4ze2", "phụ trách", "chịu trách nhiệm, phụ trách", "Động từ / Tính từ", "贝 (bối)", "李经理负责这个新项目。", "Lǐ jīnglǐ fùzé zhège xīn xiàngmù.", "Giám đốc Lý phụ trách dự án mới này.", "Vừa mang nghĩa đảm nhận việc, vừa khen có tinh thần trách nhiệm."],
      ["hsk4-006", "成功", "chénggōng", "cheng2gong1", "thành công", "thành công", "Động từ / Tính từ", "戈 (qua)", "失败是成功之母。", "Shībài shì chénggōng zhī mǔ.", "Thất bại là mẹ thành công.", "Ngạn ngữ kinh điển hay gặp trong bài đọc HSK 4."],
      ["hsk4-007", "机会", "jīhuì", "ji1hui4", "cơ hội", "cơ hội, dịp", "Danh từ", "木 (mộc)", "我们应该抓住每一次学习的机会。", "Wǒmen yīnggāi zhuāzhù měi yí cì xuéxí de jīhuì.", "Chúng ta nên nắm bắt mỗi một cơ hội học tập.", "抓住机会 = nắm bắt cơ hội."],
      ["hsk4-008", "积累", "jīlěi", "ji1lei3", "tích lũy", "tích lũy, gom góp", "Động từ", "禾 (hòa)", "词汇量需要一天一天地积累。", "Cíhuìliàng xūyào yì tiān yì tiān de jīlěi.", "Vốn từ vựng cần phải tích lũy từng ngày một.", "积累知识 / 积累经验."],
      ["hsk4-009", "适合", "shìhé", "shi4he2", "thích hợp", "phù hợp với (động từ)", "Động từ", "辶 (sước)", "找到适合自己的学习方法很关键。", "Zhǎodào shìhé zìjǐ de xuéxí fāngfǎ hěn guānjiàn.", "Tìm được phương pháp học phù hợp với bản thân rất then chốt.", "Mang tân ngữ trực tiếp, khác với tính từ 合适 (héshì)."],
      ["hsk4-010", "效果", "xiàoguǒ", "xiao4guo3", "hiệu quả", "hiệu quả, kết quả", "Danh từ", "攵 (phộc)", "用间隔重复法记单词效果非常好。", "Yòng jiàngé chóngfù fǎ jì dāncí xiàoguǒ fēicháng hǎo.", "Dùng phương pháp lặp lại ngắt quãng nhớ từ vựng hiệu quả rất cao.", "有效果 = có hiệu quả."],
    ]),
  },
  {
    id: "hsk4-l2",
    slug: "khoa-hoc-doi-song-va-lap-luan",
    hskLevel: 4,
    order: 2,
    title: "Khoa học Đời sống & Tư duy Lập luận",
    titleZh: "科技生活与逻辑表达",
    titlePinyin: "Kējì shēnghuó yǔ luójí biǎodá",
    summary:
      "Trình bày quan điểm mạch lạc bằng văn viết chuẩn HSK 4 với 无论…都… (bất luận... đều...) và nhóm từ phân tích nguyên nhân.",
    estimatedMinutes: 24,
    grammarPoints: [
      {
        title: "Cấu trúc vô điều kiện 无论…，都…",
        pattern: "无论 + Tình huống đa chiều / Nghi vấn từ，Chủ ngữ + 都 + Kết luận",
        explanation:
          "Biểu thị kết quả không thay đổi dù trong bất kỳ hoàn cảnh hay lựa chọn nào.",
        exampleZh: "无论遇到什么困难，我们都不要放弃。",
        examplePinyin: "Wúlùn yùdào shénme kùnnan, wǒmen dōu búyào fàngqì.",
        exampleVi: "Bất luận gặp khó khăn gì, chúng ta đều đừng từ bỏ.",
      },
    ],
    words: makeLevelWords(4, "khoa-hoc-doi-song-va-lap-luan", [
      ["hsk4-011", "发展", "fāzhǎn", "fa1zhan3", "phát triển", "phát triển", "Động từ / Danh từ", "又 (hựu)", "人工智能技术发展得越来越快。", "Réngōng zhìnéng jìshù fāzhǎn de yuèláiyuè kuài.", "Công nghệ trí tuệ nhân tạo phát triển ngày càng nhanh.", "发展经济 / 科技发展."],
      ["hsk4-012", "原因", "yuányīn", "yuan2yin1", "nguyên nhân", "nguyên nhân, lý do", "Danh từ", "囗 (vi)", "我们要找出错误的原因。", "Wǒmen yào zhǎochū cuòwù de yuányīn.", "Chúng ta cần tìm ra nguyên nhân của lỗi sai.", "分析原因 = phân tích nguyên nhân."],
      ["hsk4-013", "结果", "jiéguǒ", "jie2guo3", "kết quả", "kết quả; rốt cuộc", "Danh từ / Liên từ", "纟 (mịch)", "努力的过程比结果更值得珍惜。", "Nǔlì de guòchéng bǐ jiéguǒ gèng zhídé zhēnxī.", "Quá trình nỗ lực còn đáng trân trọng hơn cả kết quả.", "开花结果 = đơm hoa kết trái."],
      ["hsk4-014", "丰富", "fēngfù", "feng1fu4", "phong phú", "phong phú, làm giàu thêm", "Tính từ / Động từ", "宀 (miên)", "阅读能丰富我们的想象力。", "Yuèdú néng fēngfù wǒmen de xiǎngxiànglì.", "Đọc sách có thể làm phong phú trí tưởng tượng của chúng ta.", "经验丰富 / 内容丰富."],
      ["hsk4-015", "值得", "zhídé", "zhi2de2", "trị đắc", "đáng, xứng đáng", "Động từ", "亻 (nhân)", "这部纪录片很值得看第二遍。", "Zhè bù jìlùpiàn hěn zhídé kàn dì-èr biàn.", "Bộ phim tài liệu này rất đáng xem lại lần thứ hai.", "值得学习 / 值得纪念."],
      ["hsk4-016", "养成", "yǎngchéng", "yang3cheng2", "dưỡng thành", "hình thành, rèn thành (thói quen)", "Động từ", "羊 (dương)", "从小养成阅读的习惯受益终身。", "Cóngxiǎo yǎngchéng yuèdú de xíguàn shòuyì zhōngshēn.", "Hình thành thói quen đọc sách từ nhỏ mang lại lợi ích suốt đời.", "Cụm cố định 养成…的习惯."],
      ["hsk4-017", "放弃", "fàngqì", "fang4qi4", "phóng khí", "từ bỏ, bỏ cuộc", "Động từ", "攵 (phộc)", "离目标只差一步了，千万别放弃。", "Lí mùbiāo zhǐ chà yí bù le, qiānwàn bié fàngqì.", "Chỉ còn cách mục tiêu một bước nữa thôi, tuyệt đối đừng bỏ cuộc.", "轻言放弃 = dễ dàng bỏ cuộc."],
      ["hsk4-018", "准确", "zhǔnquè", "zhun3que4", "chuẩn xác", "chính xác, chuẩn xác", "Tính từ", "冫 (băng)", "跟读录音能让你的声调更准确。", "Gēndú lùyīn néng ràng nǐ de shēngdiào gèng zhǔnquè.", "Đọc nhại theo băng giúp thanh điệu của bạn chuẩn xác hơn.", "发音准确 = phát âm chuẩn xác."],
    ]),
  },

  // ================= HSK 5 =================
  {
    id: "hsk5-l1",
    slug: "kinh-te-xa-hoi-va-tu-duy-phan-bien",
    hskLevel: 5,
    order: 1,
    title: "Kinh tế Số, Xu hướng Xã hội & Tư duy Phản biện",
    titleZh: "数字经济与批判性思维",
    titlePinyin: "Shùzì jīngjì yǔ pīpànxìng sīwéi",
    summary:
      "Chinh phục cấp độ cao cấp HSK 5: đọc hiểu báo chí, phân tích đa chiều và phân biệt sắc thái từ đồng nghĩa học thuật.",
    estimatedMinutes: 28,
    grammarPoints: [
      {
        title: "Cấu trúc nhấn mạnh nhượng bộ 尽管…，还是 / 仍然…",
        pattern: "尽管 + Sự thật khách quan，Chủ ngữ + 仍然 / 还是 + Hành động",
        explanation:
          "Trang trọng hơn 虽然…但是…, dùng phổ biến trong bài đọc nghị luận và tin tức HSK 5.",
        exampleZh: "尽管市场竞争激烈，这家企业仍然保持了稳定增长。",
        examplePinyin: "Jǐnguǎn shìchǎng jìngzhēng jīliè, zhè jiā qǐyè réngrán bǎochí le wěndìng zēngzhǎng.",
        exampleVi: "Mặc dù cạnh tranh thị trường khốc liệt, doanh nghiệp này vẫn duy trì mức tăng trưởng ổn định.",
      },
    ],
    words: makeLevelWords(5, "kinh-te-xa-hoi-va-tu-duy-phan-bien", [
      ["hsk5-001", "趋势", "qūshì", "qu1shi4", "xu thế", "xu hướng, xu thế", "Danh từ", "走 (tẩu)", "数字化转型是未来的必然趋势。", "Shùzìhuà zhuǎnxíng shì wèilái de bìrán qūshì.", "Chuyển đổi số là xu thế tất yếu của tương lai.", "发展趋势 = xu thế phát triển."],
      ["hsk5-002", "效率", "xiàolǜ", "xiao4lv4", "hiệu suất", "hiệu suất, năng suất", "Danh từ", "攵 (phộc)", "合理利用工具能大幅提升工作效率。", "Hélǐ lìyòng gōngjù néng dàfú tíshēng gōngzuò xiàolǜ.", "Tận dụng công cụ hợp lý giúp nâng cao mạnh mẽ hiệu suất làm việc.", "提高效率 = nâng cao hiệu suất."],
      ["hsk5-003", "观念", "guānniàn", "guan1nian4", "quan niệm", "quan niệm, tư tưởng", "Danh từ", "见 (kiến)", "年轻一代的消费观念正在发生改变。", "Niánqīng yídài de xiāofèi guānniàn zhèngzài fāshēng gǎibiàn.", "Quan niệm tiêu dùng của thế hệ trẻ đang thay đổi.", "传统观念 / 转变观念."],
      ["hsk5-004", "面临", "miànlín", "mian4lin2", "diện lâm", "đối mặt, đứng trước (thách thức/cơ hội)", "Động từ", "面 (diện)", "现代城市正面临人口老龄化的挑战。", "Xiàndài chéngshì zhèng miànlín rénkǒu lǎolínghuà de tiǎozhàn.", "Đô thị hiện đại đang đối mặt với thách thức già hóa dân số.", "面临挑战 / 面临选择."],
      ["hsk5-005", "促进", "cùjìn", "cu4jin4", "xúc tiến", "thúc đẩy, xúc tiến", "Động từ", "亻 (nhân)", "贸易合作促进了两国经济的发展。", "Màoyì hézuò cùjìn le liǎng guó jīngjì de fāzhǎn.", "Hợp tác thương mại đã thúc đẩy kinh tế hai nước phát triển.", "Luôn mang sắc thái tích cực."],
      ["hsk5-006", "平衡", "pínghéng", "ping2heng2", "bình hành", "cân bằng", "Tính từ / Động từ", "干 (can)", "如何平衡工作与生活是现代人的课题。", "Rúhé pínghéng gōngzuò yǔ shēnghuó shì xiàndàirén de kètí.", "Làm sao cân bằng công việc và cuộc sống là bài toán của người hiện đại.", "保持平衡 = giữ cân bằng."],
      ["hsk5-007", "独立", "dúlì", "du2li4", "độc lập", "độc lập, tự lập", "Động từ / Tính từ", "犭 (khuyển)", "大学培养了我们独立思考的能力。", "Dàxué péiyǎng le wǒmen dúlì sīkǎo de nénglì.", "Đại học rèn luyện cho chúng ta năng lực tư duy độc lập.", "独立思考 = tư duy độc lập."],
      ["hsk5-008", "忽视", "hūshì", "hu1shi4", "hốt thị", "xem nhẹ, lơ là, bỏ qua", "Động từ", "心 (tâm)", "追求速度的同时绝不能忽视质量。", "Zhuīqiú sùdù de tóngshí jué bù néng hūshì zhìliàng.", "Khi theo đuổi tốc độ tuyệt đối không được xem nhẹ chất lượng.", "不可忽视 = không thể xem nhẹ."],
      ["hsk5-009", "启发", "qǐfā", "qi3fa1", "khải phát", "gợi mở, truyền cảm hứng", "Động từ / Danh từ", "口 (khẩu)", "这篇演讲给了我很大的启发。", "Zhè piān yǎnjiǎng gěi le wǒ hěn dà de qǐfā.", "Bài diễn thuyết này mang lại cho tôi sự gợi mở rất lớn.", "受到启发 = nhận được gợi mở."],
      ["hsk5-010", "持续", "chíxù", "chi2xu4", "trì tục", "liên tục, kéo dài, bền vững", "Động từ", "扌 (thủ)", "可持续发展已成为全球共识。", "Kě chíxù fāzhǎn yǐ chéngwéi quánqiú gòngshí.", "Phát triển bền vững đã trở thành đồng thuận toàn cầu.", "可持续发展 = phát triển bền vững."],
    ]),
  },
  {
    id: "hsk5-l2",
    slug: "tam-ly-hoc-nghe-thuat-va-dien-dat-tinh-te",
    hskLevel: 5,
    order: 2,
    title: "Tâm lý học, Nghệ thuật & Diễn đạt Tinh tế",
    titleZh: "心理洞察与精准表达",
    titlePinyin: "Xīnlǐ dòngchá yǔ jīngzhǔn biǎodá",
    summary:
      "Diễn tả chiều sâu tâm lý, cảm thụ thẩm mỹ và sử dụng cấu trúc văn viết 何况 (hékuàng - huống hồ là).",
    estimatedMinutes: 26,
    grammarPoints: [
      {
        title: "Liên từ tiến tầng 何况 (hékuàng - huống hồ)",
        pattern: "连 + A + 都…，何况 + B + 呢？",
        explanation:
          "Dùng phép so sánh mức độ để suy ra điều hiển nhiên hơn ở vế sau.",
        exampleZh: "连专家都觉得棘手，何况是我们这些初学者呢？",
        examplePinyin: "Lián zhuānjiā dōu juéde jíshǒu, hékuàng shì wǒmen zhèxiē chūxuézhě ne?",
        exampleVi: "Ngay cả chuyên gia còn thấy hóc búa, huống hồ là những người mới học như chúng ta?",
      },
    ],
    words: makeLevelWords(5, "tam-ly-hoc-nghe-thuat-va-dien-dat-tinh-te", [
      ["hsk5-011", "心态", "xīntài", "xin1tai4", "tâm thái", "tâm thế, trạng thái tâm lý", "Danh từ", "心 (tâm)", "保持乐观的心态有助于克服焦虑。", "Bǎochí lèguān de xīntài yǒuzhùyú kèfú jiāolǜ.", "Giữ tâm thế lạc quan giúp vượt qua sự lo âu.", "调整心态 = điều chỉnh tâm thái."],
      ["hsk5-012", "欣赏", "xīnshǎng", "xin1shang3", "hân thưởng", "thưởng thức, tán thưởng", "Động từ", "欠 (khiếm)", "我非常欣赏他谦虚务实的作风。", "Wǒ fēicháng xīnshǎng tā qiānxū wùshí de zuòfēng.", "Tôi rất tán thưởng tác phong khiêm tốn thực tế của anh ấy.", "欣赏音乐 / 欣赏才华."],
      ["hsk5-013", "体会", "tǐhuì", "ti3hui4", "thể hội", "thấm thía, trải nghiệm sâu sắc", "Động từ / Danh từ", "亻 (nhân)", "只有亲自尝试，才能体会其中的乐趣。", "Zhǐyǒu qīnzì chángshì, cái néng tǐhuì qízhōng de lèqù.", "Chỉ khi tự mình thử mới cảm nhận sâu sắc niềm vui bên trong.", "深有体会 = thấm thía sâu sắc."],
      ["hsk5-014", "细节", "xìjié", "xi4jie2", "tế tiết", "chi tiết, tiểu tiết", "Danh từ", "纟 (mịch)", "细节决定成败。", "Xìjié juédìng chéngbài.", "Chi tiết quyết định thành bại.", "注重细节 = chú trọng chi tiết."],
      ["hsk5-015", "沟通", "gōutōng", "gou1tong1", "câu thông", "kết nối, trao đổi thấu hiểu", "Động từ", "氵 (thủy)", "真诚是有效沟通的桥梁。", "Zhēnchéng shì yǒuxiào gōutōng de qiáoliáng.", "Sự chân thành là nhịp cầu của giao tiếp hiệu quả.", "沟通思想 / 加强沟通."],
      ["hsk5-016", "珍惜", "zhēnxī", "zhen1xi1", "trân tích", "trân trọng, quý trọng", "Động từ", "王 (ngọc)", "我们要珍惜眼前的每一天。", "Wǒmen yào zhēnxī yǎnqián de měi yì tiān.", "Chúng ta hãy trân trọng từng ngày trước mắt.", "珍惜时间 / 珍惜机会."],
      ["hsk5-017", "克服", "kèfú", "ke4fu2", "khắc phục", "khắc phục, vượt qua", "Động từ", "十 (thập)", "她努力克服了上台演讲的紧张感。", "Tā nǔlì kèfú le shàngtái yǎnjiǎng de jǐnzhānggǎn.", "Cô ấy đã nỗ lực vượt qua cảm giác hồi hộp khi lên sân khấu.", "克服困难 = khắc phục khó khăn."],
      ["hsk5-018", "完美", "wánměi", "wan2mei3", "hoàn mỹ", "hoàn hảo, hoàn mỹ", "Tính từ", "宀 (miên)", "不必追求完美，每天进步一点就够了。", "Búbì zhuīqiú wánměi, měitiān jìnbù yìdiǎn jiù gòu le.", "Không cần cầu toàn hoàn mỹ, mỗi ngày tiến bộ một chút là đủ.", "十全十美 / 追求完美."],
    ]),
  },

  // ================= HSK 6 =================
  {
    id: "hsk6-l1",
    slug: "thanh-ngu-hoc-thuat-va-dien-ngon-cao-cap",
    hskLevel: 6,
    order: 1,
    title: "Thành ngữ Tinh hoa (成语) & Ngôn ngữ Học thuật",
    titleZh: "中华成语与学术表达",
    titlePinyin: "Zhōnghuá chéngyǔ yǔ xuéshù biǎodá",
    summary:
      "Đỉnh cao HSK 6: vận dụng thành ngữ bốn chữ (成语 - Chéngyǔ), từ vựng nghị luận sắc bén và cấu trúc văn ngôn trang trọng.",
    estimatedMinutes: 30,
    grammarPoints: [
      {
        title: "Cấu trúc văn viết 之所以…，是因为… (Sở dĩ... là bởi vì...)",
        pattern: "Chủ ngữ + 之所以 + Kết quả，是因为 + Nguyên nhân cốt lõi",
        explanation:
          "Đưa kết quả/hiện tượng lên trước để tạo điểm nhấn rồi mới đi sâu giải thích căn nguyên ở vế sau.",
        exampleZh: "经典作品之所以流传千年，是因为它们触及了人类的共同情感。",
        examplePinyin: "Jīngdiǎn zuòpǐn zhī suǒyǐ liúchuán qiānnián, shì yīnwèi tāmen chùjí le rénlèi de gòngtóng qínggǎn.",
        exampleVi: "Sở dĩ các tác phẩm kinh điển lưu truyền ngàn năm là bởi chúng chạm tới cảm xúc chung của nhân loại.",
      },
    ],
    words: makeLevelWords(6, "thanh-ngu-hoc-thuat-va-dien-ngon-cao-cap", [
      ["hsk6-001", "潜移默化", "qiányí-mòhuà", "qian2yi2mo4hua4", "tiềm di mặc hóa", "mưa dầm thấm lâu, ảnh hưởng ngấm ngầm", "Thành ngữ", "氵 (thủy)", "家庭教育对孩子有着潜移默化的影响。", "Jiātíng jiàoyù duì háizi yǒuzhe qiányí-mòhuà de yǐngxiǎng.", "Giáo dục gia đình có sức ảnh hưởng mưa dầm thấm lâu đối với trẻ.", "Thành ngữ HSK 6 tần suất cực cao."],
      ["hsk6-002", "循序渐进", "xúnxù-jiànjìn", "xun2xu4jian4jin4", "tuần tự tiệm tiến", "tiến từng bước theo trình tự vững chắc", "Thành ngữ", "彳 (xích)", "学习外语应当循序渐进，不可急于求成。", "Xuéxí wàiyǔ yīngdāng xúnxù-jiànjìn, bùkě jíyú-qiúchéng.", "Học ngoại ngữ nên tiến từng bước vững chắc, chớ nóng vội cầu thành.", "Cặp thành ngữ đối lập kinh điển với 急于求成."],
      ["hsk6-003", "举一反三", "jǔyī-fǎnsān", "ju3yi1fan3san1", "cử nhất phản tam", "hiểu một suy ra ba, suy luận linh hoạt", "Thành ngữ", "丶 (chủ)", "掌握语法规律后，就能做到举一反三。", "Zhǎngwò yǔfǎ guīlǜ hòu, jiù néng zuòdào jǔyī-fǎnsān.", "Sau khi nắm vững quy luật ngữ pháp sẽ có thể học một hiểu mười.", "Xuất phát từ Luận Ngữ của Khổng Tử."],
      ["hsk6-004", "相辅相成", "xiāngfǔ-xiāngchéng", "xiang1fu3xiang1cheng2", "tương phụ tương thành", "bổ trợ lẫn nhau cùng hoàn thiện", "Thành ngữ", "木 (mộc)", "输入与输出在语言习得中相辅相成。", "Shūrù yǔ shūchū zài yǔyán xídé zhōng xiāngfǔ-xiāngchéng.", "Đầu vào (nghe/đọc) và đầu ra (nói/viết) bổ trợ chặt chẽ cho nhau khi thụ đắc ngôn ngữ.", "Dùng cho hai yếu tố gắn bó không thể tách rời."],
      ["hsk6-005", "洞察", "dòngchá", "dong4cha2", "động sát", "nhìn thấu, thấu thị sâu sắc", "Động từ", "氵 (thủy)", "优秀的作家善于洞察人性的微妙之处。", "Yōuxiù de zuòjiā shànyú dòngchá rénxìng de wēimiào zhī chù.", "Nhà văn xuất sắc giỏi nhìn thấu những nét tinh vi của nhân tính.", "洞察力 = năng lực thấu thị."],
      ["hsk6-006", "衡量", "héngliáng", "heng2liang2", "hành lượng", "đo lường, cân nhắc đánh giá", "Động từ", "彳 (xích)", "财富并不是衡量幸福的唯一标准。", "Cáifù bìng bú shì héngliáng xìngfú de wéiyī biāozhǔn.", "Tiền bạc hoàn toàn không phải thước đo duy nhất của hạnh phúc.", "衡量标准 = tiêu chuẩn đo lường."],
      ["hsk6-007", "赋予", "fùyǔ", "fu4yu3", "phú dữ", "trao cho, ban tặng (ý nghĩa/sứ mệnh)", "Động từ", "贝 (bối)", "时代赋予了青年人新的历史使命。", "Shídài fùyǔ le qīngniánrén xīn de lìshǐ shǐmìng.", "Thời đại đã trao cho thế hệ trẻ sứ mệnh lịch sử mới.", "Trang trọng, đi với đối tượng trừu tượng."],
      ["hsk6-008", "契机", "qìjī", "qi4ji1", "khế cơ", "bước ngoặt, cơ hội then chốt", "Danh từ", "大 (đại)", "这次国际会议为双方合作提供了重要契机。", "Zhè cì guójì huìyì wèi shuāngfāng hézuò tígōng le zhòngyào qìjī.", "Hội nghị quốc tế lần này mở ra cơ hội bước ngoặt cho hợp tác đôi bên.", "Nâng cấp học thuật của 机会."],
      ["hsk6-009", "严谨", "yánjǐn", "yan2jin3", "nghiêm cẩn", "chặt chẽ, nghiêm ngặt, cẩn trọng", "Tính từ", "讠 (ngôn)", "科学研究需要极其严谨的态度。", "Kēxué yánjiū xūyào jíqí yánjǐn de tàidù.", "Nghiên cứu khoa học đòi hỏi thái độ vô cùng chặt chẽ nghiêm cẩn.", "逻辑严谨 / 治学严谨."],
      ["hsk6-010", "持之以恒", "chízhī-yǐhéng", "chi2zhi1yi3heng2", "trì chi dĩ hằng", "bền bỉ kiên trì không ngừng nghỉ", "Thành ngữ", "扌 (thủ)", "唯有持之以恒，方能登峰造极。", "Wéiyǒu chízhī-yǐhéng, fāng néng dēngfēng-zàojí.", "Chỉ có bền bỉ tới cùng mới có thể chạm tới đỉnh cao.", "Chữ 恒 (hằng) nghĩa là lòng kiên định lâu dài."],
    ]),
  },
  {
    id: "hsk6-l2",
    slug: "triet-ly-nhan-sinh-va-binh-luan-xa-hoi",
    hskLevel: 6,
    order: 2,
    title: "Triết lý Nhân sinh & Bình luận Học thuật",
    titleZh: "人生哲理与深度评论",
    titlePinyin: "Rénshēng zhélǐ yǔ shēndù pínglùn",
    summary:
      "Làm chủ phong cách viết tóm tắt - nghị luận HSK 6 với các động từ khái quát cao và cấu trúc phủ định kép 非…不可.",
    estimatedMinutes: 28,
    grammarPoints: [
      {
        title: "Cấu trúc khẳng định tuyệt đối bằng phủ định kép 非…不可",
        pattern: "非 + Động từ / Cụm động từ + 不可",
        explanation:
          "Nhấn mạnh việc gì đó nhất thiết phải làm bằng được hoặc tất yếu sẽ xảy ra.",
        exampleZh: "要想精通一门语言，非下苦功夫不可。",
        examplePinyin: "Yào xiǎng jīngtōng yì mén yǔyán, fēi xià kǔ gōngfu bùkě.",
        exampleVi: "Muốn tinh thông một ngôn ngữ thì nhất định phải dày công khổ luyện.",
      },
    ],
    words: makeLevelWords(6, "triet-ly-nhan-sinh-va-binh-luan-xa-hoi", [
      ["hsk6-011", "归根到底", "guīgēn-dàodǐ", "gui1gen1dao4di3", "quy căn đáo để", "suy cho cùng, xét đến tận gốc rễ", "Thành ngữ", "彐 (kệ)", "归根到底，创新的核心依然是人才。", "Guīgēn-dàodǐ, chuàngxīn de héxīn yīrán shì réncái.", "Suy cho cùng, cốt lõi của đổi mới sáng tạo vẫn là nhân tài.", "Dùng mở đầu câu kết luận tổng quát."],
      ["hsk6-012", "兼顾", "jiāngù", "jian1gu4", "kiêm cố", "chiếu cố/đảm bảo đồng thời cả hai mặt", "Động từ", "八 (bát)", "城市规划应当兼顾经济发展与生态保护。", "Chéngshì guīhuà yīngdāng jiāngù jīngjì fāzhǎn yǔ shēngtài bǎohù.", "Quy hoạch đô thị cần đảm bảo đồng thời phát triển kinh tế và bảo vệ sinh thái.", "兼 (gộp đôi) + 顾 (chăm lo)."],
      ["hsk6-013", "渗透", "shèntòu", "shen4tou4", "thẩm thấu", "thấm sâu, lan tỏa vào từng ngóc ngách", "Động từ", "氵 (thủy)", "互联网已经渗透到日常生活的方方面面。", "Hùliánwǎng yǐjīng shèntòu dào rìcháng shēnghuó de fāngfāng-miànmiàn.", "Internet đã thẩm thấu vào mọi khía cạnh của đời sống thường nhật.", "Nghĩa bóng dùng rất rộng trong báo chí."],
      ["hsk6-014", "呼吁", "hūyù", "hu1yu4", "hô dụ", "kêu gọi (cộng đồng/xã hội)", "Động từ", "口 (khẩu)", "专家呼吁全社会共同保护非物质文化遗产。", "Zhuānjiā hūyù quán shèhuì gòngtóng bǎohù fēiwùzhì wénhuà yíchǎn.", "Các chuyên gia kêu gọi toàn xã hội chung tay bảo vệ di sản văn hóa phi vật thể.", "Chú ý 吁 đọc thanh 4 (hūyù)."],
      ["hsk6-015", "精益求精", "jīngyì-qiújīng", "jing1yi4qiu2jing1", "tinh ích cầu tinh", "đã tốt lại càng vươn tới sự hoàn thiện hơn", "Thành ngữ", "米 (mễ)", "工匠精神的本质就是精益求精。", "Gōngjiàng jīngshén de běnzhì jiùshì jīngyì-qiújīng.", "Bản chất của tinh thần nghệ nhân chính là không ngừng trau chuốt hoàn thiện.", "Thành ngữ tôn vinh sự tỉ mỉ xuất sắc."],
      ["hsk6-016", "底蕴", "dǐyùn", "di3yun4", "để uẩn", "bề dày nội hàm, chiều sâu văn hóa", "Danh từ", "艹 (thảo)", "顺化古都拥有深厚的历史文化底蕴。", "Shùnhuà gǔdū yōngyǒu shēnhòu de lìshǐ wénhuà dǐyùn.", "Cố đô Huế sở hữu bề dày văn hóa lịch sử sâu sắc.", "文化底蕴 = chiều sâu văn hóa."],
      ["hsk6-017", "不可或缺", "bùkě-huòquē", "bu4ke3huo4que1", "bất khả hoặc khuyết", "không thể thiếu được", "Thành ngữ", "一 (nhất)", "阅读是我生活中不可或缺的一部分。", "Yuèdú shì wǒ shēnghuó zhōng bùkě-huòquē de yí bùfen.", "Đọc sách là một phần không thể thiếu trong cuộc sống của tôi.", "Làm định ngữ trang trọng thay cho 不能少."],
      ["hsk6-018", "融会贯通", "rónghuì-guàntōng", "rong2hui4guan4tong1", "dung hội quán thông", "kết hợp nhuần nhuyễn và thấu suốt toàn diện", "Thành ngữ", "虫 (trùng)", "只有多练习造句，才能把词汇融会贯通。", "Zhǐyǒu duō liànxí zàojù, cái néng bǎ cíhuì rónghuì-guàntōng.", "Chỉ khi luyện đặt câu thật nhiều mới có thể vận dụng từ vựng nhuần nhuyễn thấu suốt.", "Mục tiêu cao nhất của người học Hán ngữ."],
    ]),
  },
];
