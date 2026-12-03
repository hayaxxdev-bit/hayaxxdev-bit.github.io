import { readFile, writeFile } from 'node:fs/promises';
import { z } from 'zod';
import { OverrideSchema, ProjectSchema, RepoSchema, type Project } from '../src/data/schema';

const OWNER = 'hayaxxdev-bit';
const OUTPUT = 'src/data/projects.generated.json';
const token = process.env.GITHUB_TOKEN

async function fetchRepos() {
  const res = await fetch(
    `https://api.github.com/users/${OWNER}/repos?per_page=100&sort=pushed`,
    {
      headers: {
        Accept: 'application/vnd.github+json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    },
  );

  if (!res.ok) throw new Error(`GitHub API membalas ${res.status}`);

  return z.array(RepoSchema).parse(await res.json());
}

async function loadOverride(id: string) {
  try {
    const raw = await readFile(`content/projects/${id}.json`, 'utf8');
    return OverrideSchema.parse(JSON.parse(raw));
  } catch (error: unknown) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return {};
    // Override rusak = build gagal, bukan diam-diam diabaikan.
    throw error;
  }
}

function fromTopics(topics: readonly string[]) {
  const pick = (prefix: string) =>
    topics.find((t) => t.startsWith(prefix))?.slice(prefix.length);

  return { type: pick('type-') ?? 'app', fandom: pick('fandom-') };
}

const repos = (await fetchRepos()).filter(
  (r) => r.topics.includes('portfolio') && !r.archived && !r.fork,
);

const projects: Project[] = [];

for (const repo of repos) {
  const id = repo.name.toLowerCase();
  const { type, fandom } = fromTopics(repo.topics);
  const override = await loadOverride(id);

  projects.push(
    ProjectSchema.parse({
      id,
      title: repo.name,
      description: repo.description ?? '',
      type,
      fandom,
      repoUrl: repo.html_url,
      liveUrl: repo.homepage ?? undefined,
      updatedAt: new Date(repo.pushed_at).toISOString(),
      ...override, // override manual selalu menang
    }),
  );
}

projects.sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);

await writeFile(OUTPUT, `${JSON.stringify(projects, null, 2)}\n`);
console.log(`${projects.length} project disinkronkan ke ${OUTPUT}`);