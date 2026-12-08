"""Adapt the project's CC0 adult VRoid model while preserving the VRM0 rig."""

import argparse
import io
import json
from pathlib import Path
import struct
import subprocess

import numpy as np
from PIL import Image, ImageFilter


PROJECT = Path(__file__).resolve().parents[1]
BASE_REVISION = "a73ad11:website/public/gs2/assets/vrm/CHAR-ADULT-MALE-VRM-001.vrm"


def raster_coordinates(uv, points, indices, width, height):
    """Recover rest-pose coordinates in texture pixels for seams and the pocket."""
    coordinates = np.full((height, width, 3), np.nan, dtype=np.float32)
    texels = uv * np.array([width, height], dtype=np.float32) - .5
    for triangle in indices.reshape(-1, 3):
        a, b, c = texels[triangle]
        u, v = b - a, c - a
        det = u[0] * v[1] - u[1] * v[0]
        if abs(det) < 1e-6:
            continue
        start_x, start_y = np.maximum(0, np.floor(np.minimum(np.minimum(a, b), c))).astype(int)
        end_x, end_y = np.minimum([width - 1, height - 1], np.ceil(np.maximum(np.maximum(a, b), c))).astype(int)
        if start_x > end_x or start_y > end_y:
            continue
        y, x = np.ogrid[start_y:end_y + 1, start_x:end_x + 1]
        w1 = ((x - a[0]) * v[1] - (y - a[1]) * v[0]) / det
        w2 = (u[0] * (y - a[1]) - u[1] * (x - a[0])) / det
        inside = (w1 >= -.007) & (w2 >= -.007) & (w1 + w2 <= 1.007)
        qa, qb, qc = points[triangle]
        rest = qa + w1[..., None] * (qb - qa) + w2[..., None] * (qc - qa)
        region = coordinates[start_y:end_y + 1, start_x:end_x + 1]
        region[inside] = rest[inside]
    return coordinates


def weave(height, width):
    v, u = np.ogrid[:height, :width]
    return 1.0 + .018 * np.sin(u * np.pi * .60) * np.cos(v * np.pi * .44)


def tones(gray, color, minimum, maximum, shade_min=.70, shade_max=1.10):
    shading = np.interp(gray, [minimum, maximum], [shade_min, shade_max])
    return np.asarray(color) * shading[..., None]


def shirt(rgb, mapped):
    height, width = rgb.shape[:2]
    y, x = np.ogrid[:height, :width]
    x, y = x / width, y / height
    sleeve = (y < .365) & ((x < .321) | (x > .679))
    collar = ((y < .207) & (x >= .321) & (x <= .679)) | (
        (y < .478) & (np.abs(x - .5) < np.clip((.478 - y) * .33, 0, .077))
    )
    gray = rgb.mean(axis=2)
    undershirt = tones(gray, [211, 195, 168], 65, 250, .62, 1.07)
    vest = tones(gray, [67, 111, 102], 105, 247, .70, 1.10)
    colored = np.where((sleeve | collar)[..., None], undershirt, vest)

    # Pocket and top stitching on the rider's left chest. Coordinates follow the cloth UV.
    torso_x, torso_y, torso_z = mapped.transpose(2, 0, 1)
    front = torso_z < -.050
    pocket = front & (torso_x > .061) & (torso_x < .129) & (torso_y > 1.308) & (torso_y < 1.372)
    colored[pocket] *= 1.12
    top_stitch = pocket & (torso_y > 1.364)
    edge_stitch = pocket & ((torso_x < .065) | (torso_x > .125) | (torso_y < 1.312))
    colored[top_stitch] = [156, 170, 139]
    colored[edge_stitch] *= .78
    label = pocket & (torso_x > .107) & (torso_x < .124) & (torso_y > 1.354) & (torso_y < 1.362)
    colored[label] = [179, 140, 87]
    piping = front & (np.abs(torso_x) < .0028) & (torso_y > 1.074) & (torso_y < 1.300)
    colored[piping] *= .79
    return colored * weave(height, width)[..., None]


