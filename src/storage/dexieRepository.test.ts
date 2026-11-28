import { describe, expect, it } from 'vitest';
import { DexieStorageRepository } from './dexieRepository';
import { createDefaultProgress } from './repository';

describe('StorageRepository (memory fallback in Node test environment)', () => {
  it('loads default progress, saves updates, exports and imports JSON cleanly', async () => {
    const repo = new DexieStorageRepository();
    const initial = await repo.loadProgress();
    expect(initial.xp).toBe(0);
    expect(initial.unlockedLevels).toEqual(['A0']);

    const modified = {
      ...createDefaultProgress(),
      xp: 120,
      settings: {
        ...createDefaultProgress().settings,
        userName: 'Sami',
      },
    };
    await repo.saveProgress(modified);
    const reloaded = await repo.loadProgress();
    expect(reloaded.xp).toBe(120);
    expect(reloaded.settings.userName).toBe('Sami');

    const exported = repo.exportJson(reloaded);
    const reset = await repo.resetProgress();
    expect(reset.xp).toBe(0);

    const imported = await repo.importJson(exported);
    expect(imported.xp).toBe(120);
    expect(imported.settings.userName).toBe('Sami');
  });

  it('rejects malformed JSON on import', async () => {
    const repo = new DexieStorageRepository();
    await expect(repo.importJson('{invalid-json')).rejects.toThrow(/JSON invalide/);
  });
});
