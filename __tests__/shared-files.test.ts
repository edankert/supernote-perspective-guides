/**
 * The shared panel files (FEAT-0009, TASK-0074). src/panels.ts and src/pixels.ts are byte copies of the files that
 * Composition Guides and Comic Panels share, so the three plugins pick panels by the same rules. The rules are in
 * supernote-plugins-common, docs/reference/REF-0012-Picking-A-Panel.md.
 *
 * (a) The hash of each copy is written here with the date it was copied, so CI fails when someone edits a copy in this repo.
 * (b) When a sibling repo is on this computer, each copy must be identical to the file there. CI has neither repo, so that
 *     part prints a line and skips.
 *
 * DELIBERATE_DIFFERENCES is empty. If a copy ever has to differ, name the file here with the reason, and write it in
 * FEAT-0009's "Shared picking code".
 */
import {createHash} from 'crypto';
import {existsSync, readFileSync} from 'fs';
import {join} from 'path';

/** Copied 2026-12-18 from supernote-composition-guides (and identical in supernote-comic-panels). */
const COPIED_ON = '2026-12-18';
const HASHES: Record<string, string> = {
  'panels.ts': '385f034f50ebbc94c493b603a62b1255f90b72146f7b7582a148829e7387c455',
  'pixels.ts': '9f53debb8486186102a197887d39ccfa7e20ac0260ce02db2e44e866fd744bb5',
};
const DELIBERATE_DIFFERENCES: {file: string; reason: string}[] = [];
const SIBLINGS = ['supernote-composition-guides', 'supernote-comic-panels'];

const sha = (buf: Buffer) => createHash('sha256').update(buf).digest('hex');
const here = (file: string) => join(__dirname, '..', 'src', file);

describe('the shared panel files', () => {
  for (const file of Object.keys(HASHES)) {
    it(`src/${file} is the copy made on ${COPIED_ON}`, () => {
      expect({file, sha256: sha(readFileSync(here(file)))}).toEqual({file, sha256: HASHES[file]});
    });
  }

  for (const repo of SIBLINGS) {
    const dir = join(__dirname, '..', '..', repo, 'src');
    if (!existsSync(dir)) {
      it(`is the same as ${repo} (skipped: the repo is not on this computer)`, () => {
        console.log(`shared-files: ${repo} is not next to this repo, so the copies were not compared with it.`);
      });
      continue;
    }
    for (const file of Object.keys(HASHES)) {
      const exception = DELIBERATE_DIFFERENCES.find(d => d.file === file);
      it(`src/${file} is identical to ${repo}/src/${file}`, () => {
        if (exception) {
          return;
        }
        const theirs = sha(readFileSync(join(dir, file)));
        expect({repo, file, same: theirs === sha(readFileSync(here(file)))}).toEqual({repo, file, same: true});
      });
    }
  }
});
