import type { Category } from './kit'
import type { stageHints } from './stageHints'

export type Lang = 'en' | 'tr'

export type Filter = 'All games' | Category

type GameTranslation = {
  title: string
  hint: string
}

export const trGames: Record<string, GameTranslation> = {
  // Acorn
  'fox-puzzle': { title: 'Tilki Yapbozu', hint: 'Parlayan parçanın yerine dokun!' },
  'peekaboo-pals': { title: 'Cee Dostlar', hint: 'Birbirine benzeyen iki arkadaş bul!' },
  'train-tracks': { title: 'Tren Rayları', hint: 'Boşluğa uyan rayı seç!' },
  'butterfly-paint': { title: 'Kelebek Boyama', hint: 'Bir kanadı boya, diğerini izle!' },
  'sundae-shop': { title: 'Dondurma Dükkanı', hint: 'Dondurma toplarını diz ve süsünü seç!' },
  'monster-maker': { title: 'Canavar Atölyesi', hint: 'Parçalara dokunup komik bir arkadaş yap!' },
  'bunny-picnic': { title: 'Tavşan Pikniği', hint: 'Her tavşana bir havuç ver!' },
  'firefly-count': { title: 'Ateş Böcekleri', hint: 'Kavanozu doldurmak için yapraklara dokun!' },
  'dino-dig': { title: 'Dinozor Kazısı', hint: 'Yumurtayı bulmak için kumları fırçala!' },
  'cloud-garden': { title: 'Bulut Bahçesi', hint: 'Yağmuru ya da güneşi seç, sonra bir bitkiye dokun!' },

  // Bloom
  'penguin-parade': { title: 'Penguen Geçidi', hint: 'Hangi penguen farklı görünüyor?' },
  'cozy-camp': { title: 'Sıcacık Kamp', hint: 'Resimdeki çadırı bul!' },
  'space-builder': { title: 'Uzay Aracı', hint: 'Parçalarını seç ve uzaya fırlat!' },
  'panda-party': { title: 'Panda Partisi', hint: 'Pandayı giydir, sonra bir poz seç!' },
  'puppy-bus': { title: 'Köpekçik Otobüsü', hint: 'Sıradaki bileti olan yavru köpeği bul!' },
  'whale-wishes': { title: 'Balina Dilekleri', hint: 'Aynı sayıda yıldızlı baloncuğu patlat!' },
  'tall-tails': { title: 'Uzun Kuleler', hint: 'En uzun kulede kim var?' },
  'bee-hop': { title: 'Arı Zıplaması', hint: 'Çiçekten çiçeğe zıplayıp kovana ulaş!' },
  'magic-mix': { title: 'Sihirli Karışım', hint: 'İki meyveyi karıştırıp bir arkadaş bul!' },
  'ocean-glow': { title: 'Işıltılı Okyanus', hint: 'Üç deniz arkadaşını ışıl ışıl yak!' },

  // Cedar
  'ribbon-rescue': { title: 'Kurdele Kurtarma', hint: 'Arkadaşını kurtarmak için en üstteki kurdeleyi çek!' },
  'lock-lagoon': { title: 'Fener Lagünü', hint: 'Deniz fenerini yakmak için halkaları çevir!' },
  'story-eggs': { title: 'Masal Yumurtaları', hint: 'Masalı anlatmak için resimlere dokun!' },
  'puppet-show': { title: 'Kukla Gösterisi', hint: 'Bir kukla seç ve harika bir gösteri yap!' },
  'clay-cafe': { title: 'Çömlek Kafe', hint: 'Çömleğine şekil ver ve minik resimler bas!' },
  'sparkle-sky': { title: 'Işıltılı Gökyüzü', hint: 'Bir ışıltı seç ve gökyüzüne dokun!' },
  'twin-treats': { title: 'İkiz İkramları', hint: 'İkizlerin ikisine de aynı sayıda ikram ver!' },
  'star-bowling': { title: 'Yıldız Bovling', hint: 'Labutları devirmek için topu yuvarla!' },
  'paws-clinic': { title: 'Pati Kliniği', hint: 'Sevimli dostuna yardım etmek için bir alet seç!' },
  'wind-riders': { title: 'Rüzgar Gezginleri', hint: 'Oyuncakları uçurmak için pervanelere dokun!' },

  // Dune
  'ferry-jam': { title: 'Vapur Trafiği', hint: 'Vapura yol açmak için tekneleri kenara kaydır!' },
  'marble-falls': { title: 'Misket Şelalesi', hint: 'Okları çevir, sonra bir misket bırak!' },
  'fish-trails': { title: 'Balık İzleri', hint: 'Balıkların yüzmesi için yollar çiz!' },
  'snow-lace': { title: 'Kar Tanesi', hint: 'Kâğıdı kes, sonra kar taneni aç!' },
  'frog-bounce': { title: 'Kurbağa Zıplayışı', hint: 'Sineği yakalamak için zıplayışları say!' },
  'dragon-dance': { title: 'Ejderha Dansı', hint: 'Ejderhanın sırasını devam ettir!' },
  'bridge-crew': { title: 'Köprü Ekibi', hint: 'Karşıya ulaşan bir tahta seç!' },
  'splash-lab': { title: 'Sıçrama Atölyesi', hint: 'Yüzer mi, batar mı? Haydi deneyelim!' },
  'moon-wheels': { title: 'Ay Tekerleri', hint: 'Ay taşlarını toplamak için aracını sür!' },
  'safari-snap': { title: 'Safari Çekimi', hint: 'Yakınlaştır ve hayvanların fotoğrafını çek!' },

  // Ember
  'shell-chain': { title: 'Kabuk Zinciri', hint: 'Kabukları birleştirmek için resimleri eşleştir!' },
  'pillow-pairs': { title: 'Yastık Aileleri', hint: 'Yavruların yerini değiştirip ailelerini bul!' },
  'picnic-pack': { title: 'Piknik Sepeti', hint: 'Atıştırmalıkları piknik sepetine yerleştir!' },
  'kite-club': { title: 'Uçurtma Kulübü', hint: 'Bir kuyruk çiz, sonra uçurtmanı uçur!' },
  'sand-palace': { title: 'Kum Sarayı', hint: 'Kovalarını doldur ve kumdan kale yap!' },
  'stitch-pals': { title: 'Dikiş Dostları', hint: 'Oyuncağını dikmek için noktaları birleştir!' },
  'chomp-pond': { title: 'Kıtır Gölet', hint: 'Acıkan timsaha daha çok meyve ver!' },
  'happy-lift': { title: 'Neşeli Asansör', hint: 'Her arkadaşı kendi katına çıkar!' },
  'magnet-bay': { title: 'Mıknatıs Koyu', hint: 'Mıknatısını dene, bakalım neler yapışacak!' },
  'season-spin': { title: 'Mevsim Çarkı', hint: 'Mevsimleri değiştirmek için çarkı çevir!' },

  // Fjord
  'shadow-zoo': { title: 'Gölge Parkı', hint: 'Bir arkadaş seçmek için kulakları çevir!' },
  'walnut-wiggle': { title: 'Ceviz Saklambacı', hint: 'Kabukları izle ve sincabı bul!' },
  'spin-paint': { title: 'Dönen Boya', hint: 'Çarkı döndür ve boya sıçrat!' },
  'glass-glow': { title: 'Cam Işıltısı', hint: 'Camı renklendir ve ışık tut!' },
  'honey-hive': { title: 'Bal Kovanı', hint: 'Her kavanozu bal damlalarıyla doldur!' },
  'star-seats': { title: 'Yıldız Koltukları', hint: 'Dönme dolapta kendi koltuğunu bul!' },
  'pizza-party': { title: 'Pizza Partisi', hint: 'Pizzayı kes ve dilimleri paylaş!' },
  'bubble-cave': { title: 'Baloncuk Mağarası', hint: 'Saklanan deniz dostlarını bulmak için baloncuk gönder!' },
  'worm-world': { title: 'Solucan Dünyası', hint: 'Köklerin büyümesi için tüneller kaz!' },
  'skate-lab': { title: 'Kaykay Parkı', hint: 'Rampayı değiştir ve kaykaycını kaydır!' },

  // Grove
  'owl-inn': { title: 'Baykuş Evi', hint: 'Baykuşları uyutmak için ışıkları kapat!' },
  'snack-stack': { title: 'Sandviç Kulesi', hint: 'Sandviçi tıpkı resimdeki gibi hazırla!' },
  'snail-mail': { title: 'Salyangoz Postası', hint: 'Posta kutularını açmak için anahtarları bul!' },
  'yak-salon': { title: 'Tüylü Kuaför', hint: 'Tüyleri kes ve sevimli dostuna yeni bir saç yap!' },
  'magic-loom': { title: 'Sihirli Halı', hint: 'Bir halı doku ve uçup git!' },
  'pop-up-park': { title: 'Kâğıt Park', hint: 'Kâğıttan bir oyun parkı katla!' },
  'seal-scales': { title: 'Fok Terazisi', hint: 'Foklar için tahterevalliyi dengele!' },
  'popcorn-pals': { title: 'Patlamış Mısır', hint: 'Kovaları doldurmak için mısırları patlat!' },
  'prism-party': { title: 'Renk Partisi', hint: 'Güveleri uyandırmak için ışıkları karıştır!' },
  'beak-buffet': { title: 'Gaga Büfesi', hint: 'Lezzetli bir ödül bulmak için her gagayı dene!' },

  // Harbor
  'cog-circus': { title: 'Dişli Sirki', hint: 'Sirki uyandırmak için dönen dişlileri birleştir!' },
  'bag-detective': { title: 'Çanta Dedektifi', hint: 'Kayıp oyuncakları bulmak için çantaların içine bak!' },
  'stamp-post': { title: 'Damga Postası', hint: 'Resimlerini damgala ve bir kartpostal gönder!' },
  'bunny-buns': { title: 'Tavşan Çöreği', hint: 'Hamura şekil ver ve komik bir çörek pişir!' },
  'duck-drain': { title: 'Ördek Kaydırağı', hint: 'Ördekleri su kaydırağından aşağı kaydır!' },
  'cuckoo-cottage': { title: 'Guguklu Kulübe', hint: 'Kuşları çıkarmak için saati çevir!' },
  'comet-cars': { title: 'Kuyruklu Yarış', hint: 'Sayı yolu yap ve arabalarını yarıştır!' },
  'fountain-fox': { title: 'Fıskiye Tilkisi', hint: 'Suyu pompala ve fıskiyeyle oyna!' },
  'cuttle-club': { title: 'Mürekkep Kulübü', hint: 'Beneklerini değiştir ve denizde saklan!' },
  'crystal-forge': { title: 'Kristal Ocağı', hint: 'Lavı soğut ve hazineyi kırıp aç!' },
}

