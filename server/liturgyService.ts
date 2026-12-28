import { getPassageTextByReference } from './bibleService.ts';

export type LiturgicalColor = 'green' | 'white' | 'purple' | 'red' | 'rose';

export interface DailyLiturgyPackage {
  dateKey: string;
  season: string;
  weekLabel: string;
  sundayCycle: 'A' | 'B' | 'C';
  weekdayCycle: 'I' | 'II';
  celebrationTitle: string;
  liturgicalRank: 'Solemnity' | 'Feast' | 'Memorial' | 'Sunday' | 'Feria';
  liturgicalColor: LiturgicalColor;
  isSunday: boolean;
  isHolyDay: boolean;
  saintName: string;
  saintBio: string;
  firstReadingRef: string;
  firstReadingText: string;
  psalmRef: string;
  psalmResponse: string;
  psalmText: string;
  secondReadingRef: string;
  secondReadingText: string;
  gospelRef: string;
  gospelText: string;
  reflectionTitle: string;
  reflectionBody: string;
  practicalLesson: string;
  shortPrayer: string;
  closingMessage: string;
}

export interface MonthCalendarDay {
  dateKey: string;
  day: number;
  weekday: number; // 0 = Sun ... 6 = Sat
  celebrationTitle: string;
  liturgicalRank: 'Solemnity' | 'Feast' | 'Memorial' | 'Sunday' | 'Feria';
  liturgicalColor: LiturgicalColor;
  isSunday: boolean;
  isHolyDay: boolean;
  saintName: string;
}

