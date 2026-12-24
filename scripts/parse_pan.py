"""Build data/pan-hhp-2024.json from the official PAN International HHP list PDF.

Usage, from the project folder: python3 -I scripts/parse_pan.py <retrieved_on> < pan.pdf

Needs pdfplumber. The main table (pages 26 to 47) must give 358 numbered rows with no gaps,
or the run stops and nothing is written.
"""
import io
import json
import re
import sys

import pdfplumber

OUTPUT = "data/pan-hhp-2024.json"
SOURCE_URL = "https://www.pan-uk.org/site/wp-content/uploads/PAN_HHP_List_2024.pdf"
LIST_URL = "https://www.pan-uk.org/site/wp-content/uploads/PAN_HHP_List_2024.pdf"
EDITION = "PAN International List of Highly Hazardous Pesticides, December 2024"
EXPECTED_ROWS = 358
CRITERIA = {
    5: "WHO class Ia",
    6: "WHO class Ia",
    7: "WHO class Ib",
    8: "WHO class Ib",
    9: "Fatal if inhaled (H330)",
    11: "Carcinogenic (US EPA)",
    12: "Carcinogenic (IARC)",
    13: "Known or presumed carcinogen (GHS 1A or 1B)",
    14: "Probably carcinogenic (IARC)",
    15: "Probable or likely carcinogen (US EPA)",
    16: "Mutagenic (GHS 1A or 1B)",
    17: "Toxic to reproduction (GHS 1A or 1B)",
    18: "Endocrine disruptor (EU)",
    19: "Suspected carcinogen and reproductive toxicant (GHS C2 and R2)",
    22: "Very bioaccumulative",
    23: "Very persistent in water, soil or sediment",
    24: "Very persistent in water, soil or sediment",
    25: "Very toxic to aquatic organisms",
    26: "Highly toxic to bees",
    28: "Listed by the Montreal Protocol",
    29: "Listed by the Rotterdam Convention (PIC)",
    31: "Listed by the Stockholm Convention (POP)",
}
# The "max = 1" column that closes each of the four groups. They add up to the printed sum.
TOTALS = (10, 21, 27, 32)
NOTES = {
    "X": "Certain formulations are listed by the Rotterdam Convention (PIC)",
    "CPIC": "Agreed as meeting the Rotterdam Convention criteria, not yet listed",
    "CPOP": "Agreed as meeting the Stockholm Convention criteria, not yet listed",
}
NO_MARK = "In PAN's table with no criterion marked"
# Rows whose printed name cannot be split by rule. Key: row number.
NAMES = {
    6: ["Acifluorfen, sodium", "Acifluorfen-sodium"],
    92: ["Cyhalothrin, gamma", "gamma-Cyhalothrin"],
    96: ["Cypermethrin, alpha", "alpha-Cypermethrin"],
    97: ["Cypermethrin, beta", "beta-Cypermethrin"],
    197: ["Hexachlorobenzene", "HCB"],
    199: ["Hexachlorocyclohexane", "HCH"],
}
# Table 3 members, by the row of their group. Paraffin oils all share one name.
GROUPS = {
    "Arsenic and its": 19,
    "Borax; Borate salts": 37,
    "DNOC and its salts": 126,
    "Glyphosate and its salts": 191,
    "Mercury and its compounds": 229,
    "Tributyltin compounds": 343,
    "Paraffin oils;": 258,
}
CONDITIONS = {258: "PAN lists oils containing > 3% Dimethylsulfoxid (DMSO)"}


def squash(text):
    """Collapse line breaks and runs of spaces."""
    return re.sub(r"\s+", " ", text or "").strip()


def names_of(row, printed):
    """Split a printed name into the separate names it lists."""
    if row in NAMES:
        return NAMES[row]
    text = re.sub(r"- (?=\w)", "-", printed)
    text = re.sub(r" ?> ?\d+ ?g/L", "", text)
    parts = re.split(r";\s*| / |,\s+(?=[A-Z])", text)
    names = [re.sub(r" ?\([a-z][^()]*\)| and its (?:salts|compounds)|\*+", "", part).strip() for part in parts]
    return list(dict.fromkeys(name for name in names if name))