def shoes(rgb, mapped):
    gray = rgb.mean(axis=2)
    canvas = tones(gray, [57, 61, 58], 28, 79, .74, 1.40)
    sole = tones(gray, [206, 200, 179], 27, 83, .79, 1.08)
    _, y, z = mapped.transpose(2, 0, 1)
    sole_blend = np.where(np.isfinite(y), np.clip((.029 - y) / .006, 0, 1), 0)[..., None]
    colored = sole_blend * sole + (1 - sole_blend) * canvas
    tread = y < .009
    colored[tread] = [48, 47, 42]
    toe_rubber = (y >= .025) & (y < .044) & (z < -.160)
    colored[toe_rubber] = sole[toe_rubber] * .92
    line = (y > .023) & (y < .028) & (z > -.149)
    colored[line] *= .66
    return colored


def shade(rgb, role, mapped):
    gray = rgb.mean(axis=2)
    if role == "shirt":
        return shirt(rgb, mapped)
    if role == "trousers":
        value = tones(gray, [153, 123, 87], 17, 75, .61, 1.18)
        return value * weave(*gray.shape)[..., None]
    if role == "shoes":
        return shoes(rgb, mapped)
    if role == "skin":
        return (rgb * .86 + gray[..., None] * .14) * np.array([.935, .880, .826])
    if role == "iris":
        return rgb * np.array([.80, .86, .92])
    if role == "eye_highlight":
        return (.45 * rgb + .55 * gray[..., None]) * .79
    if role == "eyeline":
        return rgb * .77
    if role == "sclera":
        return rgb * np.array([.96, .96, .96])
    if role == "hair_front":
        return tones(gray, [37, 33, 30], 9, 68, .45, 1.63)
    if role == "hair_back":
        return tones(gray, [37, 33, 30], 70, 235, .54, 1.18)
    raise ValueError(role)


def soften_hair(points):
    # Lift the long front strands and bring the sides closer to the head.
    x, y, z = points.T.copy()
    front = np.clip((-z - .059) / .070, 0, 1)
    fringe = np.clip((1.718 - y) / .120, 0, 1)
    crown = np.maximum(0, y - 1.816)
    points[:, 1] = y + front * fringe * .078 - crown * .63
    points[:, 0] = x * (1 - .14 * np.clip((np.abs(x) - .076) / .066, 0, 1))
    points[:, 2] = z + .016 * front * fringe


def soften_face(points):
    result = points.copy()
    x, y, z = points.T
    front = np.clip((-z - .051) / .027, 0, 1)
    eyelid = np.exp(-((np.abs(x) - .048) / .036) ** 2 - ((y - 1.668) / .039) ** 2)
    result[:, 1] -= front * eyelid * (y - 1.668) * .18
    tip = np.exp(-(x / .023) ** 2 - ((y - 1.636) / .027) ** 2)
    result[:, 2] += np.clip((-z - .094) / .025, 0, 1) * tip * .0115
    return result


