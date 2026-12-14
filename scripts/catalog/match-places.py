"""
Looks up candidate places in Overture Maps, an open dataset of businesses and landmarks made for bulk use.
Run between the two steps of import.mjs, from the project root. Needs: pip install duckdb
Usage: python scripts/catalog/match-places.py <candidates.json> <nearby.json>
Finished areas are kept beside the output file, so a stopped run carries on where it left off.
"""
import json
import math
import os
import re
import sys
import unicodedata
import urllib.request

import duckdb

CATALOG = "https://stac.overturemaps.org/catalog.json"
BUCKET = "s3://overturemaps-us-west-2/release"
LATITUDE_REACH = 0.004  # about 440 m

# In too many names to find anything by
COMMON_WORDS = set("the and hotel hostel house restaurant cafe bar museum park beach temple church market garden street road city old new".split())


def telling_words(name):
    plain = unicodedata.normalize("NFD", name.lower()).encode("ascii", "ignore").decode()
    words = {word for word in re.split(r"[^a-z0-9]+", plain.replace("'", "")) if len(word) > 2}
    return sorted(words - COMMON_WORDS or words)


candidates_file, output_file = sys.argv[1:3]
with open(candidates_file, encoding="utf-8") as file:
    candidates = json.load(file)

with urllib.request.urlopen(CATALOG) as response:
    links = json.load(response)["links"]
release = max(link["href"].split("/")[-2] for link in links if link["rel"] == "child")
print("Overture release", release, flush=True)

db = duckdb.connect()
db.execute("install httpfs; load httpfs; set s3_region='us-west-2'; set enable_progress_bar=false; set memory_limit='2GB'; set threads=24; set parquet_metadata_cache=true")
db.execute("create table candidates (id text, latitude double, longitude double, reach double, words text[])")
db.executemany(
    "insert into candidates values (?, ?, ?, ?, ?)",
    [
        [c["id"], c["latitude"], c["longitude"], LATITUDE_REACH / max(0.2, math.cos(math.radians(c["latitude"]))), telling_words(c["name"])]
        for c in candidates
    ],
)

# The area each file covers, so only the few files around a place are opened
files = db.execute(
    f"""
    select file_name,
           min(case when path_in_schema = 'bbox, xmin' then stats_min_value::double end),
           max(case when path_in_schema = 'bbox, xmax' then stats_max_value::double end),
           min(case when path_in_schema = 'bbox, ymin' then stats_min_value::double end),
           max(case when path_in_schema = 'bbox, ymax' then stats_max_value::double end)
    from parquet_metadata('{BUCKET}/{release}/theme=places/type=place/*')
    where path_in_schema like 'bbox%' group by file_name, row_group_id
    """
).fetchall()

cells = {}
for c in candidates:
    cells.setdefault((math.floor(c["latitude"] * 2), math.floor(c["longitude"] * 2)), []).append(c)


def read_area(group):
    lats, lons = [c["latitude"] for c in group], [c["longitude"] for c in group]
    south, north, west, east = min(lats) - 0.01, max(lats) + 0.01, min(lons) - 0.02, max(lons) + 0.02
    names = sorted({f[0] for f in files if f[1] <= east and f[2] >= west and f[3] <= north and f[4] >= south})
    if not names:
        return []
    found = db.execute(
        f"""
        with nearby as (
          select id, list_prepend(names.primary, coalesce(map_values(names.common), [])) as names, basic_category, taxonomy.hierarchy[1] as kind,
                 taxonomy.primary as detail, confidence, operating_status, websites[1] as website, addresses[1].freeform as address,
                 bbox.ymin as latitude, bbox.xmin as longitude
          from read_parquet({names})
          where bbox.ymin between {south} and {north} and bbox.xmin between {west} and {east}
        )
        select c.id, n.* from candidates c join nearby n
          on abs(n.latitude - c.latitude) < {LATITUDE_REACH} and abs(n.longitude - c.longitude) < c.reach
         and list_has_any(string_split_regex(strip_accents(lower(replace(array_to_string(n.names, ' '), '''', ''))), '[^a-z0-9]+'), c.words)
        where c.latitude between {south} and {north} and c.longitude between {west} and {east}
        """
    ).fetchall()
    keys = ["candidate", "id", "names", "category", "group", "detail", "confidence", "status", "website", "address", "latitude", "longitude"]
    return [dict(zip(keys, row)) for row in found]


progress_file = f"{output_file}.{release}.progress"
finished = {}
if os.path.exists(progress_file):
    with open(progress_file, encoding="utf-8") as file:
        for line in file:
            finished.update([json.loads(line)])

rows = {}
for index, (key, group) in enumerate(cells.items(), 1):
    name = f"{key[0]},{key[1]}"
    if name not in finished:
        finished[name] = read_area(group)
        with open(progress_file, "a", encoding="utf-8") as file:
            file.write(json.dumps([name, finished[name]], ensure_ascii=False) + "\n")
    rows.update({(row["candidate"], row["id"]): row for row in finished[name]})
    print(f"{index}/{len(cells)} areas, {len(rows)} possible matches", flush=True)

with open(output_file, "w", encoding="utf-8") as file:
    json.dump({"release": release, "places": list(rows.values())}, file, ensure_ascii=False)
