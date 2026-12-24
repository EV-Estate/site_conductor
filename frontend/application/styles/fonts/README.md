# Fonts

Two subset `.woff2` faces, loaded by [`./index.ts`](./index.ts) through
`next/font/local`. They are committed as real bytes (not LFS — see
[`.gitattributes`](./.gitattributes)) because `next build` reads them and the
production image builds hermetically under Nix.

## Why they are subset

The upstream variable TTFs are large, and `next/font` emits a
`<link rel=preload>` for _every_ `src` entry.

| Face         | Upstream `.ttf` | Subset `.woff2` |
| ------------ | --------------: | --------------: |
| Inter        |          854 KB |          239 KB |
| Inter Italic |          883 KB |          264 KB |
| **Total**    |    **1 737 KB** |      **503 KB** |

## Coverage

Latin-1, Latin Extended-A/B, combining marks, Vietnamese (`U+1EA0–1EF9` plus the
horned/barred letters — Quy Nhơn, Đà Nẵng and friends appear in copy), Greek,
punctuation, currency, letterlike, arrows, math operators, geometric shapes and
dingbats, and Cyrillic (`U+0400–04FF`) for the Russian locale.

The ranges are not guesswork: **the analytics dashboard is part of the
corpus.** It mounts in light DOM on `/analytics`, in our fonts, and sets financial
notation in Greek (`Δ`, `Σ`, `ρ`, `γ`) and marks rows with `✓` / `★`, none of which
appear anywhere in this repo's own sources (its copy lives in EV-Estate/analytics).
Re-scan the shipped bytes and that repo's sources, not just `app/`+`views/`, before
narrowing anything:

```sh
python - <<'PY'
import glob, collections
c = collections.Counter()
for p in glob.glob('public/**/*', recursive=True) + glob.glob('{app,views,features,entities,shared,application}/**/*', recursive=True):
    try: t = open(p, encoding='utf-8').read()
    except Exception: continue
    c.update(ch for ch in t if ord(ch) > 0x7F)
print(''.join(sorted(c)))
PY
```

`ℹ` is absent from Inter upstream but only ever goes to `console.log`.

Inter keeps its `opsz` axis: browsers apply `font-optical-sizing: auto` by
default, and it is doing real work on the large headlines.

## Regenerating

Upstream sources are the Google Fonts releases —
[Inter](https://github.com/googlefonts/inter/releases). Drop the two variable
TTFs in this folder, then:

```sh
pip install fonttools brotli

BASE='U+0000-00FF,U+0100-024F,U+0259,U+02B0-02FF,U+0300-036F,U+0370-03FF,U+1EA0-1EF9,U+2000-206F,U+2070-209F,U+20A0-20C0,U+2100-214F,U+2190-21FF,U+2200-22FF,U+25A0-25FF,U+2600-27BF,U+FEFF,U+FFFD'
FEAT='kern,liga,clig,calt,ccmp,locl,mark,mkmk,rlig,frac,numr,dnom,sups,subs,tnum,onum,lnum,pnum,case,salt,ss01,ss02,ss03'
sub() { python -m fontTools.subset "$1" --output-file="$2" --flavor=woff2 \
  --unicodes="$3" --layout-features="$FEAT" --name-IDs='*' --name-legacy \
  --notdef-outline --recalc-bounds --drop-tables+=DSIG; }

sub 'Inter-VariableFont_opsz,wght.ttf'        Inter-Variable.woff2        "$BASE,U+0400-04FF"
sub 'Inter-Italic-VariableFont_opsz,wght.ttf' Inter-Italic-Variable.woff2 "$BASE,U+0400-04FF"

rm -f *VariableFont*.ttf
```

Measure before widening `BASE`, and drop anything that only ever appears in source comments (the
box-drawing rules, for one).
