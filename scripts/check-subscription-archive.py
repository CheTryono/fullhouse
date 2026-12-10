#!/usr/bin/env python3
"""Read-only archive/source comparison. Never imports or executes ZIP contents."""
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import stat
import sys
from zipfile import ZipFile
sys.dont_write_bytecode = True

spec = importlib.util.spec_from_file_location('package_demo', Path(__file__).with_name('package-subscription-demo.py'))
pack = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pack)


def source_labels(data):
    # esbuild's temporary module labels only: never normalize executable strings,
    # source content, arbitrary paths, or the distribution's origin.
    pattern = rb'(?m)^(// |  ")((?:\.\./)*tmp/fullhouse-subscriptions-build-)[A-Za-z0-9_-]+(/release/[a-z0-9.-]+)(?=\r?$|"\()'
    return re.sub(pattern, rb'\1\2TEMP\3', data)


def verify(archive, sources, expected):
    if not re.fullmatch('[a-f0-9]{64}', expected):
        raise ValueError('SHA-256 completo requerido.')
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    if digest != expected:
        raise ValueError('La huella del ZIP no coincide.')
    if {p.relative_to(sources).as_posix() for p in sources.rglob('*') if p.is_file()} != set(pack.FILES):
        raise ValueError('La compilación de referencia no tiene los veinte archivos esperados.')
    checked = []
    with ZipFile(archive) as z:
        if set(z.namelist()) != {pack.PREFIX + p for p in pack.FILES} or len(z.infolist()) != len(pack.FILES):
            raise ValueError('Distribución incompleta, duplicada o con archivo ajeno.')
        if sum(i.file_size for i in z.infolist()) > 16 * 1024 * 1024 or z.testzip():
            raise ValueError('Tamaño o CRC incompatibles.')
        for name in pack.FILES:
            i = z.getinfo(pack.PREFIX + name)
            if i.flag_bits & 1 or stat.S_IFMT(i.external_attr >> 16) not in (0, stat.S_IFREG):
                raise ValueError('Archivo cifrado o no regular.')
            p = sources / name
            if p.is_symlink():
                raise ValueError('Fuente simbólica no admitida.')
            raw, built = z.read(i), p.read_bytes()
            exact = raw == built
            labels_only = name == 'serve.cjs' and source_labels(raw) == source_labels(built)
            if not exact and not labels_only:
                raise ValueError('No corresponde a la fuente revisada: ' + name)
            checked.append({'file': name, 'exact': exact, 'temporaryModuleLabelsOnly': not exact and labels_only})
    return {'format': 'fullhouse-subscription-archive-inspection', 'archiveHash': digest,
            'files': checked, 'contentsExecuted': False, 'antivirusVerdict': 'not-performed'}


if __name__ == '__main__':
    if len(sys.argv) != 4:
        raise SystemExit('Uso: check-subscription-archive.py ZIP COMPILACION_REVISADA SHA256')
    try:
        print(json.dumps(verify(Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]), indent=2))
    except Exception as e:
        raise SystemExit(str(e))
