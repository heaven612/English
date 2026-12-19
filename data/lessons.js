/* =====================================================================
   NỘI DUNG BÀI HỌC – chỉ cần sửa file này để thêm bài mới.
   Mỗi bài (lesson) ≈ 15–20 phút gồm 4 chặng:
     1) vocab  : Thẻ từ vựng (nghe + xem hình)
     2) listen : Nghe & chọn đáp án (tự tạo từ vocab + câu nghe riêng)
     3) speak  : Nói theo (trình duyệt chấm điểm phát âm)
     4) quiz   : Ngữ pháp / đọc hiểu
   Hình ảnh dùng emoji (có thể thay bằng đường dẫn ảnh: "img/cat.png").
   ===================================================================== */
window.LESSONS = [
{
  id: "animals", title: "Animals", vi: "Động vật", emoji: "🦁", color: "#ff9f1c",
  vocab: [
    {w:"cat",   e:"🐱", vi:"con mèo",     ex:"The cat is sleeping."},
    {w:"dog",   e:"🐶", vi:"con chó",     ex:"My dog likes to run."},
    {w:"rabbit",e:"🐰", vi:"con thỏ",     ex:"The rabbit eats a carrot."},
    {w:"elephant",e:"🐘", vi:"con voi",   ex:"The elephant is very big."},
    {w:"monkey",e:"🐵", vi:"con khỉ",     ex:"The monkey can climb trees."},
    {w:"fish",  e:"🐟", vi:"con cá",      ex:"Fish swim in the water."},
    {w:"bird",  e:"🐦", vi:"con chim",    ex:"The bird can fly."},
    {w:"tiger", e:"🐯", vi:"con hổ",      ex:"The tiger is strong."}
  ],
  listenSentences: [
    {say:"The monkey can climb trees.", opts:[{e:"🐵",l:"monkey"},{e:"🐘",l:"elephant"},{e:"🐟",l:"fish"}], ans:0},
    {say:"I see a big grey animal with a long nose.", opts:[{e:"🐰",l:"rabbit"},{e:"🐘",l:"elephant"},{e:"🐦",l:"bird"}], ans:1}
  ],
  speak: [
    {t:"I have a cat.", vi:"Tôi có một con mèo."},
    {t:"The dog is under the table.", vi:"Con chó ở dưới bàn."},
    {t:"Elephants are very big.", vi:"Voi rất to."},
    {t:"Can birds fly?", vi:"Chim có biết bay không?"}
  ],
  quiz: [
    {q:"Choose the correct word: The ___ can fly.", o:["fish","bird","elephant"], a:1, tip:"Chim (bird) biết bay."},
    {q:"Fill in the blank: I ___ a dog.", o:["has","have","am"], a:1, tip:"Với 'I' ta dùng 'have'."},
    {q:"Fill in the blank: She ___ a cat.", o:["has","have","haves"], a:0, tip:"Với She/He/It ta dùng 'has'."},
    {q:"Which animal lives in water?", o:["tiger","rabbit","fish"], a:2, tip:"Fish = cá."},
    {q:"“The rabbit eats a carrot.” What does the rabbit eat?", o:["a carrot","a fish","a banana"], a:0, tip:"Đọc kỹ câu: rabbit eats a carrot."}
  ]
},
{
  id: "food", title: "Food & Drink", vi: "Đồ ăn thức uống", emoji: "🍎", color: "#ef5350",
  vocab: [
    {w:"apple", e:"🍎", vi:"quả táo",       ex:"I eat an apple every day."},
    {w:"banana",e:"🍌", vi:"quả chuối",     ex:"Monkeys love bananas."},
    {w:"bread", e:"🍞", vi:"bánh mì",       ex:"I have bread for breakfast."},
    {w:"milk",  e:"🥛", vi:"sữa",           ex:"I drink milk in the morning."},
    {w:"rice",  e:"🍚", vi:"cơm",           ex:"We eat rice for lunch."},
    {w:"egg",   e:"🥚", vi:"quả trứng",     ex:"She cooks an egg."},
    {w:"pizza", e:"🍕", vi:"bánh pizza",    ex:"Pizza is my favourite food."},
    {w:"ice cream",e:"🍦", vi:"kem",        ex:"I like ice cream."}
  ],
  listenSentences: [
    {say:"I drink milk every morning.", opts:[{e:"🥛",l:"milk"},{e:"🍞",l:"bread"},{e:"🍕",l:"pizza"}], ans:0},
    {say:"For lunch, I want rice and an egg.", opts:[{e:"🍌",l:"banana + milk"},{e:"🍚",l:"rice + egg"},{e:"🍦",l:"ice cream"}], ans:1}
  ],
  speak: [
    {t:"I like apples.", vi:"Tôi thích táo."},
    {t:"What do you want to eat?", vi:"Bạn muốn ăn gì?"},
    {t:"I would like some milk, please.", vi:"Cho tôi xin ít sữa."},
    {t:"Pizza is my favourite food.", vi:"Pizza là món ăn yêu thích của tôi."}
  ],
  quiz: [
    {q:"Choose: I ___ rice for lunch.", o:["eat","drink","play"], a:0, tip:"Ăn cơm = eat rice."},
    {q:"Choose: I ___ milk every day.", o:["eat","drink","read"], a:1, tip:"Uống sữa = drink milk."},
    {q:"Which is a fruit?", o:["bread","banana","rice"], a:1, tip:"Banana là trái cây."},
    {q:"Fill in the blank: Do you ___ pizza?", o:["likes","like","liking"], a:1, tip:"Sau 'Do you' dùng động từ nguyên mẫu."},
    {q:"Polite way to ask: “___ I have some water, please?”", o:["Can","Is","Are"], a:0, tip:"Can I have ...? = Cho tôi ... được không?"}
  ]
},
{
  id: "family", title: "My Family", vi: "Gia đình tôi", emoji: "👨‍👩‍👧", color: "#2fc27a",
  vocab: [
    {w:"mother",e:"👩", vi:"mẹ",           ex:"My mother is kind."},
    {w:"father",e:"👨", vi:"bố",           ex:"My father works in an office."},
    {w:"sister",e:"👧", vi:"chị / em gái", ex:"I have one sister."},
    {w:"brother",e:"👦", vi:"anh / em trai",ex:"My brother plays football."},
    {w:"grandmother",e:"👵", vi:"bà",      ex:"My grandmother tells stories."},
    {w:"grandfather",e:"👴", vi:"ông",     ex:"My grandfather is funny."},
    {w:"baby",  e:"👶", vi:"em bé",        ex:"The baby is smiling."},
    {w:"family",e:"👨‍👩‍👧‍👦", vi:"gia đình", ex:"I love my family."}
  ],
  listenSentences: [
    {say:"My grandmother tells me stories.", opts:[{e:"👵",l:"grandmother"},{e:"👨",l:"father"},{e:"👶",l:"baby"}], ans:0},
    {say:"I have a little brother. He plays football.", opts:[{e:"👧",l:"sister"},{e:"👦",l:"brother"},{e:"👩",l:"mother"}], ans:1}
  ],
  speak: [
    {t:"This is my family.", vi:"Đây là gia đình tôi."},
    {t:"I have one brother and one sister.", vi:"Tôi có một anh trai và một chị gái."},
    {t:"My mother cooks dinner.", vi:"Mẹ tôi nấu bữa tối."},
    {t:"How many people are in your family?", vi:"Gia đình bạn có mấy người?"}
  ],
  quiz: [
    {q:"My mother's mother is my ___.", o:["sister","grandmother","baby"], a:1, tip:"Mẹ của mẹ = bà ngoại = grandmother."},
    {q:"Fill in the blank: This ___ my father.", o:["is","are","am"], a:0, tip:"This is ..."},
    {q:"Fill in the blank: They ___ my parents.", o:["is","am","are"], a:2, tip:"They are ..."},
    {q:"Choose the correct word: ___ name is Lan. (cô ấy)", o:["His","Her","My"], a:1, tip:"Her = của cô ấy."},
    {q:"How many people? “I, my mum, my dad and my sister.”", o:["three","four","five"], a:1, tip:"Đếm: I + mum + dad + sister = 4."}
  ]
},
{
  id: "daily", title: "My Day", vi: "Một ngày của em", emoji: "⏰", color: "#4c8dff",
  vocab: [
    {w:"wake up",e:"⏰", vi:"thức dậy",     ex:"I wake up at six o'clock."},
    {w:"brush my teeth",e:"🪥", vi:"đánh răng", ex:"I brush my teeth twice a day."},
    {w:"go to school",e:"🎒", vi:"đi học",  ex:"I go to school by bike."},
    {w:"read a book",e:"📖", vi:"đọc sách",ex:"I read a book before bed."},
    {w:"play football",e:"⚽", vi:"chơi bóng đá", ex:"We play football after school."},
    {w:"have dinner",e:"🍽️", vi:"ăn tối",   ex:"We have dinner at seven."},
    {w:"watch TV",e:"📺", vi:"xem ti vi",   ex:"I watch TV for thirty minutes."},
    {w:"go to bed",e:"🛏️", vi:"đi ngủ",     ex:"I go to bed at nine."}
  ],
  listenSentences: [
    {say:"I get up at six and brush my teeth.", opts:[{e:"🪥",l:"brush my teeth"},{e:"📺",l:"watch TV"},{e:"⚽",l:"play football"}], ans:0},
    {say:"After school, I play football with my friends.", opts:[{e:"📖",l:"read a book"},{e:"⚽",l:"play football"},{e:"🛏️",l:"go to bed"}], ans:1}
  ],
  speak: [
    {t:"I wake up at six o'clock.", vi:"Tôi thức dậy lúc 6 giờ."},
    {t:"What time do you go to school?", vi:"Bạn đi học lúc mấy giờ?"},
    {t:"I read a book before bed.", vi:"Tôi đọc sách trước khi ngủ."},
    {t:"I go to bed at nine.", vi:"Tôi đi ngủ lúc 9 giờ."}
  ],
  quiz: [
    {q:"Fill in the blank: I ___ up at six.", o:["wake","wakes","waking"], a:0, tip:"I + động từ nguyên mẫu."},
    {q:"Fill in the blank: He ___ to school by bike.", o:["go","goes","going"], a:1, tip:"He/She/It + động từ thêm -s/-es."},
    {q:"Which one comes first in the morning?", o:["go to bed","wake up","have dinner"], a:1, tip:"Buổi sáng: thức dậy trước."},
    {q:"“What time ___ you go to bed?”", o:["do","does","is"], a:0, tip:"What time do you ...?"},
    {q:"Choose the correct time: “I go to bed ___ nine.”", o:["in","at","on"], a:1, tip:"at + giờ: at nine."}
  ]
}
];
