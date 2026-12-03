import type { BofuriSkill } from "../../types/maple";

export const skills: readonly BofuriSkill[] = [
  {
    id: "skill-hydra-eater",
    slug: "hydra-eater",
    name: "Hydra Eater",
    aliases: ["Poison Dragon"],
    owners: ["char-maple"],
    skillType: "active",
    category: "Poison / Attack",
    acquisitionMethod: "Memakan boss Poison Dragon hingga tewas di dungeon Layer 1.",
    cooldownOrCost: "Mengonsumsi MP",
    summary:
      "Memanggil tiga kepala naga beracun berwarna ungu yang menyerang target dan memberikan efek racun mematikan.",
    verification: "verified",
    sources: [
      {
        medium: "anime",
        title: "BOFURI Season 1",
        locator: "Episode 1",
      },
      {
        medium: "light-novel",
        title: "BOFURI Vol. 1",
        locator: "Chapter 2",
      },
    ],
  },
];
