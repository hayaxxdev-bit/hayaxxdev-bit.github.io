import type { BofuriCharacter } from "../../types/maple";

export const characters: readonly BofuriCharacter[] = [
  {
    id: "char-maple",
    slug: "maple",
    name: "Maple",
    avatarName: "Maple",
    realName: "Kaede Honjou",
    aliases: ["Walking Fortress", "The Final Boss", "Demon Lord"],
    guildId: "guild-maple-tree",
    role: "Great Shielder (Pure VIT Tank)",
    primaryStats: ["VIT"],
    summonIds: ["mon-syrup"],
    status: "active",
    summary:
      "Pemain pemula di NewWorld Online yang mengalokasikan seluruh poin statusnya ke VIT karena takut merasa sakit, menghasilkan pertahanan absolut dan beragam skill tidak masuk akal.",
    trivia: [
      "Kecepatan berjalannya sangat lambat karena AGI bernilai 0.",
      "Mendapatkan sebagian besar skill terkuatnya secara tidak sengaja.",
    ],
    verification: "verified",
    sources: [
      {
        medium: "anime",
        title: "BOFURI: I Don't Want to Get Hurt, so I'll Max Out My Defense.",
        locator: "Season 1 Episode 1",
      },
    ],
  },
];