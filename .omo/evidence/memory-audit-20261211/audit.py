import json
import re
import subprocess
import urllib.request
from pathlib import Path

MEM = Path('/home/mark/.omo/memory/agents/omo-e4c5b6ac/repo')
results = []


def add(claim, ok, evidence):
    results.append((claim, ok, evidence))


def sh(cmd):
    return subprocess.run(cmd, shell=True, capture_output=True, text=True).stdout.strip()


props = json.loads(urllib.request.urlopen('http://127.0.0.1:11452/props', timeout=10).read())
n_ctx = props.get('default_generation_settings', {}).get('n_ctx')
slots = props.get('total_slots')
add('gsq n_ctx=262144', n_ctx == 262144, f'/props n_ctx={n_ctx}')
add('gsq total_slots=2', slots == 2, f'/props total_slots={slots}')

key = Path('/home/mark/.config/secrets/llama-factory.key').read_text().strip()
req = urllib.request.Request('http://127.0.0.1:8010/v1/models', headers={'Authorization': f'Bearer {key}'})
cat = json.loads(urllib.request.urlopen(req, timeout=10).read())
gsq = next((m for m in cat.get('data', []) if 'gsq' in m.get('id', '')), {})
add('swap context_window=262144', gsq.get('context_window') == 262144, f"context_window={gsq.get('context_window')}")
add('swap vision true', (gsq.get('capabilities') or {}).get('vision') is True, f"capabilities={gsq.get('capabilities')}")

bind = sh("ssh -o BatchMode=yes mark@nest \"ss -tlnp | grep 11550\"")
add('nest strata binds 0.0.0.0', '0.0.0.0:11550' in bind, bind.split()[3] if bind else 'no listener')

mcp = json.loads(Path('/home/mark/.omo/agent/mcp.json').read_text())
npx = [k for k, v in mcp['mcpServers'].items() if v.get('command') == 'npx']
missing = [k for k in npx if not (mcp['mcpServers'][k].get('env') or {}).get('npm_config_cache')]
add('all npx MCP servers have npm cache', not missing, f'{len(npx)} npx servers, missing={missing}')

omo = Path('/home/mark/.omo/omo.jsonc').read_text()
add('savant absent from fallback tails', 'subq-savant' not in omo.split('"fallback_models"')[1].split(']')[0] if '"fallback_models"' in omo else True,
    'checked first fallback block only' if 'subq-savant' in omo else 'no savant refs')

add('quick leads with beam (botspace)', '"quick": {' in omo and omo.split('"quick": {')[1][:200].find('beam-contributor') >= 0,
    omo.split('"quick": {')[1][:120].replace('\n', ' '))

lookat = json.loads(Path('/home/mark/.omo/agent/settings.json').read_text())['lookAt']['models']
add('lookAt leads with ember', 'muse-ember' in lookat[0], lookat[0])

for sha, repo in [('647dae50', '/home/mark/projects/fleet-control/bots-fleet'),
                  ('7dbe5f1c', '/home/mark/projects/fleet-control/bots-fleet'),
                  ('78452eb', '/home/mark/projects/omo-harness-config'),
                  ('ccc2ae1', '/home/mark/projects/omo-harness-config')]:
    ok = subprocess.run(['git', '-C', repo, 'cat-file', '-e', sha + '^{commit}']).returncode == 0
    add(f'commit {sha} exists', ok, repo)

add('om-harness validator passes', subprocess.run(
    ['python3', 'validate-omo-config.py'], cwd='/home/mark/projects/omo-harness-config',
    capture_output=True).returncode == 0, 'exit 0')

for claim, ok, ev in results:
    print(('VERIFIED ' if ok else 'FALSE    ') + claim + '  <- ' + str(ev)[:110])
print()
print('total', len(results), 'false', sum(1 for _, ok, _ in results if not ok))
