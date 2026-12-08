"""Extract the playable corridor and local overview from the public OSM API."""

import argparse
import json
import math
import xml.etree.ElementTree as ET
from pathlib import Path


SOURCE = 'https://api.openstreetmap.org/api/0.6/map?bbox=106.6935,10.771,106.7085,10.787'
BOUNDS = (-455, -460, 645, 532)
ROAD_WIDTH = {
    'trunk': 18, 'primary': 15, 'secondary': 12, 'tertiary': 10,
    'residential': 8, 'unclassified': 8, 'service': 5,
    'living_street': 6, 'pedestrian': 7, 'footway': 2, 'path': 2, 'steps': 2,
}
PLACES = (
    ('Nhà thờ Đức Bà', (10.77979, 106.69901)),
    ('Bưu điện Thành phố', (10.77993, 106.69996)),
    ('Nhà hát Thành phố', (10.77654, 106.70310)),
    ('Dinh Độc Lập', (10.77708, 106.69531)),
    ('Phố đi bộ Nguyễn Huệ', (10.77356, 106.70440)),
)


def osm_tags(element):
    return {tag.attrib['k']: tag.attrib['v'] for tag in element.findall('tag')}


def includes(pts, bounds):
    left, top, right, bottom = bounds
    return (min(x for x, _ in pts) < right and max(x for x, _ in pts) > left
            and min(z for _, z in pts) < bottom and max(z for _, z in pts) > top)


def height_of(tags):
    try:
        if 'height' in tags:
            return min(45, max(2.8, float(tags['height'].removesuffix(' m'))))
        return min(45, max(2.8, float(tags.get('building:levels', '3')) * 3.2))
    except ValueError:
        return 9.6


def extract(source):
    doc = ET.parse(source).getroot()
    nodes = {node.attrib['id']: (float(node.attrib['lat']), float(node.attrib['lon']))
             for node in doc.findall('node')}
    origin = nodes['411919193']

    def metres(point):
        return ((point[1] - origin[1]) * 111195 * math.cos(math.radians(origin[0])),
                (point[0] - origin[0]) * 111195)

    east_axis, north_axis = metres(nodes['411926380'])
    axis_length = math.hypot(east_axis, north_axis)
    east_axis /= axis_length
    north_axis /= axis_length
    approach_east, approach_north = metres(nodes['3486801774'])
    approach_z = approach_east * north_axis - approach_north * east_axis
    skew = -(approach_east * east_axis + approach_north * north_axis) / approach_z

    def project(point):
        east, north = metres(point)
        z = east * north_axis - north * east_axis
        return [round(east * east_axis + north * north_axis + skew * z, 2), round(z, 2)]

    roads, buildings, campus = [], [], []
    for way in doc.findall('way'):
        tags = osm_tags(way)
        points = [project(nodes[tag.attrib['ref']]) for tag in way.findall('nd') if tag.attrib['ref'] in nodes]
        if len(points) < 2:
            continue
        kind = tags.get('highway')
        way_id = int(way.attrib['id'])
        if kind in ROAD_WIDTH and includes(points, BOUNDS):
            roads.append({'id': way_id, 'name': tags.get('name', ''), 'kind': kind,
                          'width': ROAD_WIDTH[kind], 'points': points})
        if tags.get('building') and len(points) > 3 and points[0] == points[-1] and includes(points, (-95, -110, 370, 95)):
            buildings.append({'id': way_id, 'height': height_of(tags), 'points': points})
        if way_id == 801710776:
            campus = points
    if not campus or not roads:
        raise ValueError('Thiếu khuôn viên hoặc dữ liệu đường trong tệp OSM')

    # Midpoint of the campus edge bordering Lý Tự Trọng, a modeled campus entrance.
    gate_edge = [project(nodes[node_id]) for node_id in ('7498869216', '7498869217')]
    gate = [round((gate_edge[0][axis] + gate_edge[1][axis]) / 2, 2) for axis in range(2)]
    return {'source': SOURCE, 'license': 'ODbL-1.0', 'origin': origin, 'bounds': BOUNDS,
            'roads': roads, 'buildings': buildings, 'campus': campus, 'gate': gate,
            'landmarks': [{'name': name, 'point': project(point)} for name, point in PLACES]}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('input', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    data = extract(args.input)
    args.output.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(f"{len(data['roads'])} road ways, {len(data['buildings'])} footprints, campus gate {data['gate']}")


if __name__ == '__main__':
    main()
