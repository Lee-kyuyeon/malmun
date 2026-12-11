#!/usr/bin/env python3
"""Flag potential US-English spelling issues in the content inventory; flags require human review."""
import collections, ctypes, ctypes.util, json, pathlib, re, subprocess, sys
root=pathlib.Path(__file__).resolve().parent.parent
libpath=ctypes.util.find_library('hunspell-1.7')
if not libpath: sys.exit('Hunspell shared library unavailable')
lib=ctypes.CDLL(libpath)
lib.Hunspell_create.argtypes=[ctypes.c_char_p,ctypes.c_char_p];lib.Hunspell_create.restype=ctypes.c_void_p
lib.Hunspell_spell.argtypes=[ctypes.c_void_p,ctypes.c_char_p];lib.Hunspell_spell.restype=ctypes.c_int
lib.Hunspell_destroy.argtypes=[ctypes.c_void_p]
h=lib.Hunspell_create(b'/usr/share/hunspell/en_US.aff',b'/usr/share/hunspell/en_US.dic')
if not h:sys.exit('US-English dictionary unavailable')
try:
    raw=subprocess.run(['node','tools/content-inventory.js'],cwd=root,check=True,capture_output=True,text=True).stdout
    flags=collections.defaultdict(list)
    for line in raw.splitlines():
        row=json.loads(line)
        for token in re.findall(r"[A-Za-z]+(?:['’][A-Za-z]+)*",row['en']):
            token=token.replace('’',"'");low=token.lower()
            if len(low)<2 or low in {'ll','ve','re','em'}:continue
            if not lib.Hunspell_spell(h,token.encode()) and not lib.Hunspell_spell(h,low.encode()):
                if len(flags[low])<5:flags[low].append({'id':row['id'],'text':row['en']})
    print(json.dumps({'dictionary':'US English Hunspell; unrecognized forms are candidates, not errors','candidates':dict(sorted(flags.items()))},ensure_ascii=False,indent=2))
finally:lib.Hunspell_destroy(h)
