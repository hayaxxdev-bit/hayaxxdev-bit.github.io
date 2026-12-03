import { boolean, z } from "zod";

const slug = z.string().regex(/^[a-z0-9-]+$/);

const httpsUrl = z.url().startsWith("https://");

export const ProjectSchema = z.object({
  id: slug,
  title: z.string().min(1).max(80),
  description: z.string().max(200),
  type: z.enum(["app", "game", "library"]),
  fandom: slug.optional(),
  repoUrl: httpsUrl.startsWith("https://github.com/"),
  liveUrl: httpsUrl.optional(),
  cover: z.string().startsWith("/assets/").optional(),
  featured: z.boolean().default(false),
  order: z.number().int().default(100),
  updatedAt: z.iso.datetime(),
});

export const OverrideSchema = ProjectSchema.partial().omit({
  id: true,
  updatedAt: true,
});


export const RepoSchema = z.object({
    name: z.string(),
    description: z.string().nullable(),
    html_url: z.string(),
    homepage: z.string().nullable(),
    topics: z.array(z.string()),
    pushed_at: z.string(),
    archived: z.boolean(),
    fork: boolean(),
})

export type Project = z.infer<typeof ProjectSchema>