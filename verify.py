from server import *
import itertools,subprocess
from collections import Counter
xs=list(itertools.product([0,.5,1,1.5,2],repeat=4))
js=(root/'model.js').read_text()+(root/'app.js').read_text().split('function match(x)')[1].split('function quiz')[0].join(['function match(x)',''])
assert json.loads(subprocess.check_output(['node','-e',js+';console.log(JSON.stringify('+json.dumps(xs)+'.map(match)))']))==[match(x) for x in xs]
print('625/625 browser/server rankings agree')
def begin(i,t=1000):return handle('/begin',{'answers':[0,0,1,0]},str(i),str(i),t)['token']
def claim(i,k,t=1004):return handle('/claim',dict(choice=0,token=k),str(i),str(i),t)
k=begin(1)
assert 'error' in claim(2,k) and 'error' in claim(1,k,1001)
assert claim(1,k)['total']==1 and 'error' in claim(1,k)
assert claim(1,begin(1))['total']==1
for i in range(2,502):assert claim(i,begin(i))['total']==min(i,500)
assert 'error' in claim(9,begin(9),1700)
assert claim(1,begin(1,3000000),3000004)['total']==1
for i in range(30):begin(77,3000010)
assert 'error' in handle('/begin',{'answers':[1]*4},'77','77',3000011)
for x in [[],[True]*4,[3]*4,[.25]*4,'0121',None]:assert 'error' in handle('/begin',{'answers':x},'u','x',3000012)
print('Passed ownership, dwell, replay, daily cap, 500 cap, expiry, month reset, rate and schema')