export const trStageHints: Record<keyof typeof stageHints, string> = {
  'choose-bow': 'Arkadaşın için bir fiyonk seç!',
  'visit-friend': 'Ziyaret etmek için bir arkadaş seç!',
  'match-light': 'Işıkla eşleşen bayrağa dokun!',
  'standing-pins': 'Kaç labut hâlâ ayakta? Saymak için her birine dokun!',
  'share-fruit': 'Fazla meyveyi paylaşmak için oka dokun!',
  'choose-ending': 'Yavru için bir sürpriz seç!',
  'kite-invite': 'Uçurtmana binmeleri için iki arkadaş çağır!',
  'sand-decorate': 'Bir süs seç ve bir kulenin üstüne koy!',
  'pillow-lights': 'Tatlı rüyalar için bir ışık seç!',
  'stitch-hug': 'Biraz pamuk ekle ve oyuncağına sarıl!',
  'chomp-ready': 'Kıtırdatması için timsaha dokun!',
  'owl-dreams': 'Rüyasını görmek için uykulu bir baykuşa dokun!',
  'snack-bite': 'Bir ısırık al ve aşçıyı izle!',
  'mail-read': 'Bir hediye bulmak için mektup aç!',
  'yak-wind': 'Tüyleri üfle, sonra fotoğraf çek!',
  'loom-flight': 'İki farklı buluta uç!',
  'park-visitors': 'Bir arkadaş seç ve bir oyuncağa dokun!',
  'seal-toss': 'Topu bir foka at!',
  'popcorn-movie': 'Filmini oynatmak için bir kovaya dokun!',
  'prism-dance': 'Yeni ışıklar karıştır ve bir dansçıya dokun!',
  'beak-hatch': 'Civciv çıkması için her yumurtaya dokun!',
  'cog-swap': 'Bir oyuncak seç ya da dişlileri değiştir!',
  'bag-train': 'Oyuncaklarını görmek için bir arkadaşa dokun!',
  'stamp-send': 'Bir arkadaş seç ve kartı çevir!',
  'bunny-fill': 'Bir ikram seç ve içine sakla!',
  'bunny-oven': 'Çöreğini pişirmek için düğmeyi çevir!',
  'duck-lead': 'Geçide öncülük etmesi için bir ördek seç!',
  'clock-doors': 'Zili çalmak için iki kapı aç!',
  'comet-team': 'Her boşluğu bir arabayla doldur!',
  'fox-jets': 'Su sıçratmak için yıldızlara dokun!',
  'cuttle-lead': 'Yüzmeye öncülük etmesi için bir arkadaş seç!',
  'forge-crown': 'Bir mücevher seç ve ışığı değiştir!',
  'fox-visitors': 'Resme bir arkadaş koy!',
  'share-basket': 'Arkadaşlarını doyurmak için bir sepete dokun!',
  'train-passenger': 'Eve dönüş yolculuğu için bir yolcu seç!',
  'picnic-done': 'Başka bir arkadaşı doyur ya da onay işaretine dokun!',
  'sundae-drizzle': 'Sos ekle ya da onay işaretine dokun!',
  'bunny-leader': 'Dansa öncülük etmesi için bir tavşan seç!',
  'firefly-flight': 'Ateş böcekleri için bir desen seç!',
  'hatch-egg': 'Çıkmasına yardım etmek için yumurtaya dokun!',
  'give-treasure': 'Yavru için bir hediye seç!',
  'visit-flowers': 'Kelebekle iki çiçeği ziyaret et!',
  'parade-leader': 'Geçide öncülük etmesi için bir penguen seç!',
  'camp-bedtime': 'Kampçıları uyutmak için her çadıra dokun!',
  'planet-trip': 'Uçmak için iki yer seç!',
  'party-photo': 'Değiştirmek için misafire dokun ya da fotoğraf çek!',
  'spray-stars': 'Yıldız yağmuru için bir baloncuk seç!',
  'taller-towers': 'Kısa kuleleri çizgiye kadar yükselt!',
  'choose-brew': 'Hangi arkadaş geri gelsin?',
  'reef-leader': 'Bir lider seç, sonra su sıçramasına dokun!',
  'invent-pattern': 'Kendi ejderha dansın için şekiller seç!',
  'drive-across': 'Köprüden geçmek için küçük arabaya dokun!',
  'rover-home': 'Rokete geri sür!',
  'place-prop': 'Bir aksesuar seç ve taşımak için resme dokun!',
  'beak-share': 'İkram paylaşmak için bir civcive tekrar dokun!',
  'comet-replay': 'Tekrar yarışmak için bir yol seç!',
  'count-bug': 'Böceği yakalamak için zıplayışları say!',
  'lead-parade': 'Geçidi başlatmak için bayrağa dokun!',
  'reef-swim': 'Yüzüp gitmek için su sıçramasına dokun!',
  'beak-finish': 'Pikniği bitirmek için onay işaretine dokun!',
  'honey-share': 'Arılar için iki kavanoz seç!',
}