def marked_columns(row, columns, marks):
    """Find which columns hold a printed 1, by position, because some marks sit across a cell border."""
    _, top, _, bottom = row.bbox
    found = set()
    for mark in marks:
        middle = (mark["top"] + mark["bottom"]) / 2
        centre = (mark["x0"] + mark["x1"]) / 2
        if top <= middle <= bottom:
            found |= {i for i, cell in enumerate(columns) if i > 4 and cell and cell[0] <= centre < cell[2]}
    return found


def group_members(pdf):
    """Read Table 3 (pages 23 to 25) as {group row: [member names]}."""
    members = {}
    current = None
    for page in pdf.pages[22:25]:
        for line in (page.extract_text() or "").split("\n"):
            group = next((row for start, row in GROUPS.items() if line.startswith(start)), None)
            if group:
                current = group
                members[current] = []
                continue
            printed, _, number = line.rpartition(" ")
            if current and printed and re.fullmatch(r"\d{2,7}-\d{2}-\d|unknown", number):
                # The PDF sets a stray space after some letters b, as in "Trib utyltin".
                name = re.sub(r"(?<=\w)b (?=[a-z])|\bb (?=[a-z])", "b", printed.strip())
                name = name.partition("(")[0].rstrip() if name.endswith(")") else name
                members[current] += [part.strip() for part in re.split(r";|, (?=methylarsonic)", name)]
    return members


def main():
    """Parse, check and write the list."""
    retrieved_on = sys.argv[1]
    rows = []
    with pdfplumber.open(io.BytesIO(sys.stdin.buffer.read())) as pdf:
        members = group_members(pdf)
        for page in pdf.pages[25:47]:
            marks = [word for word in page.extract_words() if word["text"] == "1"]
            for table in page.find_tables():
                columns = max((row.cells for row in table.rows), key=lambda cells: sum(cell is not None for cell in cells))
                for position, cells in zip(table.rows, table.extract()):
                    if len(cells) != 33 or not re.fullmatch(r"[1-9]\d*", squash(cells[0])):
                        continue
                    number = int(cells[0])
                    printed = squash(cells[2])
                    marked = marked_columns(position, columns, marks)
                    criteria = [label for index, label in CRITERIA.items() if index in marked]
                    note = squash(cells[30])
                    if note in NOTES:
                        criteria.append(NOTES[note])
                    if number in CONDITIONS:
                        criteria.append(CONDITIONS[number])
                    groups = sum(index in marked for index in TOTALS)
                    if groups != int(squash(cells[4]) or 0):
                        sys.exit(f"Row {number} adds up to {groups}, printed {cells[4]}. Nothing was written.")
                    rows.append({
                        "row": number,
                        "name": printed.rstrip("*"),
                        "names": names_of(number, printed),
                        "cas": squash(cells[1]) or None,
                        "criteria": list(dict.fromkeys(criteria)) or [NO_MARK],
                    })
    rows.sort(key=lambda row: row["row"])
    if [row["row"] for row in rows] != list(range(1, EXPECTED_ROWS + 1)):
        sys.exit(f"Expected rows 1 to {EXPECTED_ROWS}, read {len(rows)}. Nothing was written.")
    for row in rows:
        extra = members.get(row["row"], [])
        row["names"] = list(dict.fromkeys(row["names"] + extra))
        row.update(source_url=SOURCE_URL, edition=EDITION, retrieved_on=retrieved_on)
    with open(OUTPUT, "w", encoding="utf-8") as handle:
        handle.write('{"list_url":' + json.dumps(LIST_URL) + ',"rows":[\n')
        handle.write(",\n".join(json.dumps(row, ensure_ascii=False) for row in rows))
        handle.write("\n]}\n")
    print(f"{len(rows)} rows written")


if __name__ == "__main__":
    main()
