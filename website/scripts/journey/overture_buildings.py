# Tải nhà (buildings) của Overture Maps trong khung quanh Trường THCS–THPT Trần Đại Nghĩa (bán kính 10 km) về một tệp
# parquet cục bộ. Chỉ đọc các nhóm hàng có bbox giao khung (DuckDB lọc theo thống kê cột bbox) – không tải cả thế giới.
# Dữ liệu © Overture Maps Foundation, lớp buildings theo ODbL (gồm OpenStreetMap, Microsoft / Google Open Buildings…).
#
# Chạy (trên máy người làm):  D:\osm-tools\venv\Scripts\python.exe scripts/journey/overture_buildings.py
#   --release 2026-11-18.0 --out D:\Dosm-data\overture-tdn-10km.parquet

import argparse
import math
import time

import duckdb

ap = argparse.ArgumentParser()
ap.add_argument("--release", default="2026-11-18.0")
ap.add_argument("--lat", type=float, default=10.77926)
ap.add_argument("--lon", type=float, default=106.70127)
ap.add_argument("--radius", type=float, default=10300.0, help="m – rộng hơn bản đồ 10 km một chút")
ap.add_argument("--out", default=r"D:\Dosm-data\overture-tdn-10km.parquet")
a = ap.parse_args()

dlat = a.radius / 111320.0
dlon = a.radius / (111320.0 * math.cos(math.radians(a.lat)))
xmin, xmax, ymin, ymax = a.lon - dlon, a.lon + dlon, a.lat - dlat, a.lat + dlat

con = duckdb.connect()
con.execute("INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial;")
con.execute("SET s3_region='us-west-2'; SET s3_access_key_id=''; SET s3_secret_access_key='';")
src = f"s3://overturemaps-us-west-2/release/{a.release}/theme=buildings/type=building/*"
t0 = time.time()
con.execute(
    f"""
    COPY (
      SELECT id,
             ST_AsWKB(geometry) AS wkb,
             height, num_floors, min_height, min_floor,
             roof_shape, roof_color, facade_color, facade_material, roof_material,
             class, subtype, names.primary AS name,
             sources[1].dataset AS dataset,
             sources[1].record_id AS record_id,
             (bbox.xmin + bbox.xmax) / 2 AS cx, (bbox.ymin + bbox.ymax) / 2 AS cy
      FROM read_parquet('{src}', hive_partitioning = 0)
      WHERE bbox.xmin < {xmax} AND bbox.xmax > {xmin} AND bbox.ymin < {ymax} AND bbox.ymax > {ymin}
    ) TO '{a.out}' (FORMAT parquet, COMPRESSION zstd)
    """
)
n = con.execute(f"SELECT count(*), count_if(dataset = 'OpenStreetMap') FROM read_parquet('{a.out}')").fetchone()
by = con.execute(f"SELECT dataset, count(*) FROM read_parquet('{a.out}') GROUP BY 1 ORDER BY 2 DESC").fetchall()
print(f"xong sau {time.time() - t0:.0f} s: {n[0]} nhà ({n[1]} từ OSM)")
for d, c in by:
    print(f"  {d}: {c}")
