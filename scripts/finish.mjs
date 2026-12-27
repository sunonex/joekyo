// 書いた記事を仕上げてコミットする。push はしない。
//   npm run finish
// 対象は、content/post/ の中の新しい md と、変更した md。
import { execFileSync } from 'node:child_process';
import { existsSync, renameSync } from 'node:fs';
import { basename, join } from 'node:path';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const run = (command, ...args) => execFileSync(command, args, { stdio: 'inherit' });
// git status はリポジトリの先頭からの場所を返すので、このフォルダからの場所に直すために使う（例: site/joekyo.astro/）
const prefix = git('rev-parse', '--show-prefix').trim();
/** まだコミットしていないファイル。[状態, 場所] の並び */
const changes = () =>
  git('status', '--porcelain', '-z', '-uall', '--no-renames', '--', 'content/post', 'public/images')
    .split('\0')
    .filter(Boolean)
    .map((line) => [line.slice(0, 2), line.slice(3 + prefix.length)]);

// 新しい記事のファイル名に日付がなければ、今日（日本時間）の日付を付ける
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date());
for (const [status, file] of changes()) {
  if (status !== '??' || !file.startsWith('content/post/') || !file.endsWith('.md')) continue;
  const name = basename(file);
  if (/^\d{4}-\d{2}-\d{2}-/.test(name)) continue;
  const renamed = join('content/post', `${today}-${name}`);
  if (existsSync(renamed)) throw new Error(`同じ名前のファイルがある: ${renamed}`);
  renameSync(file, renamed);
  console.log(`ファイル名に日付を付けた: ${renamed}`);
}

const targets = changes();
if (!targets.length) {
  console.log('仕上げる記事がない');
  process.exit(0);
}

const posts = targets.filter(([status, file]) => !status.includes('D') && /^content\/post\/.*\.md$/.test(file)).map(([, file]) => file);
if (posts.length) {
  try {
    run('node', 'scripts/card.mjs', ...posts);
  } catch {
    // 取れなかった URL は普通のリンクになるので、そのまま進む（どの URL かは上に出ている）
  }
}

// ビルドか確認に失敗したら、ここで止まってコミットしない
try {
  execFileSync('npm', ['run', 'build'], { stdio: 'pipe' });
} catch (error) {
  // ビルドのログは長いので、失敗したときだけ出す
  process.stdout.write(error.stdout);
  process.stderr.write(error.stderr);
  process.exit(1);
}
run('npm', 'run', 'check', '--silent');

const files = changes().map(([, file]) => file);
git('add', '--', ...files);
git('commit', '-q', '-m', `記事を追加・更新する\n\n${files.map((file) => `- ${file}`).join('\n')}`, '--', ...files);
console.log(`コミットした（${files.length}ファイル）。push はしていない`);
