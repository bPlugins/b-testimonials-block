// Removes the translation JSON files WordPress will never load.
//
// `wp i18n make-json` writes one JSON per JS file named in the .pot. WordPress only
// loads the one whose source is a script the plugin really registers. A JSON is dead
// weight in the plugin zip when its source:
//   1. is not a file under build/ (a src/ file, or a file that no longer exists), or
//   2. is empty, or
//   3. is never named by the plugin's PHP or by a block.json (not enqueued anywhere).
// Run by `npm run i18n` after make-json.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'languages');

// Text of every PHP file and block.json the plugin ships (not src, not libs).
const SKIP = new Set(['node_modules', 'vendor', 'languages', 'src', 'freemius-lite', 'freemius', 'scripts', 'tools']);
const walk = (d, acc = []) => {
	for (const e of fs.readdirSync(d, { withFileTypes: true })) {
		if (SKIP.has(e.name)) continue;
		const p = path.join(d, e.name);
		if (e.isDirectory()) walk(p, acc);
		else if (/\.php$|block\.json$/.test(e.name)) acc.push(p);
	}
	return acc;
};
const code = walk(root)
	.map((f) => fs.readFileSync(f, 'utf8'))
	.join('\n');

// Is this build file named by the PHP, or by the block.json that sits beside it
// (or in a folder above it) with "file:./name" / "file:../name"?
const isRegistered = (source) => {
	const rel = source.replace(/^build\//, '');
	if (code.includes(rel)) return true;
	const name = path.basename(source);
	// Child block.json files point up at a shared script: "file:../view.js".
	if (code.includes('file:../' + name) && fs.existsSync(path.join(root, path.dirname(source)))) return true;
	let folder = path.dirname(source);
	while (folder && folder !== '.') {
		if (fs.existsSync(path.join(root, folder, 'block.json'))) {
			const bj = fs.readFileSync(path.join(root, folder, 'block.json'), 'utf8');
			const rel2 = path.relative(folder, source).split(path.sep).join('/');
			if (bj.includes('file:./' + rel2) || bj.includes('file:' + (rel2.startsWith('.') ? rel2 : './' + rel2))) return true;
			if (bj.includes('file:../' + name)) return true;
		}
		folder = path.dirname(folder);
	}
	return false;
};

let removed = 0;
for (const file of fs.readdirSync(dir)) {
	if (!file.endsWith('.json')) {
		continue;
	}

	let source = '';
	try {
		source = String(JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')).source || '');
	} catch (e) {
		continue; // not a translation file, leave it alone
	}

	const full = path.join(root, source);
	const shipped = source.startsWith('build/') && fs.existsSync(full) && fs.statSync(full).size > 0 && isRegistered(source);

	if (!shipped) {
		fs.unlinkSync(path.join(dir, file));
		removed++;
	}
}

// eslint-disable-next-line no-console
console.log(`i18n-clean: removed ${removed} translation file(s) that are never loaded.`);
