import { AppLanguage } from '../types/calender';
import { getRosaryPrayers } from './i18n';

export type MysterySetKey = 'joyful' | 'sorrowful' | 'glorious' | 'luminous';

export interface DecadeMystery {
  number: number;
  title: string;
  fruit: string;
  scriptureRef: string;
  meditation: string;
}

export interface MysterySet {
  key: MysterySetKey;
  name: string;
  daysLabel: string;
  description: string;
  decades: DecadeMystery[];
}

export const ROSARY_PRAYERS = {
  signOfCross:
    'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
  creed:
    'I believe in God, the Father Almighty, Creator of heaven and earth, and in Jesus Christ, His only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; He descended into hell; on the third day He rose again from the dead; He ascended into heaven, and is seated at the right hand of God the Father Almighty; from there He will come to judge the living and the dead. I believe in the Holy Spirit, the Holy Catholic Church, the communion of Saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.',
  ourFather:
    'Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.',
  hailMary:
    'Hail Mary, full of grace, the Lord is with thee. Blessed art thou amongst women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.',
  gloryBe:
    'Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.',
  fatima:
    'O my Jesus, forgive us our sins, save us from the fires of hell, lead all souls to Heaven, especially those in most need of Thy mercy. Amen.',
  hailHolyQueen:
    'Hail, Holy Queen, Mother of Mercy, our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us, and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary. Pray for us, O Holy Mother of God, that we may be made worthy of the promises of Christ. Amen.',
  closingPrayer:
    'O God, whose only begotten Son, by His life, death, and resurrection, has purchased for us the rewards of eternal life, grant, we beseech Thee, that meditating upon these mysteries of the Most Holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise, through the same Christ our Lord. Amen.',
};

