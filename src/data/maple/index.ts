import type { BofuriArchiveData } from "../../types/maple";

import {characters} from './characters'
import {skills} from './skills'



export const MAPLE_ARCHIVE = {
    characters,
    skills,
    equipment: [],
    guilds: [],
    monsters: [],
    locations: [],
    events: [],
    timeline: [],
    gallery: [],
} satisfies BofuriArchiveData