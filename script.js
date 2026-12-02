// Lowercase letters in alphabet order. transliterate() derives the uppercase forms.
const rules = {
  а: 'a', б: 'b', в: 'v', г: 'q', ґ: 'g', д: 'd', е: 'e', є: 'je', ж: 'x', з: 'z', и: 'y',
  і: 'i', ї: 'ji', й: 'j', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's',
  т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'tc', ш: 'c', щ: 'ctc', ь: 'j', ю: 'ju', я: 'ja'
};

const input = document.getElementById('input');
const output = document.getElementById('output');
const charCount = document.getElementById('charCount');
const copyBtn = document.getElementById('copyBtn');
const clearBtn = document.getElementById('clearBtn');
const rulesBtn = document.getElementById('rulesBtn');
const rulesModal = document.getElementById('rulesModal');

const isUpper = (ch) => ch !== undefined && ch !== ch.toLowerCase();
const isLower = (ch) => ch !== undefined && ch !== ch.toUpperCase();

function transliterate(text) {
  // NFC joins a letter and its combining mark (и + breve) into one letter (й).
  const chars = [...text.normalize('NFC')];
  return chars.map((ch, i) => {
    const latin = rules[ch.toLowerCase()];
    if (!latin) return ch;
    if (!isUpper(ch)) return latin;
    // "ЩО" gives "CTCO", "Що" gives "Ctco".
    const next = chars[i + 1];
    const allCaps = isUpper(next) || (isUpper(chars[i - 1]) && !isLower(next));
    return allCaps ? latin.toUpperCase() : latin[0].toUpperCase() + latin.slice(1);
  }).join('');
}

const segmenter = new Intl.Segmenter();
const plural = new Intl.PluralRules('uk');
const countWords = { one: 'символ', few: 'символи', many: 'символів' };

function update() {
  output.value = transliterate(input.value);
  copyBtn.disabled = !output.value;
  const count = [...segmenter.segment(input.value)].length;
  charCount.textContent = `${count} ${countWords[plural.select(count)]}`;
}

input.addEventListener('input', update);
update();

clearBtn.addEventListener('click', () => {
  input.value = '';
  update();
  input.focus();
});

let copyTimer;
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(output.value);
  } catch {
    // The Clipboard API is not available on plain http pages.
    output.select();
    if (!document.execCommand('copy')) return;
  }
  copyBtn.textContent = '✓ Скопійовано';
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { copyBtn.textContent = 'Копіювати'; }, 1600);
});

document.getElementById('rulesGrid').innerHTML = Object.entries(rules)
  .map(([letter, latin]) => `<div class="rule"><b>${letter.toUpperCase()} ${letter}</b>${latin}</div>`)
  .join('');

rulesBtn.addEventListener('click', () => rulesModal.showModal());
// A click on the backdrop targets the dialog element itself.
rulesModal.addEventListener('click', (e) => {
  if (e.target === rulesModal) rulesModal.close();
});
