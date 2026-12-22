"""Refresh public, delayed ticker quotes during publication. No credentials required."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen
import json, sys, ssl

path=Path(sys.argv[1] if len(sys.argv)>1 else 'media/stock-quotes-27.json')
data=json.loads(path.read_text())
try:
 import certifi
 tls=ssl.create_default_context(cafile=certifi.where())
except ImportError:
 tls=ssl.create_default_context()
def update(item):
 try:
  request=Request(item['apiSource'],headers={'User-Agent':'Mozilla/5.0'})
  with urlopen(request,timeout=8,context=tls) as response: result=json.load(response)
  meta=result['chart']['result'][0]['meta'];price=meta.get('regularMarketPrice');stamp=meta.get('regularMarketTime')
  if not isinstance(price,(int,float)) or not isinstance(stamp,(int,float)):return item,False
  previous=meta.get('chartPreviousClose');change=meta.get('regularMarketChangePercent')
  if change is None and isinstance(previous,(int,float)) and previous:change=(price-previous)/previous*100
  return {**item,'price':price,'quoteTime':stamp,'changePercent':change,'currency':meta.get('currency',item.get('currency'))},True
 except Exception:return item,False

flat=[item for entries in data['countries'].values() for item in entries]
with ThreadPoolExecutor(max_workers=4) as pool: results=list(pool.map(update,flat))
values=iter(results);updated=0
for country,entries in data['countries'].items():
 new=[]
 for _ in entries:
  item,changed=next(values);new.append(item);updated+=changed
 data['countries'][country]=new
if updated:
 data['retrievedAt']=datetime.now(timezone.utc).isoformat();path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'updated':updated,'total':len(flat),'retainedLastVerified':len(flat)-updated}))
