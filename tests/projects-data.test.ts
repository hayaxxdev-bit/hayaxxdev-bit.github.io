import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { ProjectSchema } from '../src/data/schema';

const raw: unknown = JSON.parse(readFileSync('src/data/projects.generated.json', 'utf8'));

describe('data project hasil sinkronisasi', () => {
  const projects = z.array(ProjectSchema).parse(raw);

  it('id unik', () => {
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length);
  });

  it('cover yang disebut benar-benar ada di public/', async () => {
    const { existsSync } = await import('node:fs');
    for (const p of projects) {
      if (p.cover) expect(existsSync(`public${p.cover}`), p.cover).toBe(true);
    }
  });
});