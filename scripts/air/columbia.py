"""Run from the repo root with a directory of EPA daily_42401_YEAR.zip files."""
import csv
import json
import sys
import zipfile
from datetime import date
from pathlib import Path


def daily_peaks(folder):
    start = date(2013, 1, 1)
    peaks = [None] * (date(2016, 1, 1) - start).days
    for year in range(2013, 2016):
        # https://aqs.epa.gov/aqsweb/airdata/daily_42401_2013.zip etc.
        with zipfile.ZipFile(folder / f'daily_42401_{year}.zip') as archive:
            with archive.open(archive.namelist()[0]) as stream:
                fields = next(csv.reader([next(stream).decode()]))
                site = (line.decode() for line in stream if line.startswith(b'"34","041","0007",'))
                for row in csv.DictReader(site, fieldnames=fields):
                    if row['Sample Duration'] != '1 HOUR' or row['Pollutant Standard'] != 'SO2 1-hour 2010':
                        continue
                    assert row['Units of Measure'] == 'Parts per billion'
                    day = date.fromisoformat(row['Date Local'])
                    index = (day - start).days
                    assert day.year == year and peaks[index] is None
                    peaks[index] = int(row['1st Max Value'])
    return peaks


if __name__ == '__main__':
    values = daily_peaks(Path(sys.argv[1]))
    assert sum(v is not None for v in values) == 1093
    Path('assets/air/columbia.json').write_text(json.dumps(values, separators=(',', ':')) + '\n')
