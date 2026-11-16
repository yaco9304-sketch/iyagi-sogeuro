"""Register the corrected Hydrogen catalog without changing its reported reading scope."""
import hashlib
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
SOURCE = ROOT / 'output/development/literary-reception-competence-hydrogen-2026-11-16'
CENTRAL = ROOT / 'output/references'
DATE = '2026-11-17'
MARKER = '## 2026-11-17 Hydrogen 문학 수용 능력 조사 등록'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_level(item):
    if item['id'] in {'CHOI-2009', 'KIMJW-2009', 'YEOMCG-2009'}:
        return 'metadata'
    if item['id'] in {'CURR-2022-KOR', 'FREDERKING-2012', 'WITTE-2012',
                       'DODOU-2026', 'DERA-2024', 'VANDERPOL-2012',
                       'IORDANAKI-2021', 'LEWIS-2010'}:
        return 'relevant_fulltext_sections'
    return 'abstract'


def main():
    source_path = SOURCE / 'references.json'
    source = json.loads(source_path.read_text())
    items = source['references']
    chunks = [part.strip() for part in re.split(r'(?m)(?=^@\w+\{)',
               (SOURCE / 'references.bib').read_text()) if part.strip()]
    assert len(items) == len(chunks) == 22
    assert len({item['id'] for item in items}) == len(items)
    library_path = CENTRAL / 'library.json'
    library = json.loads(library_path.read_text())
    records = library['records']
    bib_path = CENTRAL / 'references.bib'
    bib = bib_path.read_text()
    bibliography_path = CENTRAL / '참고문헌.md'
    bibliography = bibliography_path.read_text()
    additions = []
    rows = []
    registration = []

    for item, chunk in zip(items, chunks):
        head = re.match(r'@(\w+)\{([^,]+),', chunk)
        assert head, item['id']
        kind, citekey = head.groups()
        fields = dict(re.findall(r'^\s+(\w+)\s*=\s*\{(.*)\},?\s*$', chunk, re.M))
        assert str(item['year']) == fields.get('year'), item['id']
        evidence = item['evidence_paths']
        assert evidence and all((ROOT / path).is_file() for path in evidence), item['id']
        doi = fields.get('doi')
        url = item['url_or_doi']
        urls = ([url] if url.startswith(('https://', 'http://')) else [])
        if doi and f'https://doi.org/{doi}' not in urls:
            urls.append(f'https://doi.org/{doi}')
        if fields.get('url') and fields['url'] not in urls:
            urls.append(fields['url'])
        eric = re.search(r'\b(E[DJ]\d+)\b', url)
        if eric:
            urls.append(f'https://eric.ed.gov/?id={eric[1]}')
        candidates = [record for record in records if (
            (doi and (record.get('doi') or '').casefold() == doi.casefold()) or
            any(link in record.get('urls', []) for link in urls) or
            record.get('title', '').casefold() == item['title'].casefold())]
        if item['id'] == 'CURR-2022-KOR':
            candidates = [record for record in records if record['id'] == 'E1']
        assert len(candidates) <= 1, (item['id'], candidates)
        identifier = candidates[0]['id'] if candidates else f'LIT-RECEPTION-{item["id"]}-20261116'
        history = {
            'accessed_on': item['accessed_on'],
            'read_by': 'Antigravity Gemini 4 Hydrogen High',
            'read_level': read_level(item),
            'read_scope': item['read_scope'],
            'design_use': item['design_use'],
            'limitations': item['limitations'],
            'source_record': str(source_path.relative_to(ROOT)) + '#' + item['id'],
            'evidence_paths': evidence,
            'main_review': '메인의 전편 재독이 아니다. 조사 보고서와 일부 보관 원문·서지를 대조했다.'
        }
        if candidates:
            record = candidates[0]
            if record.get('source_record') != history['source_record']:
                histories = record.setdefault('subsequent_reads', [])
                if not any(h.get('source_record') == history['source_record'] for h in histories):
                    histories.append(history)
            citekey = record.get('citekey') or citekey
            operation = 'add' if identifier.startswith('LIT-RECEPTION-') else 'reuse'
        else:
            assert not any(record.get('citekey') == citekey for record in records), citekey
            record = {
                'id': identifier,
                'category': 'dissertation' if kind == 'phdthesis' else 'book' if kind == 'book' else 'paper',
                'citekey': citekey,
                'authors': item['author'].split('; '),
                'year': item['year'],
                'title': item['title'],
                'journal': fields.get('journal'),
                'volume': fields.get('volume'),
                'issue': fields.get('number'),
                'pages': fields.get('pages'),
                'doi': doi,
                'urls': list(dict.fromkeys(urls)),
                'bibliography': item['bibliography'],
                'accessed_on': item['accessed_on'],
                'read_by': history['read_by'],
                'read_level': history['read_level'],
                'read_scope': item['read_scope'],
                'study_design': item['evidence_type'],
                'design_use': item['design_use'],
                'application_status': '조사·설계 참조. 제품 적용 여부는 메인 판단 기록을 따른다. 학생 효과 미검증.',
                'limitations': item['limitations'],
                'rights': '조사용 원문 보관. 공개 열람을 재배포 허락으로 해석하지 않으며 개별 권리 미확인.',
                'evidence_paths': [str(source_path.relative_to(ROOT)), *evidence],
                'source_record': history['source_record'],
                'main_review': history['main_review']
            }
            records.append(record)
            assert not re.search(r'@\w+\{' + re.escape(citekey) + r',', bib), citekey
            note = 'AGY Gemini 4 Hydrogen 조사: ' + item['read_scope'] + '. 본 프로그램 효과 검증 아님.'
            if 'note' in fields:
                chunk = chunk.replace(fields['note'], fields['note'] + '; ' + note)
            else:
                chunk = chunk.rstrip()[:-1].rstrip().rstrip(',') + ',\n  note = {' + note + '}\n}'
            additions.append(chunk)
            operation = 'add'
        link = record.get('urls', [])
        citation = item['bibliography'] + (f' [출처]({link[0]})' if link else '')
        rows.append(f'### {identifier} · {citekey}\n\n{citation}\n\n'
                    f'- 열람자: AGY Gemini 4 Hydrogen High. {item["read_scope"]}\n'
                    f'- 활용: {item["design_use"]}\n'
                    f'- 한계: {item["limitations"]}\n')
        registration.append({'source_id': item['id'], 'library_id': identifier,
                             'citekey': citekey, 'operation': operation,
                             'read_level': history['read_level']})

    if MARKER not in bibliography:
        bibliography += '\n' + MARKER + '\n\n원조사자의 열람 범위를 유지했다. 메인이 모든 논문을 전편 재독한 기록이 아니다. '
        bibliography += '[정정과 적용 판단](../development/literary-reception-integration-2026-11-16/decision.md).\n\n'
        bibliography += '\n'.join(rows)
    if additions:
        bib += '\n% Corrected AGY Hydrogen catalog, registered 2026-11-17.\n\n' + '\n\n'.join(additions) + '\n'
    for catalog in library['archived_catalogs']:
        if catalog.get('path') == str((HERE / 'decision.md').relative_to(ROOT)):
            catalog['status'] = '원조사자 정정본 수신. 수용 능력 조사 22건을 중앙 등록: 기존 교육과정 재사용1건·신규21건. 소통 조사 원기록 연결은 유지한다.'
    library['updated_at'] = DATE
    assert len({record['id'] for record in records}) == len(records)
    keys = re.findall(r'@\w+\{([^,]+),', bib)
    assert len(keys) == len(set(keys)), 'duplicate BibTeX key'
    for row in registration:
        assert row['citekey'] in keys, row
    library_path.write_text(json.dumps(library, ensure_ascii=False, indent=2) + '\n')
    bib_path.write_text(bib)
    bibliography_path.write_text(bibliography)
    result = {
        'registered_on': DATE,
        'source_sha256': digest(source_path),
        'source_bib_sha256': digest(SOURCE / 'references.bib'),
        'records': registration,
        'evidence_files_exist': True,
        'unique_library_ids_and_bib_keys': True,
        'product_code_changed_by_registration': False
    }
    (HERE / 'central-registration.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'mapped': len(registration), 'added_this_run': len(additions),
                      'total_library_records': len(records)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
