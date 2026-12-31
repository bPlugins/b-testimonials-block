// Builds languages/<name>.pot with EVERY translatable string, then points the JS string
// references at the build/ files that really contain them.
//
// Why: the built JS is minified, wp-cli cannot read strings out of it. The src/ files
// are readable, but WordPress never loads a src/ file. So we read src/ (and PHP) with
// wp-cli, then look inside the built files to see which of them uses each string, and
// write those "build/..." references. `wp i18n make-json` (or translate.wordpress.org)
// then produces the JSON for the right script, view scripts included.
//
// Usage: node scripts/make-pot.js <pot-name>      (run by npm run i18n-pot)
// The pot name is also the text domain.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const name = process.argv[2];
if (!name) {
	console.error('Usage: node scripts/make-pot.js <pot-name>');
	process.exit(1);
}

const root = path.resolve(__dirname, '..');
const pot = path.join(root, 'languages', name + '.pot');

// 1. Extract from source and PHP. build/ is skipped on purpose (minified).
const wp = process.platform === 'win32' ? 'wp.bat' : 'wp';
const res = spawnSync(
	wp,
	['i18n', 'make-pot', '.', pot, '--exclude=build,node_modules,vendor,tests,languages,bin,scripts'],
	{ cwd: root, stdio: 'inherit', shell: true }
);
if (res.status !== 0) {
	process.exit(res.status || 1);
}

// 2. The JS files that ship in build/ (skip icon libraries and licence files).
const built = [];
const walk = (dir) => {
	for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
		const p = path.join(dir, e.name);
		if (e.isDirectory()) {
			walk(p);
		} else if (e.name.endsWith('.js') && !/^bpl-icons-|\.min\.js$/.test(e.name)) {
			built.push(path.relative(root, p).split(path.sep).join('/'));
		}
	}
};
if (fs.existsSync(path.join(root, 'build'))) {
	walk(path.join(root, 'build'));
}

// 3. Strings each built file uses with this text domain: a literal right before ,"domain".
const BS = String.fromCharCode(92);
const unescapeJs = (s) => {
	let out = '';
	for (let i = 0; i < s.length; i++) {
		const c = s[i];
		if (c !== BS) {
			out += c;
			continue;
		}
		const n = s[++i];
		if (n === 'n') out += '\n';
		else if (n === 't') out += '\t';
		else if (n === 'u') {
			out += String.fromCharCode(parseInt(s.slice(i + 1, i + 5), 16));
			i += 4;
		} else out += n;
	}
	return out;
};
const needles = [',"' + name + '"', ",'" + name + "'", ', "' + name + '"', ", '" + name + "'"];
const usedBy = new Map(); // string -> Set(build file)
for (const f of built) {
	const s = fs.readFileSync(path.join(root, f), 'utf8');
	for (const needle of needles) {
		let i = -1;
		while ((i = s.indexOf(needle, i + 1)) !== -1) {
			const end = i - 1;
			const q = s[end];
			if (q !== '"' && q !== "'" && q !== '`') continue;
			let start = end - 1;
			while (start >= 0) {
				if (s[start] === q) {
					let bs = 0;
					for (let k = start - 1; s[k] === BS; k--) bs++;
					if (bs % 2 === 0) break;
				}
				start--;
			}
			if (start < 0 || end - start > 1500) continue;
			const text = unescapeJs(s.slice(start + 1, end));
			if (!usedBy.has(text)) usedBy.set(text, new Set());
			usedBy.get(text).add(f);
		}
	}
}