export const MYSTERY_SETS: Record<MysterySetKey, MysterySet> = {
  joyful: {
    key: 'joyful',
    name: 'Joyful Mysteries',
    daysLabel: 'Mondays & Saturdays',
    description: 'Contemplating the humility and joy of the Incarnation and hidden life of Nazareth.',
    decades: [
      {
        number: 1,
        title: 'The Annunciation',
        fruit: 'Humility',
        scriptureRef: 'Luke 1:26-38',
        meditation: 'Mary welcomes the angel Gabriel’s message with total surrender: “Be it done unto me according to thy word.”',
      },
      {
        number: 2,
        title: 'The Visitation',
        fruit: 'Love of Neighbor',
        scriptureRef: 'Luke 1:39-56',
        meditation: 'Carrying Christ within her, Mary hastens into the hill country to serve her elderly cousin Elizabeth in charity.',
      },
      {
        number: 3,
        title: 'The Nativity',
        fruit: 'Poverty of Spirit',
        scriptureRef: 'Luke 2:1-20',
        meditation: 'The Eternal Word is born in silent poverty in Bethlehem, greeted by shepherds and angels.',
      },
      {
        number: 4,
        title: 'The Presentation in the Temple',
        fruit: 'Obedience & Purity',
        scriptureRef: 'Luke 2:22-38',
        meditation: 'Mary and Joseph offer Jesus to the Father; Simeon proclaims Him a light for revelation to the nations.',
      },
      {
        number: 5,
        title: 'Finding Jesus in the Temple',
        fruit: 'Joy in Seeking Christ',
        scriptureRef: 'Luke 2:41-52',
        meditation: 'After three days of sorrowful searching, Mary and Joseph find the twelve-year-old Jesus in His Father’s house.',
      },
    ],
  },
  luminous: {
    key: 'luminous',
    name: 'Luminous Mysteries',
    daysLabel: 'Thursdays',
    description: 'Mysteries of Light revealing Christ’s public ministry, compassion, and Eucharistic love.',
    decades: [
      {
        number: 1,
        title: 'The Baptism in the Jordan',
        fruit: 'Openness to the Holy Spirit',
        scriptureRef: 'Matthew 3:13-17',
        meditation: 'The heavens open over the Jordan as the Father proclaims: “This is my beloved Son, in whom I am well pleased.”',
      },
      {
        number: 2,
        title: 'The Wedding at Cana',
        fruit: 'To Jesus Through Mary',
        scriptureRef: 'John 2:1-12',
        meditation: 'Mary notices a human need and tells the servants: “Whatsoever He shall say to you, do ye.”',
      },
      {
        number: 3,
        title: 'Proclamation of the Kingdom',
        fruit: 'Conversion of Heart',
        scriptureRef: 'Mark 1:14-15',
        meditation: 'Jesus announces God’s mercy, heals the broken, and calls every sinner home.',
      },
      {
        number: 4,
        title: 'The Transfiguration',
        fruit: 'Desire for Holiness',
        scriptureRef: 'Luke 9:28-36',
        meditation: 'On Mount Tabor, Christ’s face shines like the sun, strengthening the disciples for the Cross ahead.',
      },
      {
        number: 5,
        title: 'Institution of the Eucharist',
        fruit: 'Adoration & Charity',
        scriptureRef: 'Matthew 26:26-29',
        meditation: 'At the Last Supper, Jesus gives His Body and Blood as perpetual food for the life of the world.',
      },
    ],
  },
  sorrowful: {
    key: 'sorrowful',
    name: 'Sorrowful Mysteries',
    daysLabel: 'Tuesdays & Fridays',
    description: 'Walking with Christ through Gethsemane and Calvary in grateful reparation and mercy.',
    decades: [
      {
        number: 1,
        title: 'The Agony in the Garden',
        fruit: 'Contrition & Trust',
        scriptureRef: 'Matthew 26:36-46',
        meditation: 'In the darkness of Gethsemane, Jesus prays: “Not my will, but thine be done.”',
      },
      {
        number: 2,
        title: 'The Scourging at the Pillar',
        fruit: 'Purity & Mortification',
        scriptureRef: 'John 19:1',
        meditation: 'Silent and innocent, Christ endures brutal suffering to heal our wounded humanity.',
      },
      {
        number: 3,
        title: 'The Crowning with Thorns',
        fruit: 'Moral Courage',
        scriptureRef: 'Matthew 27:27-31',
        meditation: 'Mocked as a king, Jesus reigns with a crown of thorns and humility.',
      },
      {
        number: 4,
        title: 'The Carrying of the Cross',
        fruit: 'Patience in Trials',
        scriptureRef: 'Luke 23:26-32',
        meditation: 'Jesus embraces the heavy wood of the Cross, accepting Simon of Cyrene’s help along the Via Dolorosa.',
      },
      {
        number: 5,
        title: 'The Crucifixion and Death',
        fruit: 'Perseverance & Forgiveness',
        scriptureRef: 'John 19:17-37',
        meditation: 'From the Cross Jesus forgives His executioners, entrusts Mary to us, and breathes forth His Spirit.',
      },
    ],
  },
  glorious: {
    key: 'glorious',
    name: 'Glorious Mysteries',
    daysLabel: 'Wednesdays & Sundays',
    description: 'Rejoicing in the Resurrection, the gift of the Spirit, and Mary’s heavenly crown.',
    decades: [
      {
        number: 1,
        title: 'The Resurrection',
        fruit: 'Lively Faith',
        scriptureRef: 'Luke 24:1-12',
        meditation: 'At dawn on the first day of the week, the stone is rolled away and Christ rises victorious over death.',
      },
      {
        number: 2,
        title: 'The Ascension',
        fruit: 'Christian Hope',
        scriptureRef: 'Acts 1:6-11',
        meditation: 'Jesus ascends to the Father’s glory, promising to remain with His Church until the end of the age.',
      },
      {
        number: 3,
        title: 'The Descent of the Holy Spirit',
        fruit: 'Wisdom & Apostolic Zeal',
        scriptureRef: 'Acts 2:1-13',
        meditation: 'Praying with Mary in the Upper Room, the Apostles receive tongues of fire to proclaim charity to all nations.',
      },
      {
        number: 4,
        title: 'The Assumption of Mary',
        fruit: 'Grace of a Happy Death',
        scriptureRef: 'Apocalypse 12:1',
        meditation: 'The Immaculate Mother of God is assumed body and soul into celestial glory.',
      },
      {
        number: 5,
        title: 'The Coronation of Mary',
        fruit: 'Trust in Mary’s Intercession',
        scriptureRef: 'Apocalypse 12:1-6',
        meditation: 'Christ crowns His Mother as Queen of Heaven, Mother of Mercy and consolation of the Brothers of Charity.',
      },
    ],
  },
};

export interface RosaryStep {
  index: number;
  beadId: string;
  label: string;
  prayerName: string;
  prayerText: string;
  decadeNumber: number; // 0 = intro, 1..5 = decade, 6 = closing
  beadType: 'cross' | 'large' | 'small' | 'centerpiece' | 'closing';
  meditation?: DecadeMystery;
}

