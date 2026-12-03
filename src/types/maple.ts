export type EntityId = string;

export type BofuriSourceMedium =
  | "anime"
  | "manga"
  | "light-novel"
  | "web-novel"
  | "official";

export type VerificationStatus =
  | "verified"
  | "partially-verified"
  | "unverified";

export type StatType = "HP" | "MP" | "STR" | "VIT" | "AGI" | "DEX" | "INT";

export interface SourceReference {
  readonly medium: BofuriSourceMedium;
  readonly title: string;
  readonly locator?: string; // Contoh: "Season 1 Episode 1", "Volume 2 Bab 4"
  readonly url?: string;
}

export interface ArchiveRecord {
  readonly id: EntityId;
  readonly slug: string; // Untuk URL yang ramah SEO (misal: "maple", "hydra-eater")
  readonly name: string;
  readonly aliases: readonly string[];
  readonly summary: string;
  readonly trivia?: readonly string[];
  readonly verification: VerificationStatus;
  readonly sources: readonly SourceReference[];
}

export interface BofuriCharacter extends ArchiveRecord {
  readonly avatarName: string;
  readonly realName?: string;
  readonly guildId?: EntityId;
  readonly role?: string; // Contoh: "Tank", "Swashbuckler", "Crafter", "Mage"
  readonly primaryStats?: readonly StatType[];
  readonly summonIds?: readonly EntityId[];
  readonly image?: string;
  readonly status: "active" | "npc" | "admin";
}

export interface BofuriSkill extends ArchiveRecord {
  readonly owners: readonly EntityId[];
  readonly skillType: "active" | "passive" | "transform" | "unique" | "combo";
  readonly category?: string; // Contoh: "Defense", "Poison", "Summon", "Buff"
  readonly acquisitionMethod?: string; // Cara mendapatkannya (sangat penting di BOFURI)
  readonly cooldownOrCost?: string; // Batasan penggunaan (misal: "Sekali sehari", "Mengonsumsi MP")
  readonly grantedByEquipmentId?: EntityId; // Jika skill berasal dari senjata/armor
}

export interface BofuriEquipment extends ArchiveRecord {
  readonly owners: readonly EntityId[];
  readonly crafterId?: EntityId; // Karakter yang membuat (misal: Iz)
  readonly category: "weapon" | "shield" | "armor" | "accessory" | "special";
  readonly tier?: "Normal" | "Rare" | "Unique" | "Growth-Type";
  readonly embeddedSkillIds?: readonly EntityId[]; // Skill bawaan equipment
  readonly specialEffect?: string;
  readonly image?: string;
}

export interface BofuriGuild extends ArchiveRecord {
  readonly leaderId: EntityId;
  readonly memberIds: readonly EntityId[];
  readonly guildHouseLocationId?: EntityId;
  readonly emblem?: string;
}

export interface BofuriMonster extends ArchiveRecord {
  readonly category: "normal" | "boss" | "hidden-boss" | "tamed-summon";
  readonly tamerId?: EntityId; // Jika monster dijinakkan (misal: Syrup, Oboro)
  readonly locationIds?: readonly EntityId[];
  readonly droppedItemOrSkillIds?: readonly EntityId[];
  readonly image?: string;
}

export interface BofuriLocation extends ArchiveRecord {
  readonly layer: number; // Layer 1, Layer 2, dst.
  readonly environment: string; // Contoh: "Hutan", "Gurun", "Kota Bawah Air"
  readonly notableMonsterIds?: readonly EntityId[];
  readonly image?: string;
}

export interface BofuriEvent extends ArchiveRecord {
  readonly eventNumber?: number; // Event ke-1, ke-2, ke-3, ke-4, dst.
  readonly eventType: "pvp" | "pve" | "guild-war" | "exploration";
  readonly objective: string;
  readonly notableParticipantIds?: readonly EntityId[];
  readonly rewards?: readonly string[];
}

export interface BofuriTimelineEntry extends ArchiveRecord {
  readonly order: number;
  readonly arc?: string;
  readonly relatedEventId?: EntityId;
  readonly involvedCharacterIds?: readonly EntityId[];
}

export interface BofuriGalleryEntry {
  readonly id: EntityId;
  readonly image: string;
  readonly alt: string;
  readonly caption?: string;
  readonly relatedEntityIds?: readonly EntityId[]; // Menghubungkan gambar ke karakter/skill tertentu
  readonly sources: readonly SourceReference[];
  readonly verification: VerificationStatus;
}

export interface BofuriArchiveData {
  readonly characters: readonly BofuriCharacter[];
  readonly skills: readonly BofuriSkill[];
  readonly equipment: readonly BofuriEquipment[];
  readonly guilds: readonly BofuriGuild[];
  readonly monsters: readonly BofuriMonster[];
  readonly locations: readonly BofuriLocation[];
  readonly events: readonly BofuriEvent[];
  readonly timeline: readonly BofuriTimelineEntry[];
  readonly gallery: readonly BofuriGalleryEntry[];
}