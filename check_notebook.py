"""Run the saved notebook with fresh globals and verify all reported numbers."""
import json,os,contextlib,io,tempfile
from pathlib import Path
base=Path.cwd()
book=json.loads((base/'If_I_Were_Your_Cat_V2.ipynb').read_text())
ns={}
with tempfile.TemporaryDirectory(dir=base) as tmp:
    os.chdir(tmp)
    for cell in book['cells']:
        if cell['cell_type']!='code':continue
        output=io.StringIO()
        with contextlib.redirect_stdout(output):
            exec(''.join(cell['source']),ns)
        assert output.getvalue()==''.join(cell['outputs'][0]['text'])
    assert Path('model.js').read_bytes()==(base/'web/model.js').read_bytes()
    assert len(set(ns['hold']) & set(ns['profiles']))==0
    assert len(ns['pred'])==544
    os.chdir(base)
print('Notebook output, model export and disjoint profiles verified')
