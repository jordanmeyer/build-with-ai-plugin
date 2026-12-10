"""Generate the two host catalogs and the Claude plugin manifest."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / 'plugins/build-with-ai'


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))


def catalogs():
    manifest = read_json(PLUGIN / 'plugin.json')
    name = manifest['name']
    ui = manifest['extensions']['com.openai']['interface']
    source = './' + PLUGIN.relative_to(ROOT).as_posix()
    marketplace = 'build-with-ai-plugin'
    entry = {'name': name, 'category': ui['category']}
    files = {
        '.agents/plugins/marketplace.json': {
            'name': marketplace,
            'interface': {'displayName': ui['displayName']},
            'plugins': [entry | {'source': {'source': 'local', 'path': source},
                                 'policy': {'installation': 'AVAILABLE', 'authentication': 'ON_INSTALL'}}],
        },
        '.claude-plugin/marketplace.json': {
            'name': marketplace, 'owner': manifest['author'],
            'metadata': {'description': manifest['description']},
            'plugins': [entry | {'source': source, 'description': ui['shortDescription']}],
        },
        f'{source}/.claude-plugin/plugin.json': {
            k: manifest[k] for k in ('name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords')
            if k in manifest
        },
    }
    return {path: json.dumps(data, indent=2, ensure_ascii=False) + '\n' for path, data in files.items()}


if __name__ == '__main__':
    for path, content in catalogs().items():
        target = ROOT / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding='utf-8')

