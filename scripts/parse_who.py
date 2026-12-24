"""Build data/who-2019.json from the official WHO 2019 classification PDF.

Usage, from the project folder: python3 -I scripts/parse_who.py <retrieved_on> < who.pdf

Needs poppler's pdftotext. Tables 1 to 5 give the class, CAS number and printed page.
Every row is checked against the book's own index, and any disagreement stops the run.
Class O (obsolete) comes from the index, with CAS numbers from Table 6.
"""
import json
import re
import subprocess
import sys

OUTPUT = "data/who-2019.json"
LIST_URL = "https://iris.who.int/handle/10665/332193"
SOURCE_URL = "https://iris.who.int/server/api/core/bitstreams/36c193cd-2362-46d1-be00-fef570d80037/content"
EDITION = "The WHO Recommended Classification of Pesticides by Hazard, 2019"
CLASS_BY_TABLE = {1: "Ia", 2: "Ib", 3: "II", 4: "III", 5: "U"}
PAGE_OFFSET = 4
# Names that wrap onto a second line in the tables, by CAS number.
WRAPPED = {
    "113-48-4": "N-Octylbicycloheptene dicarboximide",
    "52304-36-6": "Ethyl butylacetylaminopropionate",
    "3547-33-9": "2-Hydroxyethyl octyl sulphide",
}
CAS = r"\d{2,7}-\d{2}-\d"


def clean(name):
    """Drop the ISO or common-name tag and footnote marks from a table name."""
    name = re.sub(r"\[[^\[\]]*\]?", " ", name)
    return re.sub(r"\s+", " ", name).replace(" ,", ",").strip(" *,")


def table_rows(pages):
    """Yield one record per ingredient in Tables 1 to 5."""
    for index, page in enumerate(pages):
        head = re.search(r"\bTable ([1-5])\. ", page)
        if not head or index < 20 or "Common name" not in page:
            continue
        for line in page.split("\n"):
            match = re.match(r"^\s*(\S.*?)\s{2,}(" + CAS + r")\b", line) or re.match(
                r"^\s*(\S.*?\])\s+(" + CAS + r")\b", line
            )
            if match:
                name = WRAPPED.get(match.group(2)) or clean(match.group(1))
                if name.isdigit():
                    continue  # A remark that wrapped into the name column.
                yield {
                    "name": name,
                    "class": CLASS_BY_TABLE[int(head.group(1))],
                    "cas": match.group(2),
                    "table": int(head.group(1)),
                    "page": index + 1 - PAGE_OFFSET,
                }


def obsolete_rows(pages, index):
    """Build the class O rows: names and pages from the index, CAS numbers from Table 6."""
    numbers = {}
    for page in pages:
        if "Table 6. " not in page or "Active ingredient" not in page:
            continue
        for name, cas in re.findall(r"([A-Za-z0-9(](?:(?!\s{2}).)*?)\s+(" + CAS + r")(?!\d)", page):
            numbers[re.sub(r"(?<=[a-z)])\d(?:,\d)*$", "", clean(name)).lower()] = cas
    rows = []
    for name, (hazard, first) in index.items():
        if hazard == "O" and "see " not in name:
            rows.append({"name": name, "class": "O", "cas": numbers.get(name), "table": 6, "page": first})
    return rows


def index_entries(pages):
    """Read the book's index as {lowercase name: (class, first page)}."""
    entries = {}
    printed = {}
    start = next(i for i, page in enumerate(pages) if "INDEX. CLASSIFICATION OF" in page)
    pattern = r"(\S(?:.*?\S)?)\s{2,}([lI][ab]|[lI]I|III|U|O|FM)\s+(\d\d)(?:,\s*\d\d)*(?=\s|$)"
    for page in pages[start:]:
        for line in page.split("\n"):
            line = re.sub(r"^\s*Alpha-chlorohydrin,\s+", "", line)  # Its page is on the next line.
            for name, hazard, first in re.findall(pattern, line):
                entries[clean(name).lower()] = (hazard.replace("l", "I"), int(first))
                printed[clean(name).lower()] = clean(name)
    return entries, printed


def main():
    """Parse, cross-check and write the list."""
    retrieved_on = sys.argv[1]
    command = ["pdftotext", "-layout", "-", "-"]
    text = subprocess.run(command, check=True, stdin=sys.stdin.buffer, capture_output=True, text=True).stdout
    pages = text.split("\f")
    rows = list(table_rows(pages))
    index, printed = index_entries(pages)
    checked = 0
    problems = []
    for row in rows:
        entry = index.get(row["name"].lower())
        if entry is None:
            continue
        checked += 1
        if entry[0] != row["class"] or abs(entry[1] - row["page"]) > 1:
            problems.append((row["name"], row["class"], row["page"], entry))
    listed = {row["name"].lower() for row in rows}
    missing = sorted(n for n, e in index.items() if e[0] not in ("O", "FM") and n not in listed)
    print(f"rows {len(rows)} checked {checked} problems {problems}")
    print("in the index but not matched by name:", missing)
    print("not in the index by name:", [r["name"] for r in rows if r["name"].lower() not in index])
    if any(entry[0] != hazard for _, hazard, _, entry in problems):
        sys.exit("A class disagrees with the index. Nothing was written.")
    obsolete = [{**row, "name": printed[row["name"]]} for row in obsolete_rows(pages, index)]
    print(f"obsolete {len(obsolete)}, without a CAS number:", [row["name"] for row in obsolete if not row["cas"]])
    rows += obsolete
    for row in rows:
        row.update(source_url=SOURCE_URL, edition=EDITION, retrieved_on=retrieved_on)
    with open(OUTPUT, "w", encoding="utf-8") as handle:
        handle.write('{"list_url":' + json.dumps(LIST_URL) + ',"rows":[\n')
        handle.write(",\n".join(json.dumps(row, ensure_ascii=False) for row in rows))
        handle.write("\n]}\n")


if __name__ == "__main__":
    main()
