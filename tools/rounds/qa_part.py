import sys, asyncio; sys.path.insert(0,'qa'); sys.argv=['run.py']
import run
p=PART=__import__('os').environ['PART']
asyncio.run({'viewer':lambda:run.viewer_checks(),'menu':lambda:run.menu_checks(run.check),'shots':lambda:run.shots()}[p]())
bad=[r for r in run.results if not r[1]]; print(p,len(run.results),'checks',len(bad),'failed',bad[:5])