export function getRecommendedMysteryForDay(date = new Date()): MysterySetKey {
  const dow = date.getDay();
  if (dow === 1 || dow === 6) return 'joyful';
  if (dow === 2 || dow === 5) return 'sorrowful';
  if (dow === 4) return 'luminous';
  return 'glorious';
}

export function buildRosarySequence(
  mysteryKey: MysterySetKey,
  language: AppLanguage = 'en',
  translatedDecades?: DecadeMystery[],
): RosaryStep[] {
  const baseMystery = MYSTERY_SETS[mysteryKey];
  const decades =
    translatedDecades && translatedDecades.length === 5
      ? translatedDecades
      : baseMystery.decades;
  const p = getRosaryPrayers(language);
  const localizedMysteryName = p.mysteries[mysteryKey].name;

  const steps: RosaryStep[] = [];
  let idx = 0;

  // Introductory Cross & Creed
  steps.push({
    index: idx++,
    beadId: 'cross',
    label: p.crucifixLabel,
    prayerName: p.signOfCrossCreedTitle,
    prayerText: `${p.signOfCross}\n\n${p.creed}`,
    decadeNumber: 0,
    beadType: 'cross',
  });

  // Intro Our Father
  steps.push({
    index: idx++,
    beadId: 'intro-of',
    label: p.openingBeadLabel,
    prayerName: p.ourFatherPopeTitle,
    prayerText: p.ourFather,
    decadeNumber: 0,
    beadType: 'large',
  });

  // 3 Intro Hail Marys
  for (let i = 0; i < 3; i++) {
    steps.push({
      index: idx++,
      beadId: `intro-hm-${i + 1}`,
      label: `${p.virtueBeadLabel} ${i + 1}/3`,
      prayerName: `${p.hailMaryVirtueTitle} (${p.virtues[i]})`,
      prayerText: p.hailMary,
      decadeNumber: 0,
      beadType: 'small',
    });
  }

  // Intro Glory Be
  steps.push({
    index: idx++,
    beadId: 'centerpiece',
    label: p.centerpieceLabel,
    prayerName: p.gloryBeFirstTitle,
    prayerText: `${p.gloryBe}\n\n1. ${localizedMysteryName}: ${decades[0].title}\n${p.fruitLabel}: ${decades[0].fruit}`,
    decadeNumber: 0,
    beadType: 'centerpiece',
    meditation: decades[0],
  });

  // 5 Decades
  for (let d = 0; d < 5; d++) {
    const dec = decades[d];
    steps.push({
      index: idx++,
      beadId: `d${d + 1}-of`,
      label: `${p.decadeLabel} ${d + 1} · ${p.ourFatherShort}`,
      prayerName: `${p.decadeLabel} ${d + 1}: ${dec.title} — ${p.ourFatherTitle}`,
      prayerText: p.ourFather,
      decadeNumber: d + 1,
      beadType: 'large',
      meditation: dec,
    });

    for (let h = 1; h <= 10; h++) {
      steps.push({
        index: idx++,
        beadId: `d${d + 1}-hm-${h}`,
        label: `${p.decadeLabel} ${d + 1} · ${p.beadLabel} ${h}/10`,
        prayerName: `${p.hailMaryDecadeTitle} (${h}/10) — ${dec.title}`,
        prayerText: p.hailMary,
        decadeNumber: d + 1,
        beadType: 'small',
        meditation: dec,
      });
    }

    steps.push({
      index: idx++,
      beadId: `d${d + 1}-glory`,
      label: `${p.decadeLabel} ${d + 1} · ${p.doxologyLabel}`,
      prayerName: `${p.gloryBeFatimaTitle} (${p.decadeLabel} ${d + 1})`,
      prayerText: `${p.gloryBe}\n\n${p.fatima}`,
      decadeNumber: d + 1,
      beadType: 'centerpiece',
      meditation: dec,
    });
  }

  // Closing Hail Holy Queen + Prayer
  steps.push({
    index: idx++,
    beadId: 'closing',
    label: p.closingMeditationLabel,
    prayerName: p.closingTitle,
    prayerText: `${p.hailHolyQueen}\n\n${p.closingPrayer}\n\n${p.signOfCross}`,
    decadeNumber: 6,
    beadType: 'closing',
  });

  return steps;
}
