/**
 * Demo content used by the seed script and by the first-run auto-seed.
 * All copy is in Uzbek (Latin script) and can be edited later from the admin panel.
 */

const img = (id, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;

const settings = {
  cafe_name: 'Oltin Don',
  logo_text: 'OD',
  tagline: 'Mahalla qahvasi, samimiy muomala',
  hero_headline: 'Yaxshi qahva. Iliq muloqot. Har kuni.',
  hero_subheadline:
    'Kichik partiyalarda qovurilgan donalar, har kuni yangi pishirilgan taomlar va o‘zingizni uydagidek his qiladigan qulay burchak. Xush kelibsiz!',
  hero_image: img('photo-1445116572660-236099ec97a0', 1800),
  about_teaser:
    'Donlarni haftada bir marta qovuramiz, nonushtani tong yorishidan oldin tayyorlaymiz va har bir mehmonning qanday qahva ichishini eslaymiz. Keling, sizga ham joy bor.',
  about_title: 'Mahallamizning kichik, iliq burchagi',
  about_story_1:
    '«Oltin Don» 2016-yilda bitta eski espresso apparati va to‘rt stol bilan ochilgan. Maqsadimiz oddiy edi: kundalik qahva murakkab bo‘lmasdan, ajoyib bo‘lishi kerak.',
  about_story_2:
    'Bugun ham donalarni kichik fermer xo‘jaliklaridan olib, shaharning narigi tomonidagi qovurxonada haftalik qovuramiz, qandolat mahsulotlarini tongda pishiramiz.',
  about_story_3:
    'O‘zgarmagan narsa — odamlar bilan muomala. Tez espresso uchunmi yoki yakshanba kuni uzoq suhbat uchunmi, siz mahallamizning bir qismisiz.',
  phone: '+998 71 205 18 82',
  email: 'salom@oltindon.uz',
  address: 'Amir Temur ko‘chasi, 128',
  address_line2: 'Toshkent, O‘zbekiston',
  map_query: 'Amir Temur kochasi 128, Tashkent, Uzbekistan',
  footer_blurb:
    '2016-yildan beri ehtiyotkorlik bilan tanlangan qahva va sodda, samimiy taomlar bilan xizmat qiladigan mahalla qahvaxonasi.',
  hours: JSON.stringify([
    { day: 'Dushanba', open: '07:00', close: '18:00', closed: false },
    { day: 'Seshanba', open: '07:00', close: '18:00', closed: false },
    { day: 'Chorshanba', open: '07:00', close: '18:00', closed: false },
    { day: 'Payshanba', open: '07:00', close: '19:00', closed: false },
    { day: 'Juma', open: '07:00', close: '19:00', closed: false },
    { day: 'Shanba', open: '08:00', close: '19:00', closed: false },
    { day: 'Yakshanba', open: '08:00', close: '17:00', closed: false },
  ]),
  socials: JSON.stringify({
    instagram: 'https://instagram.com/oltindon.coffee',
    facebook: 'https://facebook.com/oltindon.coffee',
    telegram: 'https://t.me/oltindon_coffee',
  }),
};

const categories = [
  { name: 'Issiq qahva', slug: 'issiq-qahva', description: 'Klassikalar, ehtiyotkorlik bilan tayyorlangan.', sort_order: 1 },
  { name: 'Sovuq qahva', slug: 'sovuq-qahva', description: 'Salqin, silliq va tetiklantiruvchi.', sort_order: 2 },
  { name: 'Choy', slug: 'choy', description: 'Yaproqli sevimlilar.', sort_order: 3 },
  { name: 'Shirinliklar', slug: 'shirinliklar', description: 'Har kuni yangi pishiriladi.', sort_order: 4 },
  { name: 'Nonushta', slug: 'nonushta', description: 'Kuningizni to‘g‘ri boshlang.', sort_order: 5 },
  { name: 'Gazaklar', slug: 'gazaklar', description: 'Kichik luqma, katta ta’m.', sort_order: 6 },
];

const menuItems = [
  { category: 'issiq-qahva', name: 'Uy espressosi', description: 'Kakao va qovurgan bodom notalari bilan boy, qalin ta’m.', price: 25000, image: img('photo-1514432324607-a09d9b4aefdd'), tags: ['popular'], popular: 1 },
  { category: 'issiq-qahva', name: 'Flat white', description: 'Ikki barobar ristretto va ipakdek sut ko‘pigi. Eng ko‘p buyurtma qilingan qahva.', price: 35000, image: img('photo-1461023058943-07fcbe16d735'), tags: ['popular'], popular: 1 },
  { category: 'issiq-qahva', name: 'Kapuchino', description: 'Espresso, bug‘da pishirilgan sut va havo ko‘pigi teng ulushda.', price: 33000, image: img('photo-1495474472287-4d71bcdd2085'), tags: [], popular: 0 },
  { category: 'issiq-qahva', name: 'Mocha', description: 'Espresso, qora shokolad va sut, ustiga qaymoq.', price: 38000, image: img('photo-1541167760496-1628856ab772'), tags: [], popular: 0 },
  { category: 'issiq-qahva', name: 'Filtr qahva', description: 'Yagona manbadan olingan donalar, qo‘lda tayyorlanadi.', price: 37000, image: img('photo-1498804103079-a6351b050096'), tags: ['new'], popular: 0 },
  { category: 'issiq-qahva', name: 'Kofeinsiz latte', description: 'Qovurgan arpa, asal va jo‘xori suti bilan tayyorlangan iliq ichimlik.', price: 36000, image: img('photo-1515823064-d6e0c04616a7'), tags: ['vegan'], popular: 0 },
  { category: 'sovuq-qahva', name: 'Muzli latte', description: 'Muz ustiga quyilgan ikki barobar espresso va sut.', price: 36000, image: img('photo-1517701604599-bb29b565090c'), tags: ['popular'], popular: 1 },
  { category: 'sovuq-qahva', name: 'Sekin sovuq qahva', description: '18 soat damlangan, tabiiy shirin va silliq ta’m.', price: 35000, image: img('photo-1461023058943-07fcbe16d735'), tags: ['popular'], popular: 1 },
  { category: 'sovuq-qahva', name: 'Nitro cold brew', description: 'Azot bilan aralashtirilgan, baxmalsimon sovuq qahva.', price: 42000, image: img('photo-1534778101976-62847782c213'), tags: ['new'], popular: 0 },
  { category: 'sovuq-qahva', name: 'Muzli mocha', description: 'Shokolad, espresso va muz, ustiga qaymoq.', price: 40000, image: img('photo-1578314675249-a6910f80cc4e'), tags: [], popular: 0 },
  { category: 'sovuq-qahva', name: 'Espresso tonik', description: 'Espresso, tonik, apelsin po‘sti va mo‘l muz.', price: 43000, image: img('photo-1513558161293-cdaf765ed2fd'), tags: ['new'], popular: 0 },
  { category: 'choy', name: 'Earl Grey', description: 'Bergamot hidi bilan yaproqli qora choy, issiq holda.', price: 28000, image: img('photo-1544787219-7f47ccb76574'), tags: [], popular: 0 },
  { category: 'choy', name: 'Yalpiz choyi', description: 'Salqinlantiruvchi, kofeinsiz o‘simlik choyi.', price: 28000, image: img('photo-1597318181409-cf64d0b5d8a2'), tags: ['vegan'], popular: 0 },
  { category: 'choy', name: 'Matcha latte', description: 'Marosim matchasi sut bilan yaxshilab aralashtiriladi.', price: 38000, image: img('photo-1544787219-7f47ccb76574'), tags: ['popular'], popular: 1 },
  { category: 'choy', name: 'Chai latte', description: 'Ziravorli qora choy, sut va ozgina asal.', price: 36000, image: img('photo-1571934811356-5cc061b6821f'), tags: [], popular: 0 },
  { category: 'shirinliklar', name: 'Sariyog‘li kruvasan', description: 'Qatlamli, oltinrang va har kuni yangi pishiriladi.', price: 30000, image: img('photo-1509440159596-0249088772ff'), tags: ['popular'], popular: 1 },
  { category: 'shirinliklar', name: 'Dolchinli rulon', description: 'Yumshoq xamir, jigarrang shakar va yengil qaymoqli glazur.', price: 35000, image: img('photo-1509365465985-25d11c17e812'), tags: [], popular: 0 },
  { category: 'shirinliklar', name: 'Ko‘k mevali mafin', description: 'Ko‘p miqdorda rezavorlar va qirrali shakar bilan.', price: 28000, image: img('photo-1607937474929-5e19f5ec1c92'), tags: [], popular: 0 },
  { category: 'shirinliklar', name: 'Vegan brownie', description: 'Sut va tuxumsiz tayyorlangan boy shokoladli brownie.', price: 34000, image: img('photo-1606313564200-e75d5e30476c'), tags: ['vegan', 'new'], popular: 0 },
  { category: 'nonushta', name: 'Avokado tost', description: 'Ezilgan avokado, qizil qalampir va limonli non.', price: 75000, image: img('photo-1541519227354-08fa5d50c44d'), tags: ['popular', 'vegan'], popular: 1 },
  { category: 'nonushta', name: 'Yumshoq omlet', description: 'Sekin pishirilgan tuxum, yashil piyoz va sariyog‘li tost.', price: 78000, image: img('photo-1525351484163-7529414344d8'), tags: [], popular: 0 },
  { category: 'nonushta', name: 'Granola kosa', description: 'Uy granolasi, qatiq, mavsumiy mevalar va asal.', price: 62000, image: img('photo-1517673400267-0251440c45dc'), tags: [], popular: 0 },
  { category: 'gazaklar', name: 'Pishloqli sendvich', description: 'Sariyog‘li non orasida pishirilgan pishloq.', price: 68000, image: img('photo-1528735602780-2552fd46c7af'), tags: ['popular'], popular: 1 },
  { category: 'gazaklar', name: 'Hummus va sabzavotlar', description: 'Qaymoqli hummus, mavsumiy sabzavotlar va issiq pita.', price: 60000, image: img('photo-1547592180-85f173990554'), tags: ['vegan'], popular: 0 },
  { category: 'gazaklar', name: 'Tuzli shokoladli kukie', description: 'Yumshoq o‘rtasi, qarsillab turgan qirralari va dengiz tuzi.', price: 25000, image: img('photo-1499636136210-6f4ee915583e'), tags: [], popular: 0 },
];

const reviews = [
  { name: 'Maya R.', role: '2018-yildan beri doimiy mehmon', rating: 5, text: 'Flat white bu shahardagi eng yaxshi qahva. Jamoa har doim buyurtmamni eslaydi va yomg‘irli tongni shu yerda o‘tkazishdan ko‘ra yaxshiroq joy yo‘q.', avatar: img('photo-1494790108377-be9c29b29330', 200), hidden: 0 },
  { name: 'Daniyel K.', role: 'Mahalla aholisi', rating: 5, text: 'Qulay, tinch va quyosh nuri bilan to‘la. Wi-Fi tez, qandolat mahsulotlari ajoyib, xodimlar esa darhol o‘zingiznikidek his qilishga yordam beradi.', avatar: img('photo-1500648767791-00dcc994a43e', 200), hidden: 0 },
  { name: 'Sofiya L.', role: 'Dam olish kunlari mehmoni', rating: 5, text: 'Shanba kuni tasodifan kirib qoldik va uch soat o‘tirib qoldik. Avokado tost bilan sovuq qahvaning o‘ziyo safar qilishga arziydi.', avatar: img('photo-1534528741775-53994a69daeb', 200), hidden: 0 },
  { name: 'Ben T.', role: 'Mustaqil dizayner', rating: 5, text: 'Mening norasmiy ofisim. Ishonchli Wi-Fi, kuchli qahva va kerakli darajadagi fon shovqini. Dolchinli rulon — katta vasvasa.', avatar: img('photo-1506794778202-cad84cf45f1d', 200), hidden: 0 },
  { name: 'Amara J.', role: 'Qahva ixlosmandi', rating: 5, text: 'Har bir qahvada g‘amxo‘rlik seziladi. Filtr qahva haqida so‘rang — jamoa donalarning kelib chiqishi haqida xursandchilik bilan gapiradi.', avatar: img('photo-1531123897727-8f129e1688ce', 200), hidden: 0 },
  { name: 'Kris P.', role: 'Birinchi marta kelgan mehmon', rating: 4, text: 'Yoqimli kichik qahvaxona, do‘stona xizmat va juda tinch muhit. Nitro qahva silliq edi, o‘tirishga ham qulay.', avatar: img('photo-1507003211169-0a1dd7228f2d', 200), hidden: 0 },
];

const gallery = [
  { title: 'Tong nuri qahvaxonada', image: img('photo-1501339847302-ac426a4a7cbb', 1200) },
  { title: 'Yangi pishirilgan taomlar', image: img('photo-1509440159596-0249088772ff', 1200) },
  { title: 'Mukammal flat white', image: img('photo-1461023058943-07fcbe16d735', 1200) },
  { title: 'Qovurxonadan keltirilgan donalar', image: img('photo-1447933601403-0c6688de566e', 1200) },
  { title: 'Samimiy baristalarimiz', image: img('photo-1442512595331-e89e73853f31', 1200) },
  { title: 'Sekin sovuq qahva', image: img('photo-1517701604599-bb29b565090c', 1200) },
  { title: 'Tinch burchak', image: img('photo-1554118811-1e0d58224f24', 1200) },
  { title: 'Dam olish kuni nonushtasi', image: img('photo-1533089860892-a7c6f0a88666', 1200) },
  { title: 'Uy espressosi', image: img('photo-1514432324607-a09d9b4aefdd', 1200) },
  { title: 'Umumiy stol', image: img('photo-1521017432531-fbd92d768814', 1200) },
  { title: 'Latte san’ati', image: img('photo-1570968915860-54d5c301fa9f', 1200) },
  { title: 'Tushdan keyingi shirinliklar', image: img('photo-1551024506-0bccd828d307', 1200) },
];

module.exports = { settings, categories, menuItems, reviews, gallery };