export const trBookPages: Record<string, string> = {
  'Treetop town': 'Ağaç Tepesi',
  'Market day': 'Pazar Günü',
  'Showtime': 'Gösteri Zamanı',
  'Off we go': 'Yola Çıkalım',
  'Up in the sky': 'Gökyüzünde',
  'Under the sea': 'Deniz Altında',
  'Little chefs': 'Küçük Aşçılar',
  'Forest friends': 'Orman Dostları',
  'Make it shine': 'Parıl Parıl',
  'Play day': 'Oyun Günü',
  'Sleepy village': 'Uykulu Köy',
  'Busy builders': 'Çalışkan Ustalar',
  'By the river': 'Nehir Kenarında',
  'Wild wonders': 'Vahşi Harikalar',
}

export const trCostumes: Record<string, string> = {
  'pip-post': 'Postacı Pip',
  'pip-chef': 'Aşçı Pip',
  'pip-show': 'Sihirbaz Pip',
  'pip-pilot': 'Pilot Pip',
}

export const enCostumes: Record<string, string> = {
  'pip-post': 'Postie Pip',
  'pip-chef': 'Chef Pip',
  'pip-show': 'Magic Pip',
  'pip-pilot': 'Pilot Pip',
}

export const uiText = {
  en: {
    invitation: 'Pick a game!',
    categoriesLabel: 'Game categories',
    filters: {
      'All games': { short: 'All', rest: ' games', label: 'All games' },
      Puzzles: { short: 'Puzzles', rest: '', label: 'Puzzles' },
      Create: { short: 'Create', rest: '', label: 'Create' },
      Numbers: { short: 'Numbers', rest: '', label: 'Numbers' },
      Explore: { short: 'Explore', rest: '', label: 'Explore' },
    } as Record<Filter, { short: string; rest: string; label: string }>,
    surprise: 'Surprise me!',
    surpriseLabel: 'Surprise me',
    surpriseShort: 'Random',
    starBookAria: (earned: number, total: number) => `My sticker book, ${earned} of ${total} stars earned`,
    starEarnedTitle: 'Star earned',
    backToTop: 'Back to top',
    home: 'Home',
    restart: 'Restart',
    playAgain: 'Play again',
    greatJob: 'Great job!',
    praise: ['Great job!', 'Hooray!', 'You did it!', 'Wonderful!', 'So fun!'] as readonly string[],
    nextRound: 'Next round',
    grownUps: 'For grown-ups',
    grownUpsClose: 'Close',
    grownUpsLead: (count: number) =>
      `Pip & Pals has ${count} gentle games for ages four and up. No reading is needed, nobody can lose, and there are no ads, accounts or timers.`,
    grownUpsTip:
      'Tap a speaker or lightbulb to hear or see a hint again. Earned stars unlock stickers in the 14-page sticker book and stay only on this device.',
    grownUpsReset: 'Take off all stars',
    grownUpsResetSure: 'Really take them all off? Tap again',
    pipWave: 'Say hello to Pip',
    hearHint: (hint: string) => 'Hear hint. ' + hint,
    showMe: (hint: string) => 'Show me. ' + hint,
    showWords: ' Show words.',
    showPictures: ' Show pictures.',
    turnSoundOn: 'Turn sound on',
    turnSoundOff: 'Turn sound off',
    switchLang: 'Switch language to Turkish',
    done: 'Done',
    stickerBook: 'My sticker book',
    decoratePage: 'Decorate this page',
    closeStickerBook: 'Close sticker book',
    makeStickerPicture: 'Make a sticker picture',
    decorateButton: 'Decorate!',
    playSticker: (title: string, earned: boolean) => `Play ${title}${earned ? ', sticker earned' : ''}`,
    stickerPages: 'Sticker pages',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    decorateWithStickers: 'Decorate with stickers',
    undoSticker: 'Undo sticker',
    smallerStickers: 'Smaller stickers',
    biggerStickers: 'Bigger stickers',
    turnSticker: 'Turn sticker',
    dance: 'Dance',
    backToStickers: 'Back to stickers',
    placeSticker: 'Place sticker',
    stickerChoices: 'Sticker choices',
    stampSticker: (name: string) => 'Stamp ' + name,
  },
  tr: {
    invitation: 'Bir oyun seç!',
    categoriesLabel: 'Oyun kategorileri',
    filters: {
      'All games': { short: 'Tümü', rest: '', label: 'Tüm oyunlar' },
      Puzzles: { short: 'Bulmaca', rest: '', label: 'Bulmaca' },
      Create: { short: 'Tasarla', rest: '', label: 'Tasarla' },
      Numbers: { short: 'Sayılar', rest: '', label: 'Sayılar' },
      Explore: { short: 'Keşfet', rest: '', label: 'Keşfet' },
    } as Record<Filter, { short: string; rest: string; label: string }>,
    surprise: 'Bana sürpriz yap!',
    surpriseLabel: 'Bana sürpriz yap',
    surpriseShort: 'Rastgele',
    starBookAria: (earned: number, total: number) => `Çıkartma defterim, ${total} yıldızdan ${earned} tanesi kazanıldı`,
    starEarnedTitle: 'Yıldız kazanıldı',
    backToTop: 'Yukarı çık',
    home: 'Ana sayfa',
    restart: 'Yeniden başla',
    playAgain: 'Tekrar oyna',
    greatJob: 'Harikasın!',
    praise: ['Harikasın!', 'Yaşasın!', 'Başardın!', 'Süpersin!', 'Çok eğlenceli!'] as readonly string[],
    nextRound: 'Sonraki tur',
    grownUps: 'Ebeveynler için',
    grownUpsClose: 'Kapat',
    grownUpsLead: (count: number) =>
      `Pip & Pals, dört yaş ve üzeri çocuklar için ${count} oyun içerir. Okuma gerekmez, kaybetme yoktur; reklam, hesap veya zamanlayıcı bulunmaz.`,
    grownUpsTip:
      'İpucunu tekrar duymak veya görmek için hoparlöre ya da ampule dokunun. Kazanılan yıldızlar 14 sayfalık çıkartma defterini açar ve yalnızca bu cihazda saklanır.',
    grownUpsReset: 'Tüm yıldızları kaldır',
    grownUpsResetSure: 'Hepsi kaldırılsın mı? Tekrar dokunun',
    pipWave: 'Pip’e merhaba de',
    hearHint: (hint: string) => 'İpucunu dinle. ' + hint,
    showMe: (hint: string) => 'Göster. ' + hint,
    showWords: ' Kelimeleri göster.',
    showPictures: ' Resimleri göster.',
    turnSoundOn: 'Sesi aç',
    turnSoundOff: 'Sesi kapat',
    switchLang: 'İngilizceye geç',
    done: 'Bitti',
    stickerBook: 'Çıkartma defterim',
    decoratePage: 'Bu sayfayı süsle',
    closeStickerBook: 'Çıkartma defterini kapat',
    makeStickerPicture: 'Çıkartma resmi yap',
    decorateButton: 'Süsle!',
    playSticker: (title: string, earned: boolean) => `${title} oyna${earned ? ', çıkartma kazanıldı' : ''}`,
    stickerPages: 'Çıkartma sayfaları',
    previousPage: 'Önceki sayfa',
    nextPage: 'Sonraki sayfa',
    decorateWithStickers: 'Çıkartmalarla süsle',
    undoSticker: 'Çıkartmayı geri al',
    smallerStickers: 'Daha küçük çıkartmalar',
    biggerStickers: 'Daha büyük çıkartmalar',
    turnSticker: 'Çıkartmayı çevir',
    dance: 'Dans et',
    backToStickers: 'Çıkartmalara dön',
    placeSticker: 'Çıkartma yerleştir',
    stickerChoices: 'Çıkartma seçenekleri',
    stampSticker: (name: string) => name + ' damgala',
  },
}

export function getGameTitle(id: string, fallback: string, lang: Lang): string {
  return lang === 'tr' ? (trGames[id]?.title ?? fallback) : fallback
}

export function getGameHint(id: string, fallback: string, lang: Lang): string {
  return lang === 'tr' ? (trGames[id]?.hint ?? fallback) : fallback
}

export function getStageHint(id: keyof typeof stageHints, fallback: string, lang: Lang): string {
  return lang === 'tr' ? (trStageHints[id] ?? fallback) : fallback
}

export function getBookPageTitle(title: string, lang: Lang): string {
  return lang === 'tr' ? (trBookPages[title] ?? title) : title
}

export function getCostumeName(id: string, lang: Lang): string {
  return (lang === 'tr' ? trCostumes[id] : enCostumes[id]) ?? id
}
