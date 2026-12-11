#!/usr/bin/env python3
"""Compare inventory IPA against every CMU pronunciation; differences need human review.

Usage: node tools/content-inventory.js > inventory.jsonl
       python3 tools/check-pronunciations.py cmudict.dict inventory.jsonl
"""
import collections
import hashlib
import json
import re
import sys

import ipa

dictionary, inventory = sys.argv[1:]
variants = collections.defaultdict(set)
with open(dictionary, encoding="utf-8") as source:
    for line in source:
        fields = line.split("#", 1)[0].split()
        if fields:
            word = re.sub(r"\(\d+\)$", "", fields[0])
            variants[word].add(ipa.convert(fields[1:]))
with open(inventory, encoding="utf-8") as source:
    words = [row for line in source if (row := json.loads(line))["kind"] == "word"]
missing, different = [], []
for entry in words:
    choices = variants.get(entry["en"])
    if not choices:
        missing.append(entry["en"])
    elif entry["ipa"] not in choices:
        different.append({"word": entry["en"], "meaning": entry["ko"],
                          "ipa": entry["ipa"], "cmu": sorted(choices)})
with open(dictionary, "rb") as source:
    digest = hashlib.sha256(source.read()).hexdigest()
print(json.dumps({"words": len(words), "cmu_sha256": digest,
                  "exact_matches": len(words) - len(missing) - len(different),
                  "missing": missing, "different": different}, ensure_ascii=False, indent=2))
