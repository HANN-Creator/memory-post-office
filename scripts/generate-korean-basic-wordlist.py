"""Build the offline headword list used by the word-chain activities.

Source: National Institute of Korean Language Korean Basic Dictionary XML,
mirrored at https://github.com/spellcheck-ko/korean-dict-nikl
The data is CC BY-SA 2.0 KR; see licenses/korean-basic-dictionary.md.
"""

import json
import html
import re
import unicodedata
import urllib.request
from collections import defaultdict
from pathlib import Path


COMMIT = "42c0d01889f34536e9cf94fe57f62bd2055b1bde"
BASE_URL = f"https://raw.githubusercontent.com/spellcheck-ko/korean-dict-nikl/{COMMIT}/krdict"
DESTINATION = Path(__file__).resolve().parents[1] / "src/data/koreanBasicWords.json"
HANGUL_WORD = re.compile(r"[가-힣]{2,}")
WRITTEN_FORM = re.compile(r'<feat att="writtenForm" val="([^"]*)"')


def headwords(url: str):
    request = urllib.request.Request(url, headers={"User-Agent": "memory-post-office-wordlist-builder"})
    with urllib.request.urlopen(request, timeout=120) as response:
        in_lemma = False
        for raw_line in response:
            line = raw_line.decode("utf-8", errors="replace")
            if "<Lemma>" in line:
                in_lemma = True
            if in_lemma:
                found = WRITTEN_FORM.search(line)
                if found:
                    word = unicodedata.normalize("NFC", html.unescape(found.group(1)))
                    if HANGUL_WORD.fullmatch(word):
                        yield word
            if "</Lemma>" in line:
                in_lemma = False


def main():
    words = set()
    for number in range(1, 12):
        url = f"{BASE_URL}/{number:03}.xml"
        words.update(headwords(url))
        print(f"{number:03}.xml: {len(words)} unique headwords", flush=True)
    buckets = defaultdict(list)
    for word in sorted(words):
        buckets[word[0]].append(word)
    DESTINATION.write_text(
        json.dumps({first: ",".join(items) for first, items in sorted(buckets.items())}, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )
    print(f"Saved {len(words)} headwords in {len(buckets)} buckets to {DESTINATION}")


if __name__ == "__main__":
    main()
