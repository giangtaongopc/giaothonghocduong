# Mẫu CC0 của VRoid Project (nguồn cho nam sinh / nữ sinh VRM)

- Trang tải: https://opengameart.org/content/vroid-studio-cc0-models (tác giả ghi: VRoid Project; người đăng: hecko; 24/12/2024; giấy phép trang: CC0).
  Trang ghi các mẫu lấy từ bản alpha VRoid Studio và "explicitly released by VRoid under CC0", dẫn bài trợ giúp pixiv
  https://vroid.pixiv.help/hc/en-us/articles/4402614652569 (bài này chặn truy cập tự động – Claude CHƯA đọc trực tiếp ngày 05/12/2026).
- Metadata trong từng tệp (đã đọc): author "VRoidプロジェクト", licenseName CC0, allowedUserName Everyone, commercialUssageName Allow,
  otherLicenseUrl hub.vroid.com/license?...modification=allow&redistribution=allow&credit=unnecessary&corporate_commercial_use=allow.
- Tệp nguồn KHÔNG đưa vào git (mỗi tệp ~16–19 MB) – tải lại từ trang trên; sha256:
  - ab9af434a229283c192546486f9e6eb9cd855bf7d8d45b5037ac211938cb903c *base_male/Base_Male.vrm
  - 1995f174f6c8f2211f3c56c9e5fe4f9daf27ee5e648f129479582a259238149b *base_female/Base_Female.vrm
  - 4af2194f90ba846f3b13c00b50b14262419062d2171d17de922bcce2f89979c7 *hairsample_male/HairSample_Male.vrm
  - d9ef39f04e54b3684d31a8db47efe4c2537b80f1bc15dedce3ae3d1d2acebda2 *hairsample_female/HairSample_Female.vrm

Dựng bằng website/art-src/characters/build_vrm_students.py (VRM Add-on for Blender 4.10.5, MIT) → website/public/gs2/assets/vrm/.
