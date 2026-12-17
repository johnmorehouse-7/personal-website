"""Run from repo root with the directory containing EPA workbooks as first argument.
caps.xlsx: https://www.epa.gov/system/files/other-files/2026-09/national_tier1_caps_04sep2026.xlsx
{key}.xlsx: https://www.epa.gov/system/files/documents/2026-06/{key}_national_trends_2025.xlsx
"""
import json
import sys
from pathlib import Path
import openpyxl

def rows(file, name):
    workbook = openpyxl.load_workbook(Path(sys.argv[1]) / (file + '.xlsx'),
                                     read_only=True, data_only=True)
    sheet = next(s for s in workbook if s.title.startswith(name))
    sheet.reset_dimensions()
    return [r for r in sheet.values if r]

years = range(1990, 2026)
inventory = []
for key in ['SO2','NOX','CO','PM10Primary','PM25Primary']:
    sheet = rows('caps',key)
    heading = next(r for r in sheet if r[0]=='Source Category')
    label = 'Total without miscellaneous' if key.startswith('PM') else 'Total'
    total = next(r for r in sheet if r[0]==label)
    inventory.append([round(total[heading.index(y)],3) for y in years])
monitors = []
for key in ['so2','no2','co','pm10','ozone']:
    sheet = rows(key,'All Sites')
    column = sheet[0].index('Median')
    median = {r[0]:r[column] for r in sheet[1:]}
    monitors.append([median[y] for y in years])
Path('assets/air/trends.json').write_text(json.dumps([inventory,monitors])+'\n')