function parseDateUTC(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatDateKeyUTC(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysUTC(date: Date, days: number): Date {
  const copy = new Date(date.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

function diffDaysUTC(a: Date, b: Date): number {
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}

// Meeus/Jones/Butcher Gregorian Easter algorithm
export function getEasterSundayUTC(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

function getFirstSundayOfAdventUTC(year: number): Date {
  // Sunday closest to Nov 30 (4 Sundays before Dec 25)
  const christmas = new Date(Date.UTC(year, 11, 25));
  const dow = christmas.getUTCDay(); // 0=Sun
  const daysBackToFourthSunday = dow === 0 ? 28 : dow + 21;
  return addDaysUTC(christmas, -daysBackToFourthSunday);
}

function getBaptismOfLordUTC(year: number): Date {
  // Sunday after Epiphany (Jan 6)
  const epiphany = new Date(Date.UTC(year, 0, 6));
  const dow = epiphany.getUTCDay();
  const offset = dow === 0 ? 7 : 7 - dow;
  return addDaysUTC(epiphany, offset);
}

interface SanctoralEntry {
  title: string;
  rank: 'Solemnity' | 'Feast' | 'Memorial';
  color: LiturgicalColor;
  saintName: string;
  saintBio: string;
  isHolyDay?: boolean;
  readings?: {
    first: string;
    psalm: string;
    psalmResp: string;
    second?: string;
    gospel: string;
  };
}

const FIXED_SANCTORAL: Record<string, SanctoralEntry> = {
  '01-01': {
    title: 'Solemnity of Mary, the Holy Mother of God',
    rank: 'Solemnity',
    color: 'white',
    isHolyDay: true,
    saintName: 'Mary, Mother of God',
    saintBio: 'The Church venerates the Blessed Virgin Mary on the Octave Day of Christmas as Theotokos, Mother of God and Mother of Charity.',
    readings: {
      first: 'Numbers 6:22-27',
      psalm: 'Psalms 66:2-3, 5, 6, 8',
      psalmResp: 'May God bless us in his mercy.',
      second: 'Galatians 4:4-7',
      gospel: 'Luke 2:16-21',
    },
  },
  '01-06': {
    title: 'The Epiphany of the Lord',
    rank: 'Solemnity',
    color: 'white',
    isHolyDay: true,
    saintName: 'Manifestation of Christ to the Nations',
    saintBio: 'The Magi from the East adore the Newborn King, revealing Christ as the light of all nations.',
    readings: {
      first: 'Isaias 60:1-6',
      psalm: 'Psalms 71:1-2, 7-8, 10-13',
      psalmResp: 'Lord, every nation on earth will adore you.',
      second: 'Ephesians 3:2-3, 5-6',
      gospel: 'Matthew 2:1-12',
    },
  },
  '01-24': {
    title: 'St. Francis de Sales, Bishop & Doctor',
    rank: 'Memorial',
    color: 'white',
    saintName: 'St. Francis de Sales',
    saintBio: 'Doctor of Christian gentleness and charity, patron of writers and spiritual direction.',
  },
  '01-25': {
    title: 'The Conversion of St. Paul the Apostle',
    rank: 'Feast',
    color: 'white',
    saintName: 'St. Paul the Apostle',
    saintBio: 'Celebrates the transformative encounter with the risen Christ on the road to Damascus.',
  },
  '01-28': {
    title: 'St. Thomas Aquinas, Priest & Doctor',
    rank: 'Memorial',
    color: 'white',
    saintName: 'St. Thomas Aquinas',
    saintBio: 'The Angelic Doctor whose theology unites faith and reason in contemplating divine truth.',
  },
  '01-31': {
    title: 'St. John Bosco, Priest',
    rank: 'Memorial',
    color: 'white',
    saintName: 'St. John Bosco',
    saintBio: 'Apostle of youth in Turin who built a preventive education rooted in reason, religion, and loving-kindness.',
  },
  '02-02': {
    title: 'The Presentation of the Lord',
    rank: 'Feast',
    color: 'white',
    saintName: 'Simeon & Anna in the Temple',
    saintBio: 'Forty days after Christmas, Mary and Joseph present Jesus in the Temple as the Light of Revelation.',
  },
  '02-11': {
    title: 'Our Lady of Lourdes',
    rank: 'Memorial',
    color: 'white',
    saintName: 'Our Lady of Lourdes & World Day of the Sick',
    saintBio: 'Commemorates the Marian apparitions to St. Bernadette Soubirous and prays especially for the sick and caregivers.',
  },
  '03-19': {
    title: 'St. Joseph, Spouse of the Blessed Virgin Mary',
    rank: 'Solemnity',
    color: 'white',
    saintName: 'St. Joseph',
    saintBio: 'Silent guardian of the Redeemer and patron of the Universal Church and charitable works.',
    readings: {
      first: '2 Kings 7:4-5, 12-14, 16',
      psalm: 'Psalms 88:2-5, 27, 29',
      psalmResp: 'The son of David will live for ever.',
      second: 'Romans 4:13, 16-18, 22',
      gospel: 'Matthew 1:16, 18-21, 24',
    },
  },
  '03-25': {
    title: 'The Annunciation of the Lord',
    rank: 'Solemnity',
    color: 'white',
    saintName: 'Fiat of the Blessed Virgin Mary',
    saintBio: 'The Archangel Gabriel announces the Incarnation of the Eternal Word in Nazareth.',
    readings: {
      first: 'Isaias 7:10-14',
      psalm: 'Psalms 39:7-11',
      psalmResp: 'Here I am, Lord; I come to do your will.',
      second: 'Hebrews 10:4-10',
      gospel: 'Luke 1:26-38',
    },
  },
  '04-25': {
    title: 'St. Mark, Evangelist',
    rank: 'Feast',
    color: 'red',
    saintName: 'St. Mark the Evangelist',
    saintBio: 'Companion of Peter in Rome and author of the earliest Gospel.',
  },
  '05-01': {
    title: 'St. Joseph the Worker',
    rank: 'Memorial',
    color: 'white',
    saintName: 'St. Joseph the Worker',
    saintBio: 'Sanctifies human labor, dignity, and quiet fidelity in daily service.',
  },
  '05-31': {
    title: 'The Visitation of the Blessed Virgin Mary',
    rank: 'Feast',
    color: 'white',
    saintName: 'Mary & Elizabeth',
    saintBio: 'Mary hastens in charity to serve her cousin Elizabeth and proclaims the Magnificat.',
  },
  '06-24': {
    title: 'The Nativity of St. John the Baptist',
    rank: 'Solemnity',
    color: 'white',
    saintName: 'St. John the Baptist',
    saintBio: 'The Precursor who prepared the way of the Lord with humility and truth.',
  },
  '06-29': {
    title: 'Sts. Peter and Paul, Apostles',
    rank: 'Solemnity',
    color: 'red',
    isHolyDay: true,
    saintName: 'Sts. Peter & Paul, Pillars of Rome',
    saintBio: 'Patrons of Rome whose martyrdom watered the foundation of the Catholic Church.',
    readings: {
      first: 'Acts 12:1-11',
      psalm: 'Psalms 33:2-9',
      psalmResp: 'The angel of the Lord will rescue those who fear him.',
      second: '2 Timothy 4:6-8, 17-18',
      gospel: 'Matthew 16:13-19',
    },
  },
  '07-22': {
    title: 'St. Mary Magdalene',
    rank: 'Feast',
    color: 'white',
    saintName: 'St. Mary Magdalene',
    saintBio: 'Apostle to the Apostles, first witness of the Resurrection at dawn.',
  },
  '08-06': {
    title: 'The Transfiguration of the Lord',
    rank: 'Feast',
    color: 'white',
    saintName: 'Transfiguration on Mount Tabor',
    saintBio: 'Christ reveals His divine glory before Peter, James, and John.',
  },
  '08-15': {
    title: 'The Assumption of the Blessed Virgin Mary',
    rank: 'Solemnity',
    color: 'white',
    isHolyDay: true,
    saintName: 'Blessed Virgin Mary Assumed into Heaven',
    saintBio: 'Mary is taken body and soul into heavenly glory as the sign of Christian hope.',
    readings: {
      first: 'Apocalypse 11:19; 12:1-6, 10',
      psalm: 'Psalms 44:10-12, 16',
      psalmResp: 'The queen stands at your right hand, arrayed in gold.',
      second: '1 Corinthians 15:20-27',
      gospel: 'Luke 1:39-56',
    },
  },
  '08-22': {
    title: 'Queenship of the Blessed Virgin Mary',
    rank: 'Memorial',
    color: 'white',
    saintName: 'Mary, Queen of Peace & Charity',
    saintBio: 'Eight days after her Assumption, the Church honors Mary as Queen of Heaven and compassionate mother.',
  },
  '09-08': {
    title: 'The Nativity of the Blessed Virgin Mary',
    rank: 'Feast',
    color: 'white',
    saintName: 'Nativity of Our Lady',
    saintBio: 'Celebrates the dawn of salvation in the birth of Mary.',
  },
  '09-14': {
    title: 'The Exaltation of the Holy Cross',
    rank: 'Feast',
    color: 'red',
    saintName: 'The True Cross of Christ',
    saintBio: 'Venerates the Cross as the tree of life, victory, and merciful love.',
  },
  '09-27': {
    title: 'St. Vincent de Paul, Priest',
    rank: 'Memorial',
    color: 'white',
    saintName: 'St. Vincent de Paul (Patron of Brothers of Charity Spirituality)',
    saintBio: 'Founder of the Congregation of the Mission and spiritual inspiration for Venerable Peter Joseph Triest and the Brothers of Charity in Rome.',
  },
  '09-29': {
    title: 'Sts. Michael, Gabriel, and Raphael, Archangels',
    rank: 'Feast',
    color: 'white',
    saintName: 'The Holy Archangels',
    saintBio: 'Messengers and defenders of God’s light and providence.',
  },
  '10-04': {
    title: 'St. Francis of Assisi',
    rank: 'Memorial',
    color: 'white',
    saintName: 'St. Francis of Assisi',
    saintBio: 'Il Poverello of Assisi, herald of peace, poverty, and joyful fraternity with creation.',
  },
  '10-07': {
    title: 'Our Lady of the Rosary',
    rank: 'Memorial',
    color: 'white',
    saintName: 'Our Lady of the Rosary',
    saintBio: 'Invites the faithful to contemplate the face of Christ through the beads of the Holy Rosary.',
  },
  '10-15': {
    title: 'St. Teresa of Jesus (Avila), Virgin & Doctor',
    rank: 'Memorial',
    color: 'white',
    saintName: 'St. Teresa of Avila',
    saintBio: 'Doctor of contemplative prayer who taught that Christ has no body on earth now but ours.',
  },
  '11-01': {
    title: 'All Saints',
    rank: 'Solemnity',
    color: 'white',
    isHolyDay: true,
    saintName: 'All Saints of Heaven',
    saintBio: 'Celebrates the great multitude of every nation standing before the Lamb in charity.',
    readings: {
      first: 'Apocalypse 7:2-4, 9-14',
      psalm: 'Psalms 23:1-6',
      psalmResp: 'Lord, this is the people that longs to see your face.',
      second: '1 John 3:1-3',
      gospel: 'Matthew 5:1-12',
    },
  },
  '11-02': {
    title: 'The Commemoration of All the Faithful Departed',
    rank: 'Feast',
    color: 'purple',
    saintName: 'All Souls',
    saintBio: 'The Church offers prayers and the Eucharist for all who have gone before us marked with the sign of faith.',
  },
  '11-09': {
    title: 'The Dedication of the Lateran Basilica in Rome',
    rank: 'Feast',
    color: 'white',
    saintName: 'Archbasilica of St. John Lateran, Rome',
    saintBio: 'The Cathedral of the Bishop of Rome, Mother and Head of all churches in the world.',
  },
  '11-21': {
    title: 'The Presentation of the Blessed Virgin Mary',
    rank: 'Memorial',
    color: 'white',
    saintName: 'Presentation of Mary',
    saintBio: 'Honors Mary’s total consecration to God from her earliest youth.',
  },
  '11-28': {
    title: 'Brothers of Charity Heritage Commemoration',
    rank: 'Memorial',
    color: 'white',
    saintName: 'Venerable Peter Joseph Triest (Founder, Brothers of Charity)',
    saintBio: 'Honors the legacy of Fr. Triest and the Congregation of the Brothers of Charity in Rome, dedicated to “Deus Caritas Est” through healthcare, education, and mercy.',
  },
  '11-30': {
    title: 'St. Andrew, Apostle',
    rank: 'Feast',
    color: 'red',
    saintName: 'St. Andrew the Apostle',
    saintBio: 'First-called disciple who brought his brother Simon Peter to Jesus.',
  },
  '12-03': {
    title: 'St. Francis Xavier, Priest',
    rank: 'Memorial',
    color: 'white',
    saintName: 'St. Francis Xavier',
    saintBio: 'Missionary apostle to Asia who carried the Gospel with tireless zeal.',
  },
  '12-06': {
    title: 'St. Nicholas, Bishop',
    rank: 'Memorial',
    color: 'white',
    saintName: 'St. Nicholas of Myra',
    saintBio: 'Beloved bishop remembered for discreet generosity to the poor and vulnerable.',
  },
  '12-07': {
    title: 'St. Ambrose, Bishop & Doctor',
    rank: 'Memorial',
    color: 'white',
    saintName: 'St. Ambrose of Milan',
    saintBio: 'Courageous pastor, hymn-writer, and spiritual father to St. Augustine.',
  },
  '12-08': {
    title: 'The Immaculate Conception of the Blessed Virgin Mary',
    rank: 'Solemnity',
    color: 'white',
    isHolyDay: true,
    saintName: 'Immaculate Conception',
    saintBio: 'Proclaims Mary preserved free from all stain of original sin from the first moment of her conception.',
    readings: {
      first: 'Genesis 3:9-15, 20',
      psalm: 'Psalms 97:1-4',
      psalmResp: 'Sing to the Lord a new song, for he has done marvelous deeds.',
      second: 'Ephesians 1:3-6, 11-12',
      gospel: 'Luke 1:26-38',
    },
  },
  '12-10': {
    title: 'Our Lady of Loreto',
    rank: 'Memorial',
    color: 'white',
    saintName: 'Our Lady of Loreto',
    saintBio: 'Venerates the Holy House of Nazareth where the Word became flesh.',
  },
  '12-11': {
    title: 'St. Damasus I, Pope',
    rank: 'Memorial',
    color: 'purple',
    saintName: 'Pope St. Damasus I of Rome',
    saintBio: 'Bishop of Rome (366–384) who commissioned St. Jerome’s Latin Vulgate translation of the Scriptures and preserved the Roman catacombs of the martyrs.',
    readings: {
      first: 'Isaias 48:17-19',
      psalm: 'Psalms 1:1-4, 6',
      psalmResp: 'Those who follow you, Lord, will have the light of life.',
      gospel: 'Matthew 11:16-19',
    },
  },
  '12-12': {
    title: 'Our Lady of Guadalupe',
    rank: 'Feast',
    color: 'white',
    saintName: 'Our Lady of Guadalupe',
    saintBio: 'Mother of the Americas who appeared to St. Juan Diego on Tepeyac Hill, bringing consolation and unity.',
    readings: {
      first: 'Zacharias 2:14-17',
      psalm: 'Judith 13:18-19',
      psalmResp: 'You are the highest honor of our race.',
      gospel: 'Luke 1:26-38',
    },
  },
  '12-13': {
    title: 'St. Lucy, Virgin & Martyr',
    rank: 'Memorial',
    color: 'red',
    saintName: 'St. Lucy of Syracuse',
    saintBio: 'Martyr whose name means "Light," shining amidst Advent expectation with steadfast fidelity.',
  },
  '12-14': {
    title: 'St. John of the Cross, Priest & Doctor',
    rank: 'Memorial',
    color: 'white',
    saintName: 'St. John of the Cross',
    saintBio: 'Carmelite mystic and Doctor of the Church who sang of divine union in the Dark Night of the Soul.',
  },
  '12-25': {
    title: 'The Nativity of the Lord (Christmas)',
    rank: 'Solemnity',
    color: 'white',
    isHolyDay: true,
    saintName: 'Jesus Christ, Light of the World',
    saintBio: 'The Word was made flesh and dwelt among us in Bethlehem.',
    readings: {
      first: 'Isaias 52:7-10',
      psalm: 'Psalms 97:1-6',
      psalmResp: 'All the ends of the earth have seen the saving power of God.',
      second: 'Hebrews 1:1-6',
      gospel: 'John 1:1-18',
    },
  },
  '12-26': {
    title: 'St. Stephen, The First Martyr',
    rank: 'Feast',
    color: 'red',
    saintName: 'St. Stephen, Protomartyr',
    saintBio: 'Full of grace and fortitude, he forgave his persecutors as he beheld the glory of God.',
  },
  '12-27': {
    title: 'St. John, Apostle & Evangelist',
    rank: 'Feast',
    color: 'white',
    saintName: 'St. John the Evangelist',
    saintBio: 'The Beloved Disciple who taught the Church: "God is Charity" (Deus Caritas Est).',
  },
  '12-28': {
    title: 'The Holy Innocents, Martyrs',
    rank: 'Feast',
    color: 'red',
    saintName: 'The Holy Innocents',
    saintBio: 'Honors the infants of Bethlehem who gave witness to Christ before speaking a single word.',
  },
};

const SEASONAL_WEEKDAY_READINGS: Record<string, Array<{ first: string; psalm: string; psalmResp: string; gospel: string }>> = {
  Advent: [
    { first: 'Isaias 2:1-5', psalm: 'Psalms 121:1-9', psalmResp: 'Let us go rejoicing to the house of the Lord.', gospel: 'Matthew 8:5-11' },
    { first: 'Isaias 11:1-10', psalm: 'Psalms 71:1-2, 7-8, 12-13', psalmResp: 'Justice shall flourish in his time, and fullness of peace forever.', gospel: 'Luke 10:21-24' },
    { first: 'Isaias 25:6-10', psalm: 'Psalms 22:1-6', psalmResp: 'I shall live in the house of the Lord all the days of my life.', gospel: 'Matthew 15:29-37' },
    { first: 'Isaias 26:1-6', psalm: 'Psalms 117:1, 8-9, 19-21', psalmResp: 'Blessed is he who comes in the name of the Lord.', gospel: 'Matthew 7:21, 24-27' },
    { first: 'Isaias 48:17-19', psalm: 'Psalms 1:1-4, 6', psalmResp: 'Those who follow you, Lord, will have the light of life.', gospel: 'Matthew 11:16-19' },
    { first: 'Ecclesiasticus 48:1-4, 9-11', psalm: 'Psalms 79:2-3, 15-16, 18-19', psalmResp: 'Lord, make us turn to you; let us see your face and we shall be saved.', gospel: 'Matthew 17:9-13' },
  ],
  Christmas: [
    { first: '1 John 1:1-4', psalm: 'Psalms 96:1-2, 5-6, 11-12', psalmResp: 'Rejoice in the Lord, you just!', gospel: 'John 20:1-8' },
    { first: '1 John 2:3-11', psalm: 'Psalms 95:1-3, 5-6', psalmResp: 'Let the heavens be glad and the earth rejoice!', gospel: 'Luke 2:22-35' },
    { first: '1 John 3:11-21', psalm: 'Psalms 99:1-5', psalmResp: 'Let all the earth cry out to God with joy.', gospel: 'John 1:43-51' },
    { first: '1 John 4:7-10', psalm: 'Psalms 71:1-4, 7-8', psalmResp: 'Lord, every nation on earth will adore you.', gospel: 'Mark 6:34-44' },
  ],
  Lent: [
    { first: 'Isaias 58:1-9', psalm: 'Psalms 50:3-6, 18-19', psalmResp: 'A heart contrite and humbled, O God, you will not spurn.', gospel: 'Matthew 9:14-15' },
    { first: 'Isaias 55:10-11', psalm: 'Psalms 33:4-7, 16-19', psalmResp: 'From all their distress God rescues the just.', gospel: 'Matthew 6:7-15' },
    { first: 'Jonas 3:1-10', psalm: 'Psalms 50:3-4, 12-13, 18-19', psalmResp: 'A heart contrite and humbled, O God, you will not spurn.', gospel: 'Luke 11:29-32' },
    { first: 'Jeremias 17:5-10', psalm: 'Psalms 1:1-4, 6', psalmResp: 'Blessed are they who hope in the Lord.', gospel: 'Luke 16:19-31' },
    { first: 'Genesis 37:3-4, 12-13, 17-28', psalm: 'Psalms 104:16-21', psalmResp: 'Remember the marvels the Lord has done.', gospel: 'Matthew 21:33-43, 45-46' },
  ],
  Easter: [
    { first: 'Acts 2:14, 22-33', psalm: 'Psalms 15:1-2, 5, 7-11', psalmResp: 'Keep me safe, O God; you are my hope.', gospel: 'Matthew 28:8-15' },
    { first: 'Acts 4:1-12', psalm: 'Psalms 117:1-2, 4, 22-27', psalmResp: 'The stone rejected by the builders has become the cornerstone.', gospel: 'John 21:1-14' },
    { first: 'Acts 5:17-26', psalm: 'Psalms 33:2-9', psalmResp: 'The Lord hears the cry of the poor.', gospel: 'John 3:16-21' },
    { first: 'Acts 13:13-25', psalm: 'Psalms 88:2-3, 21-22, 25, 27', psalmResp: 'For ever I will sing the goodness of the Lord.', gospel: 'John 13:16-20' },
  ],
  'Ordinary Time': [
    { first: 'Hebrews 1:1-6', psalm: 'Psalms 96:1-2, 6-7, 9', psalmResp: 'Let all his angels worship him.', gospel: 'Mark 1:14-20' },
    { first: '1 Corinthians 13:1-13', psalm: 'Psalms 32:2-5, 12, 22', psalmResp: 'Blessed the people the Lord has chosen to be his own.', gospel: 'Luke 7:31-35' },
    { first: 'Wisdom 7:7-14', psalm: 'Psalms 89:12-17', psalmResp: 'Fill us with your love, O Lord, and we will sing for joy!', gospel: 'Mark 10:17-30' },
    { first: 'Romans 8:28-39', psalm: 'Psalms 12:4-6', psalmResp: 'My heart rejoices in your salvation.', gospel: 'Luke 13:22-30' },
    { first: 'Ecclesiasticus 3:2-7, 12-14', psalm: 'Psalms 127:1-5', psalmResp: 'Blessed are those who fear the Lord and walk in his ways.', gospel: 'Matthew 11:25-30' },
    { first: 'Ephesians 4:1-7, 11-13', psalm: 'Psalms 23:1-6', psalmResp: 'Lord, this is the people that longs to see your face.', gospel: 'John 15:9-17' },
    { first: 'James 2:14-24', psalm: 'Psalms 111:1-6', psalmResp: 'Blessed the man who greatly delights in the Lord’s commands.', gospel: 'Mark 8:34-38' },
  ],
};

const SUNDAY_READINGS: Record<string, Array<{ first: string; psalm: string; psalmResp: string; second: string; gospel: string }>> = {
  Advent: [
    { first: 'Isaias 2:1-5', psalm: 'Psalms 121:1-9', psalmResp: 'Let us go rejoicing to the house of the Lord.', second: 'Romans 13:11-14', gospel: 'Matthew 24:37-44' },
    { first: 'Isaias 11:1-10', psalm: 'Psalms 71:1-2, 7-8, 12-13, 17', psalmResp: 'Justice shall flourish in his time, and fullness of peace for ever.', second: 'Romans 15:4-9', gospel: 'Matthew 3:1-12' },
    { first: 'Isaias 35:1-6, 10', psalm: 'Psalms 145:6-10', psalmResp: 'Lord, come and save us.', second: 'James 5:7-10', gospel: 'Matthew 11:2-11' },
    { first: 'Isaias 7:10-14', psalm: 'Psalms 23:1-6', psalmResp: 'Let the Lord enter; he is king of glory.', second: 'Romans 1:1-7', gospel: 'Matthew 1:18-24' },
  ],
  Lent: [
    { first: 'Genesis 2:7-9; 3:1-7', psalm: 'Psalms 50:3-6, 12-14, 17', psalmResp: 'Be merciful, O Lord, for we have sinned.', second: 'Romans 5:12-19', gospel: 'Matthew 4:1-11' },
    { first: 'Genesis 12:1-4', psalm: 'Psalms 32:4-5, 18-20, 22', psalmResp: 'Lord, let your mercy be on us, as we place our trust in you.', second: '2 Timothy 1:8-10', gospel: 'Matthew 17:1-9' },
    { first: 'Exodus 17:3-7', psalm: 'Psalms 94:1-2, 6-9', psalmResp: 'If today you hear his voice, harden not your hearts.', second: 'Romans 5:1-2, 5-8', gospel: 'John 4:5-42' },
    { first: '1 Kings 16:1, 6-7, 10-13', psalm: 'Psalms 22:1-6', psalmResp: 'The Lord is my shepherd; there is nothing I shall want.', second: 'Ephesians 5:8-14', gospel: 'John 9:1-41' },
    { first: 'Ezechiel 37:12-14', psalm: 'Psalms 129:1-8', psalmResp: 'With the Lord there is mercy and fullness of redemption.', second: 'Romans 8:8-11', gospel: 'John 11:1-45' },
  ],
  Easter: [
    { first: 'Acts 10:34, 37-43', psalm: 'Psalms 117:1-2, 16-17, 22-23', psalmResp: 'This is the day the Lord has made; let us rejoice and be glad.', second: 'Colossians 3:1-4', gospel: 'John 20:1-9' },
    { first: 'Acts 2:42-47', psalm: 'Psalms 117:2-4, 13-15, 22-24', psalmResp: 'Give thanks to the Lord for he is good, his love is everlasting.', second: '1 Peter 1:3-9', gospel: 'John 20:19-31' },
    { first: 'Acts 2:14, 22-33', psalm: 'Psalms 15:1-2, 5, 7-11', psalmResp: 'Lord, you will show us the path of life.', second: '1 Peter 1:17-21', gospel: 'Luke 24:13-35' },
  ],
  'Ordinary Time': [
    { first: 'Isaias 49:3, 5-6', psalm: 'Psalms 39:2, 4, 7-10', psalmResp: 'Here I am, Lord; I come to do your will.', second: '1 Corinthians 1:1-3', gospel: 'John 1:29-34' },
    { first: 'Isaias 58:7-10', psalm: 'Psalms 111:4-9', psalmResp: 'The just man is a light in darkness to the upright.', second: '1 Corinthians 2:1-5', gospel: 'Matthew 5:13-16' },
    { first: 'Ecclesiasticus 15:16-21', psalm: 'Psalms 118:1-2, 4-5, 17-18, 33-34', psalmResp: 'Blessed are they who follow the law of the Lord!', second: '1 Corinthians 2:6-10', gospel: 'Matthew 5:17-37' },
    { first: 'Isaias 49:14-15', psalm: 'Psalms 61:2-3, 6-9', psalmResp: 'Rest in God alone, my soul.', second: '1 Corinthians 4:1-5', gospel: 'Matthew 6:24-34' },
  ],
};

const REFLECTIONS_LIBRARY: Array<{
  title: string;
  body: string;
  lesson: string;
  prayer: string;
  closing: string;
}> = [
  {
    title: 'Listening to the Gentle Path of Wisdom',
    body: 'In the stillness of the liturgical year, the Word of God reminds us that peace is rarely found in hurry or clamor. As the Brothers of Charity in Rome teach through their motto “Deus Caritas Est,” true discernment begins when the heart consents to be guided by mercy rather than anxiety. When we pause before Christ, our restless expectations give way to a serene readiness to serve the neighbor before us.',
    lesson: 'Before making any major decision today, pause for sixty seconds of quiet prayer and ask how your action can bring peace and dignity to another person.',
    prayer: 'Lord Jesus, Wisdom of the Father, quiet the noise within my heart. Teach me to recognize Your gentle voice in Scripture, in duty, and in the faces of those who need my kindness today. Amen.',
    closing: 'Peace belongs to the heart that trusts God one faithful step at a time.',
  },
  {
    title: 'Charity in Small, Hidden Acts',
    body: 'Holiness is sculpted out of ordinary hours lived with extraordinary love. Just as St. Vincent de Paul and Venerable Peter Joseph Triest served the forgotten in humility, Christian discipleship asks us not to wait for grand spectacles, but to honor Christ in quiet fidelity: a patient word, an attentive ear, a hidden sacrifice offered without seeking applause.',
    lesson: 'Choose one unseen act of kindness today—something helpful for a colleague, family member, or stranger—without mentioning it to anyone.',
    prayer: 'Father of Mercies, pour Your charity into my hands and speech today. Make me swift to forgive, slow to judge, and attentive to the quiet burdens carried by others. Amen.',
    closing: 'Where love is offered without expectation, Christ makes His home.',
  },
  {
    title: 'Steadfast Hope in Times of Waiting',
    body: 'Every season of the Catholic calendar trains the soul in holy patience. Whether we are keeping vigil in Advent, walking the desert of Lent, or persevering through Ordinary Time, God is never absent during the waiting. Beneath the surface of quiet days, grace is ripening seeds we cannot yet measure.',
    lesson: 'Identify one area of your life where you feel impatient. Offer that unfinished situation into God’s hands and focus faithfully on today’s responsibility.',
    prayer: 'Lord of Time and Eternity, strengthen my hope when answers seem delayed. Anchor my soul in Your promises and keep my lamp burning with steady trust. Amen.',
    closing: 'He who began a good work in you will bring it to completion.',
  },
  {
    title: 'The Joy of a Reconciled Heart',
    body: 'Mercy is the heartbeat of the Gospel. Whenever we release resentment and step toward reconciliation, we mirror the compassionate heart of Christ. In the Catholic tradition, freedom is not merely choosing what we want; it is the liberty to love without bitterness.',
    lesson: 'Pray by name for someone who has tested your patience recently, asking God to bless them and soften your own memory.',
    prayer: 'Merciful Redeemer, heal what is wounded within me. Free me from lingering pride and grant me the courage to become an instrument of Your peace. Amen.',
    closing: 'Forgiveness opens the door through which joy returns.',
  },
  {
    title: 'Rooted Like a Tree Beside Living Waters',
    body: 'The Psalmist compares the faithful person to a tree planted beside running streams. Roots grow unseen in darkness before any leaf appears in sunlight. Daily prayer, the Rosary, and attentive reading of Scripture nourish those deep spiritual roots so that when trials come, the soul remains calm and fruitful.',
    lesson: 'Set aside ten unhurried minutes today with the Gospel passage of the day, reading one sentence slowly three times.',
    prayer: 'Holy Spirit, Living Water, refresh the dry places of my spirit. Root me deeply in the Word of God so my life may bear fruits of patience, gentleness, and truth. Amen.',
    closing: 'What is rooted in prayer cannot be shaken by the storm.',
  },
  {
    title: 'Seeing Christ in the Suffering and Lonely',
    body: 'True worship always overflows into compassion. Inspired by the Brothers of Charity’s centuries-old mission to the sick, the elderly, and the marginalized, our faith invites us to look beyond appearances and honor the sacred dignity of every human being.',
    lesson: 'Reach out today—by phone, message, or in person—to someone who may be lonely, ill, or discouraged.',
    prayer: 'Lord Jesus, Physician of Souls, open my eyes to see You in the vulnerable and overlooked. Grant me tenderness of heart and generosity of spirit. Amen.',
    closing: 'Love spoken in concrete service is the purest hymn of praise.',
  },
  {
    title: 'Watchfulness and Serenity of Spirit',
    body: 'Christian vigilance is never anxious; it is alert, luminous, and calm. Like sentinels watching for dawn, believers walk through each day aware that every hour is touched by grace. In discipline and simplicity, we keep our lives uncluttered so we can respond promptly when love calls.',
    lesson: 'Clear one distraction from your evening routine tonight and conclude your day with a brief prayer of gratitude.',
    prayer: 'God of Light, guard my mind from distraction and my heart from heaviness. Help me to walk attentively in Your presence from morning until night. Amen.',
    closing: 'Keep watch with hope, for the Lord walks beside you.',
  },
];

function computeSeasonContext(date: Date): {
  season: string;
  weekLabel: string;
  color: LiturgicalColor;
  sundayCycle: 'A' | 'B' | 'C';
  weekdayCycle: 'I' | 'II';
  weekNumber: number;
} {
  const year = date.getUTCFullYear();
  const easter = getEasterSundayUTC(year);
  const ashWednesday = addDaysUTC(easter, -46);
  const palmSunday = addDaysUTC(easter, -7);
  const holyThursday = addDaysUTC(easter, -3);
  const pentecost = addDaysUTC(easter, 49);
  const advent1 = getFirstSundayOfAdventUTC(year);
  const christmas = new Date(Date.UTC(year, 11, 25));
  const baptism = getBaptismOfLordUTC(year);

  // Liturgical year changes at 1st Sunday of Advent
  const liturgicalYear = date >= advent1 ? year + 1 : year;
  const cycleMod = liturgicalYear % 3;
  const sundayCycle: 'A' | 'B' | 'C' = cycleMod === 1 ? 'A' : cycleMod === 2 ? 'B' : 'C';
  const weekdayCycle: 'I' | 'II' = liturgicalYear % 2 === 1 ? 'I' : 'II';

  if (date >= advent1 && date < christmas) {
    const daysIntoAdvent = diffDaysUTC(date, advent1);
    const week = Math.floor(daysIntoAdvent / 7) + 1;
    const isGaudete = week === 3 && date.getUTCDay() === 0;
    return {
      season: 'Advent',
      weekLabel: `${ordinal(week)} Week of Advent`,
      color: isGaudete ? 'rose' : 'purple',
      sundayCycle,
      weekdayCycle,
      weekNumber: week,
    };
  }

  if (date >= christmas || date <= baptism) {
    return {
      season: 'Christmas',
      weekLabel: date >= christmas ? 'Octave of Christmas' : 'Christmas Season',
      color: 'white',
      sundayCycle,
      weekdayCycle,
      weekNumber: 1,
    };
  }

  if (date >= ashWednesday && date < holyThursday) {
    if (date >= palmSunday) {
      return {
        season: 'Lent',
        weekLabel: 'Holy Week',
        color: date.getUTCDay() === 0 ? 'red' : 'purple',
        sundayCycle,
        weekdayCycle,
        weekNumber: 6,
      };
    }
    const firstSundayLent = addDaysUTC(ashWednesday, 4);
    if (date < firstSundayLent) {
      return {
        season: 'Lent',
        weekLabel: 'After Ash Wednesday',
        color: 'purple',
        sundayCycle,
        weekdayCycle,
        weekNumber: 0,
      };
    }
    const week = Math.floor(diffDaysUTC(date, firstSundayLent) / 7) + 1;
    const isLaetare = week === 4 && date.getUTCDay() === 0;
    return {
      season: 'Lent',
      weekLabel: `${ordinal(week)} Week of Lent`,
      color: isLaetare ? 'rose' : 'purple',
      sundayCycle,
      weekdayCycle,
      weekNumber: week,
    };
  }

  if (date >= holyThursday && date < easter) {
    return {
      season: 'Sacred Triduum',
      weekLabel: 'Paschal Triduum',
      color: diffDaysUTC(date, easter) === -2 ? 'red' : 'white',
      sundayCycle,
      weekdayCycle,
      weekNumber: 1,
    };
  }

  if (date >= easter && date <= pentecost) {
    const week = Math.floor(diffDaysUTC(date, easter) / 7) + 1;
    const isPentecost = diffDaysUTC(date, pentecost) === 0;
    return {
      season: 'Easter',
      weekLabel: week === 1 ? 'Octave of Easter' : `${ordinal(week)} Week of Easter`,
      color: isPentecost ? 'red' : 'white',
      sundayCycle,
      weekdayCycle,
      weekNumber: week,
    };
  }

  // Ordinary Time
  let weekNumber = 1;
  if (date > baptism && date < ashWednesday) {
    weekNumber = Math.floor(diffDaysUTC(date, addDaysUTC(baptism, 1)) / 7) + 1;
  } else {
    const daysBeforeAdvent = diffDaysUTC(advent1, date);
    const weeksBeforeEnd = Math.ceil(daysBeforeAdvent / 7);
    weekNumber = Math.max(6, 35 - weeksBeforeEnd);
  }

  return {
    season: 'Ordinary Time',
    weekLabel: `${ordinal(weekNumber)} Week in Ordinary Time`,
    color: 'green',
    sundayCycle,
    weekdayCycle,
    weekNumber,
  };
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function getMovableFeast(date: Date): SanctoralEntry | null {
  const easter = getEasterSundayUTC(date.getUTCFullYear());
  const diff = diffDaysUTC(date, easter);
  if (diff === -46) {
    return {
      title: 'Ash Wednesday',
      rank: 'Feast',
      color: 'purple',
      saintName: 'Beginning of the Season of Lent',
      saintBio: 'A day of fasting, almsgiving, and prayer calling the Church to return to the Lord with all our heart.',
      readings: {
        first: 'Joel 2:12-18',
        psalm: 'Psalms 50:3-6, 12-14, 17',
        psalmResp: 'Be merciful, O Lord, for we have sinned.',
        second: '2 Corinthians 5:20-6:2',
        gospel: 'Matthew 6:1-6, 16-18',
      },
    };
  }
  if (diff === -7) {
    return {
      title: 'Palm Sunday of the Passion of the Lord',
      rank: 'Solemnity',
      color: 'red',
      saintName: 'Entry of the Lord into Jerusalem',
      saintBio: 'Commemorates Christ’s triumphal entry into Jerusalem and proclaims His Passion.',
    };
  }
  if (diff === -3) {
    return {
      title: 'Holy Thursday — Evening Mass of the Lord’s Supper',
      rank: 'Solemnity',
      color: 'white',
      saintName: 'Institution of the Eucharist & Priesthood',
      saintBio: 'Christ washes the feet of His disciples and gives the New Commandment of charity.',
    };
  }
  if (diff === -2) {
    return {
      title: 'Good Friday of the Passion of the Lord',
      rank: 'Solemnity',
      color: 'red',
      saintName: 'The Saving Passion & Cross',
      saintBio: 'The Church contemplates the Cross from which flows our redemption.',
    };
  }
  if (diff === 0) {
    return {
      title: 'Easter Sunday of the Resurrection of the Lord',
      rank: 'Solemnity',
      color: 'white',
      isHolyDay: true,
      saintName: 'Resurrection of Jesus Christ',
      saintBio: 'Christ is risen! Alleluia! Light conquers darkness forever.',
    };
  }
  if (diff === 7) {
    return {
      title: 'Second Sunday of Easter (Divine Mercy Sunday)',
      rank: 'Solemnity',
      color: 'white',
      saintName: 'Divine Mercy Sunday',
      saintBio: 'Established by St. John Paul II following the revelations to St. Faustina Kowalska.',
    };
  }
  if (diff === 39) {
    return {
      title: 'The Ascension of the Lord',
      rank: 'Solemnity',
      color: 'white',
      isHolyDay: true,
      saintName: 'Ascension into Glory',
      saintBio: 'Jesus ascends to the right hand of the Father and sends His disciples to the ends of the earth.',
    };
  }
  if (diff === 49) {
    return {
      title: 'Pentecost Sunday',
      rank: 'Solemnity',
      color: 'red',
      isHolyDay: true,
      saintName: 'Outpouring of the Holy Spirit',
      saintBio: 'The Spirit descends upon Mary and the Apostles in Rome-bound mission and unity.',
    };
  }
  if (diff === 56) {
    return {
      title: 'The Most Holy Trinity',
      rank: 'Solemnity',
      color: 'white',
      saintName: 'Father, Son, and Holy Spirit',
      saintBio: 'Adoring the communion of love at the heart of God.',
    };
  }
  if (diff === 60) {
    return {
      title: 'The Most Holy Body and Blood of Christ (Corpus Christi)',
      rank: 'Solemnity',
      color: 'white',
      saintName: 'Corpus Christi',
      saintBio: 'Celebrates the Real Presence of Christ in the Most Holy Eucharist.',
    };
  }
  if (diff === 68) {
    return {
      title: 'The Most Sacred Heart of Jesus',
      rank: 'Solemnity',
      color: 'white',
      saintName: 'Sacred Heart of Jesus',
      saintBio: 'Contemplates the pierced Heart of Christ burning with infinite mercy for humanity.',
    };
  }

  const advent1 = getFirstSundayOfAdventUTC(date.getUTCFullYear());
  if (diffDaysUTC(advent1, date) === 7) {
    return {
      title: 'Our Lord Jesus Christ, King of the Universe',
      rank: 'Solemnity',
      color: 'white',
      saintName: 'Christ the King',
      saintBio: 'Crowns the liturgical year by proclaiming Christ’s kingdom of truth, justice, and love.',
    };
  }

  return null;
}

export function getDailyLiturgy(dateKey: string): DailyLiturgyPackage {
  const date = parseDateUTC(dateKey);
  const mmdd = dateKey.slice(5); // MM-DD
  const dow = date.getUTCDay();
  const isSunday = dow === 0;
  const ctx = computeSeasonContext(date);
  const movable = getMovableFeast(date);
  const fixed = FIXED_SANCTORAL[mmdd] || null;

  const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfYear = Math.floor((date.getTime() - Date.UTC(date.getUTCFullYear(), 0, 1)) / 86400000);

  let celebrationTitle = `${weekdayNames[dow]} of the ${ctx.weekLabel}`;
  let liturgicalRank: DailyLiturgyPackage['liturgicalRank'] = isSunday ? 'Sunday' : 'Feria';
  let liturgicalColor: LiturgicalColor = ctx.color;
  let isHolyDay = false;
  let saintName = `${ctx.season} Devotion`;
  let saintBio = `A day in ${ctx.weekLabel} (${ctx.season}), offered in union with the Universal Church and the Brothers of Charity in Rome.`;

  const activeEntry = movable || fixed;
  if (activeEntry) {
    if (isSunday && activeEntry.rank !== 'Solemnity' && !movable) {
      celebrationTitle = `${ordinal(ctx.weekNumber)} Sunday of ${ctx.season}`;
      saintName = `${activeEntry.saintName} (Commemorated)`;
      saintBio = activeEntry.saintBio;
    } else {
      celebrationTitle = activeEntry.title;
      liturgicalRank = activeEntry.rank;
      liturgicalColor = activeEntry.color;
      isHolyDay = Boolean(activeEntry.isHolyDay);
      saintName = activeEntry.saintName;
      saintBio = activeEntry.saintBio;
    }
  } else if (isSunday) {
    celebrationTitle = `${ordinal(ctx.weekNumber)} Sunday of ${ctx.season}`;
  }

  // Pick Scripture citations
  let firstRef = '';
  let psalmRef = '';
  let psalmResp = '';
  let secondRef = '';
  let gospelRef = '';

  if (activeEntry?.readings && (!isSunday || activeEntry.rank === 'Solemnity' || Boolean(movable))) {
    firstRef = activeEntry.readings.first;
    psalmRef = activeEntry.readings.psalm;
    psalmResp = activeEntry.readings.psalmResp;
    secondRef = activeEntry.readings.second || '';
    gospelRef = activeEntry.readings.gospel;
  } else if (isSunday) {
    const pool = SUNDAY_READINGS[ctx.season] || SUNDAY_READINGS['Ordinary Time'];
    const picked = pool[(ctx.weekNumber + dayOfYear) % pool.length];
    firstRef = picked.first;
    psalmRef = picked.psalm;
    psalmResp = picked.psalmResp;
    secondRef = picked.second;
    gospelRef = picked.gospel;
  } else {
    const pool = SEASONAL_WEEKDAY_READINGS[ctx.season] || SEASONAL_WEEKDAY_READINGS['Ordinary Time'];
    const picked = pool[dayOfYear % pool.length];
    firstRef = picked.first;
    psalmRef = picked.psalm;
    psalmResp = picked.psalmResp;
    gospelRef = picked.gospel;
  }

  const firstPassage = getPassageTextByReference(firstRef);
  const psalmPassage = getPassageTextByReference(psalmRef);
  const secondPassage = secondRef ? getPassageTextByReference(secondRef) : { reference: '', text: '' };
  const gospelPassage = getPassageTextByReference(gospelRef);

  const refl = REFLECTIONS_LIBRARY[(dayOfYear + date.getUTCFullYear()) % REFLECTIONS_LIBRARY.length];

  return {
    dateKey,
    season: ctx.season,
    weekLabel: ctx.weekLabel,
    sundayCycle: ctx.sundayCycle,
    weekdayCycle: ctx.weekdayCycle,
    celebrationTitle,
    liturgicalRank,
    liturgicalColor,
    isSunday,
    isHolyDay,
    saintName,
    saintBio,
    firstReadingRef: firstPassage.reference || firstRef,
    firstReadingText: firstPassage.text,
    psalmRef: psalmPassage.reference || psalmRef,
    psalmResponse: psalmResp,
    psalmText: psalmPassage.text,
    secondReadingRef: secondPassage.reference || secondRef,
    secondReadingText: secondPassage.text,
    gospelRef: gospelPassage.reference || gospelRef,
    gospelText: gospelPassage.text,
    reflectionTitle: `${refl.title} — ${celebrationTitle}`,
    reflectionBody: refl.body,
    practicalLesson: refl.lesson,
    shortPrayer: refl.prayer,
    closingMessage: refl.closing,
  };
}

export function getMonthCalendar(year: number, month: number): MonthCalendarDay[] {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const days: MonthCalendarDay[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(Date.UTC(year, month - 1, d));
    const dateKey = formatDateKeyUTC(date);
    const dow = date.getUTCDay();
    const ctx = computeSeasonContext(date);
    const movable = getMovableFeast(date);
    const fixed = FIXED_SANCTORAL[dateKey.slice(5)] || null;
    const active = movable || fixed;
    const isSunday = dow === 0;

    let celebrationTitle = '';
    let liturgicalRank: MonthCalendarDay['liturgicalRank'] = isSunday ? 'Sunday' : 'Feria';
    let liturgicalColor: LiturgicalColor = ctx.color;
    let isHolyDay = false;
    let saintName = '';

    if (active) {
      if (isSunday && active.rank !== 'Solemnity' && !movable) {
        celebrationTitle = `${ordinal(ctx.weekNumber)} Sun · ${ctx.season}`;
        saintName = active.saintName;
      } else {
        celebrationTitle = active.title;
        liturgicalRank = active.rank;
        liturgicalColor = active.color;
        isHolyDay = Boolean(active.isHolyDay);
        saintName = active.saintName;
      }
    } else if (isSunday) {
      celebrationTitle = `${ordinal(ctx.weekNumber)} Sunday of ${ctx.season}`;
    } else {
      celebrationTitle = ctx.weekLabel;
    }

    days.push({
      dateKey,
      day: d,
      weekday: dow,
      celebrationTitle,
      liturgicalRank,
      liturgicalColor,
      isSunday,
      isHolyDay,
      saintName,
    });
  }
  return days;
}