def build(blob, output):
    json_length = struct.unpack_from("<I", blob, 12)[0]
    document = json.loads(blob[20:20 + json_length])
    original = blob[28 + json_length:]
    views = document["bufferViews"]
    accessors = document["accessors"]
    vrm = document["extensions"]["VRM"]
    assert vrm["meta"]["licenseName"] == "CC0" and "VRoid Project" in vrm["meta"]["author"]
    assert len(vrm["humanoid"]["humanBones"]) == 54
    payloads = [bytearray(original[view.get("byteOffset", 0):][:view["byteLength"]]) for view in views]

    def values(index):
        acc = accessors[index]
        view = views[acc["bufferView"]]
        dtype = np.dtype({5126: '<f4', 5123: '<u2', 5125: '<u4'}[acc["componentType"]])
        channels = {"VEC3": 3, "VEC2": 2, "SCALAR": 1}[acc["type"]]
        return np.ndarray((acc["count"], channels), dtype=dtype, buffer=payloads[acc["bufferView"]],
                          offset=acc.get("byteOffset", 0),
                          strides=(view.get("byteStride", dtype.itemsize * channels), dtype.itemsize))

    primitives = {primitive["material"]: primitive for mesh in document["meshes"] for primitive in mesh["primitives"]}

    def update_bounds(index, positions):
        accessors[index]["min"] = positions.min(axis=0).tolist()
        accessors[index]["max"] = positions.max(axis=0).tolist()

    face = primitives[5]
    face_index = face["attributes"]["POSITION"]
    face_positions = values(face_index)
    face_original = face_positions.copy()
    face_positions[:] = soften_face(face_original)
    update_bounds(face_index, face_positions)
    # Apply the same deformation to every shape endpoint so eye and mouth tracks still match.
    for index in {target["POSITION"] for target in face["targets"] if "POSITION" in target}:
        delta = values(index)
        delta[:] = soften_face(face_original + delta) - face_positions
        update_bounds(index, delta)

    hair_index = primitives[9]["attributes"]["POSITION"]
    points = values(hair_index)
    soften_hair(points)
    update_bounds(hair_index, points)

    roles = {4: "iris", 5: "eye_highlight", 6: "sclera", 7: "skin", 12: "eyeline",
             14: "hair_front", 18: "skin", 22: "shirt",
             25: "trousers", 26: "shoes", 27: "hair_back"}
    mapping = {22: 11, 26: 14}
    for index, role in roles.items():
        image = document["images"][index]
        view_index = image["bufferView"]
        bitmap = Image.open(io.BytesIO(payloads[view_index])).convert("RGBA")
        rgba = np.array(bitmap)
        mapped = None
        if index in mapping:
            mesh = primitives[mapping[index]]
            mapped = raster_coordinates(values(mesh["attributes"]["TEXCOORD_0"]),
                                        values(mesh["attributes"]["POSITION"]),
                                        values(mesh["indices"]), *bitmap.size)
        rgba[..., :3] = np.clip(shade(rgba[..., :3].astype(np.float32), role, mapped), 0, 255).astype(np.uint8)
        if role == "eyeline":
            rgba[..., 3] = np.asarray(bitmap.getchannel("A").filter(ImageFilter.MinFilter(3)))
        stream = io.BytesIO()
        if rgba[..., 3].min() == 255:
            Image.fromarray(rgba[..., :3]).save(stream, format="JPEG", quality=94, subsampling=0)
            image["mimeType"] = "image/jpeg"
        else:
            Image.fromarray(rgba).save(stream, format="PNG", optimize=True)
        payloads[view_index] = stream.getvalue()

    for index in (5, 10, 11, 13, 14, 15):
        prop = vrm["materialProperties"][index]["vectorProperties"]
        prop["_ShadeColor"] = [.77, .75, .70, 1.0]
        if index == 15:
            # The old scalp had a cyan preset multiplier over its grayscale texture.
            prop["_Color"] = [1.0, 1.0, 1.0, 1.0]
            document["materials"][index]["pbrMetallicRoughness"]["baseColorFactor"] = [1.0, 1.0, 1.0, 1.0]

    meta = vrm["meta"]
    # The predecessor thumbnail depicts the former student hairstyle and outfit.
    thumbnail = meta.pop("texture", None)
    if isinstance(thumbnail, int) and thumbnail >= 0:
        thumb_view = document["images"][document["textures"][thumbnail]["source"]]["bufferView"]
        stream = io.BytesIO()
        Image.new("RGBA", (2, 2), (0, 0, 0, 0)).save(stream, format="PNG")
        payloads[thumb_view] = stream.getvalue()
    meta.update(title="Người đi đường – Thoát Điểm Mù", version="1.0.1",
                author="Dự án Giao thông học đường (chuyển thể từ mẫu CC0 của VRoid Project)",
                reference="https://opengameart.org/content/vroid-studio-cc0-models")

    binary = bytearray()
    for view, payload in zip(views, payloads, strict=True):
        view["byteOffset"] = len(binary)
        view["byteLength"] = len(payload)
        binary.extend(payload)
        binary.extend(b"\0" * (-len(payload) % 4))
    document["buffers"][0]["byteLength"] = len(binary)
    description = json.dumps(document, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    description += b" " * (-len(description) % 4)
    header = struct.pack("<4sIII4s", b"glTF", 2, 28 + len(description) + len(binary), len(description), b"JSON")
    output.write_bytes(header + description + struct.pack("<I4s", len(binary), b"BIN\0") + binary)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", type=Path, help="Override the known CC0 adult male VRM from repository history")
    args = parser.parse_args()
    base = args.base.read_bytes() if args.base else subprocess.check_output(
        ["git", "show", BASE_REVISION], cwd=PROJECT)
    destination = PROJECT / "public" / "assets" / "vietnamese-rider.vrm"
    build(base, destination)
    print(f"{destination.name}: {destination.stat().st_size:,} bytes")
