#!/usr/bin/env python3
"""Package/extract only Fullhouse's synthetic local demo; no third-party modules."""
import hashlib
import json
from pathlib import Path
import sys
from zipfile import ZipFile, ZIP_DEFLATED

PREFIX = 'Fullhouse-Subscriptions-v1/'
FILES = ('Iniciar Fullhouse.cmd', 'LEEME.txt', 'LICENSE-Stripe.txt', 'app.js',
         'commercial.css', 'demo-bootstrap.js', 'demo-config.js', 'demo.js',
         'index.html', 'legacy-fragment.js', 'logo.svg', 'payment.html', 'payment.js',
         'planner.html', 'serve.cjs', 'styles.css', 'subscription.css',
         'vendor/LICENCIA-Y-ATRIBUCION.txt', 'vendor/react.production.min.js',
         'vendor/react-dom.production.min.js')


def package(source, target):
    if target.exists():
        raise ValueError('Conservar el ZIP anterior; elige otro nombre.')
    actual = {p.relative_to(source).as_posix() for p in source.rglob('*') if p.is_file()}
    if actual != set(FILES) or any(p.is_symlink() for p in source.rglob('*')):
        raise ValueError('La carpeta no contiene exclusivamente la distribución pública esperada.')
    with ZipFile(target, 'x', ZIP_DEFLATED, compresslevel=9) as archive:
        for name in FILES:
            archive.write(source / name, PREFIX + name)
    return {'zipBytes': target.stat().st_size,
            'sha256': hashlib.sha256(target.read_bytes()).hexdigest()}


def extract(source, target):
    if target.exists():
        raise ValueError('Usa una carpeta nueva para conservar cualquier copia anterior.')
    if source.stat().st_size > 8 * 1024 * 1024:
        raise ValueError('ZIP fuera del tamaño esperado.')
    with ZipFile(source) as archive:
        expected = {PREFIX + name for name in FILES}
        if set(archive.namelist()) != expected or len(archive.infolist()) != len(FILES):
            raise ValueError('Archivos ajenos, duplicados o distribución incompleta.')
        if sum(i.file_size for i in archive.infolist()) > 16 * 1024 * 1024:
            raise ValueError('Distribución fuera del tamaño esperado.')
        target.mkdir(parents=True)
        # Explicit names rather than extracting arbitrary paths supplied by an archive.
        for name in FILES:
            dest = target / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(archive.read(PREFIX + name))
    return {'files': len(FILES)}


if __name__ == '__main__':
    args = sys.argv[1:]
    if len(args) == 3 and args[0] == '--extract':
        result = extract(Path(args[1]), Path(args[2]))
    elif len(args) == 2:
        result = package(Path(args[0]), Path(args[1]))
    else:
        raise SystemExit('Uso: package-subscription-demo.py CARPETA ZIP_NUEVO | --extract ZIP CARPETA_NUEVA')
    print(json.dumps(result))
