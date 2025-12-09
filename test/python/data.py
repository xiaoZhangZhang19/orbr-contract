#!/usr/bin/env python3
"""
CSV(ID,Number)  →  JSON array:
[
  { "identifier": "xxx", "startIndex": 0,  "endIndex": 4 },
  { "identifier": "yyy", "startIndex": 5,  "endIndex": 8 },
  ...
]

⚠️  同一 ID 的行必须在 CSV 中连在一起
"""

import csv
import json
import argparse
from typing import List, Dict

def convert_in_memory(csv_file: str, json_file: str) -> None:
    result: List[Dict] = []
    with open(csv_file, newline='', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        cur_id, cnt, start = None, 0, 1

        def flush():
            nonlocal cur_id, cnt, start
            if cur_id is None:
                return
            result.append({
                "identifier": cur_id,
                "startIndex": start,
                "endIndex"  : start + cnt - 1
            })
            start += cnt

        for row in reader:
            row_id = row["ID"]
            if row_id != cur_id:
                flush()
                cur_id, cnt = row_id, 0
            cnt += 1
        flush()

    with open(json_file, "w", encoding="utf-8") as out:
        json.dump(result, out, ensure_ascii=False, indent=2)


def convert_stream(csv_file: str, json_file: str) -> None:
    with open(csv_file, newline='', encoding='utf-8-sig') as f_in, \
         open(json_file, "w", encoding='utf-8') as f_out:

        reader = csv.DictReader(f_in)
        f_out.write("[\n")

        first = True
        cur_id, cnt, start = None, 0, 1

        def flush():
            nonlocal first, start, cnt, cur_id
            if cur_id is None:
                return
            entry = {
                "identifier": cur_id,
                "startIndex": start,
                "endIndex"  : start + cnt - 1
            }
            if not first:
                f_out.write(",\n")
            json.dump(entry, f_out, ensure_ascii=False)
            first = False
            start += cnt

        for row in reader:
            row_id = row["ID"]
            if row_id != cur_id:
                flush()
                cur_id, cnt = row_id, 0
            cnt += 1
        flush()

        f_out.write("\n]\n")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="CSV(ID,Number) → JSON array")
    ap.add_argument("csvfile", help="输入 CSV 文件")
    ap.add_argument("-o", "--out", default="out.json", help="输出 JSON 文件")
    ap.add_argument("--stream", action="store_true",
                    help="流式写出，极低内存占用")
    args = ap.parse_args()

    if args.stream:
        convert_stream(args.csvfile, args.out)
    else:
        convert_in_memory(args.csvfile, args.out)