// 4. Rewrite each entry's "#: src/..." references.
const unescapePo = (lines) => {
	const joined = lines.map((l) => l.replace(/^"/, '').replace(/"$/, '')).join('');
	return unescapeJs(joined);
};
const entries = fs.readFileSync(pot, 'utf8').split(/\r?\n\r?\n/);
let matched = 0;
let fallback = 0;
const out = entries.map((entry) => {
	const lines = entry.split(/\r?\n/);
	const idAt = lines.findIndex((l) => l.startsWith('msgid '));
	if (idAt < 0) return entry;
	const idLines = [lines[idAt].replace(/^msgid /, '')];
	for (let j = idAt + 1; j < lines.length && lines[j].startsWith('"'); j++) idLines.push(lines[j]);
	const text = unescapePo(idLines);
	// A JS/TS source reference: anything that is not under build/ (src/, dashboard/, ...).
	const isJsSrc = (r) => /\.(jsx?|tsx?)(:\d+)?$/.test(r) && !/^build\//.test(r);
	const isSrcRef = (l) => l.startsWith('#: ') && l.slice(3).split(' ').some(isJsSrc);
	if (!lines.some(isSrcRef)) return entry;

	const files = usedBy.get(text);
	const kept = [];
	for (const l of lines) {
		if (!l.startsWith('#: ')) {
			kept.push(l);
			continue;
		}
		// keep PHP and other references, drop src ones
		const refs = l.slice(3).split(' ').filter((r) => !isJsSrc(r));
		if (refs.length) kept.push('#: ' + refs.join(' '));
	}
	if (files && files.size) {
		matched++;
		const at = kept.findIndex((l) => !l.startsWith('#'));
		kept.splice(at < 0 ? kept.length : at, 0, '#: ' + [...files].join(' '));
	} else {
		fallback++;
	}
	return kept.join('\n');
});

// 5. The shared components (bpl-tools) are only in the built files, not in src/. Their
// strings get this text domain in the build, so they are read from there.
const known = new Set();
for (const entry of out) {
	const lines = entry.split(/\r?\n/);
	const idAt = lines.findIndex((l) => l.startsWith('msgid '));
	if (idAt < 0) continue;
	const idLines = [lines[idAt].replace(/^msgid /, '')];
	for (let j = idAt + 1; j < lines.length && lines[j].startsWith('"'); j++) idLines.push(lines[j]);
	known.add(unescapePo(idLines));
}
const LITERAL = '("(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\'|`(?:[^`\\\\$]|\\\\.)*`)';
const DOMAIN = ',\\s*["\']' + name + '["\']';
const single = new RegExp('\\b__\\)?\\(' + LITERAL + DOMAIN, 'g');
const plural = new RegExp('\\b_n\\)?\\(' + LITERAL + ',' + LITERAL + ',[^"\'`]{1,80}?' + DOMAIN, 'g');
const more = new Map(); // string -> { plural, files }
for (const f of built) {
	const s = fs.readFileSync(path.join(root, f), 'utf8');
	for (const re of [single, plural]) {
		for (const m of s.matchAll(re)) {
			const text = unescapeJs(m[1].slice(1, -1));
			if (!text || known.has(text)) continue;
			if (!more.has(text)) more.set(text, { plural: re === plural ? unescapeJs(m[2].slice(1, -1)) : '', files: new Set() });
			more.get(text).files.add(f);
		}
	}
}
const quotePo = (s) => '"' + s.split(BS).join(BS + BS).replace(/"/g, BS + '"').replace(/\n/g, BS + 'n').replace(/\t/g, BS + 't') + '"';
const added = [...more].map(([text, { plural: many, files }]) => {
	const lines = ['#: ' + [...files].join(' ')];
	if (/%(\d\$)?[sd]/.test(text)) lines.push('#, js-format');
	lines.push('msgid ' + quotePo(text));
	return lines.concat(many ? ['msgid_plural ' + quotePo(many), 'msgstr[0] ""', 'msgstr[1] ""'] : ['msgstr ""']).join('\n');
});

fs.writeFileSync(pot, [out.join('\n\n').trimEnd(), ...added].join('\n\n') + '\n');
console.log('make-pot.js: ' + added.length + ' strings of the shared components added');
console.log('make-pot.js: ' + matched + ' strings tied to build files, ' + fallback + ' without a build reference');
