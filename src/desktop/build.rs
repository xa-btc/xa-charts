use image::{ImageEncoder, Rgba, RgbaImage};
use std::path::PathBuf;

const GREEN: [u8; 3] = [42, 219, 125];
const WHITE: [u8; 3] = [247, 250, 255];
fn polygon(points: &[(f32, f32)], x: f32, y: f32) -> bool {
    let mut prev = points[points.len() - 1];
    let mut inside = false;
    for &p in points {
        if (prev.1 > y) != (p.1 > y) && x < (prev.0 - p.0) * (y - p.1) / (prev.1 - p.1) + p.0 {
            inside = !inside;
        }
        prev = p;
    }
    inside
}
fn sample(mut x: f32, mut y: f32, n: u32) -> Option<[u8; 3]> {
    let d = ((x - 128.).abs() - 75.)
        .max(0.)
        .hypot(((y - 128.).abs() - 75.).max(0.));
    if d > 47. {
        return None;
    }
    if d > 47. - (2816. / 256_f32).max(256. / n as f32) {
        return Some(GREEN);
    }
    if n <= 32 {
        x = 128. + (x - 128.) * 0.96;
        y = 128. + (y - 128.) * 0.88;
    }
    if polygon(
        &[
            (51., 87.),
            (73., 87.),
            (86., 113.),
            (88., 119.),
            (91., 111.),
            (104., 87.),
            (124., 87.),
            (100., 127.),
            (126., 169.),
            (103., 169.),
            (89., 141.),
            (88., 136.),
            (85., 144.),
            (72., 169.),
            (49., 169.),
            (76., 128.),
        ],
        x,
        y,
    ) {
        return Some(WHITE);
    }
    if polygon(
        &[
            (126., 169.),
            (156., 87.),
            (178., 87.),
            (208., 169.),
            (187., 169.),
            (181., 151.),
            (152., 151.),
            (146., 169.),
        ],
        x,
        y,
    ) && !polygon(
        &[
            (156., 137.),
            (165., 107.),
            (166.5, 101.),
            (168., 108.),
            (177., 137.),
        ],
        x,
        y,
    ) {
        return Some(GREEN);
    }
    Some([0, 0, 0])
}
fn frame(n: u32) -> RgbaImage {
    RgbaImage::from_fn(n, n, |x, y| {
        let mut rgb = [0u32; 3];
        let mut count = 0;
        for dx in 0..8 {
            for dy in 0..8 {
                let at =
                    |v: u32, offset: u32| (v as f32 + (offset as f32 + 0.5) / 8.) * 256. / n as f32;
                if let Some(pixel) = sample(at(x, dx), at(y, dy), n) {
                    count += 1;
                    for k in 0..3 {
                        rgb[k] += pixel[k] as u32;
                    }
                }
            }
        }
        if count == 0 {
            return Rgba([0; 4]);
        }
        Rgba([
            (rgb[0] / count) as u8,
            (rgb[1] / count) as u8,
            (rgb[2] / count) as u8,
            ((255 * count + 32) / 64) as u8,
        ])
    })
}
fn main() {
    println!("cargo:rerun-if-changed=../../package.json");
    let package: serde_json::Value = serde_json::from_str(include_str!("../../package.json")).unwrap();
    assert_eq!(package["version"], env!("CARGO_PKG_VERSION"), "Run Update_Version.py --check");
    println!("cargo:rerun-if-changed=../../config/app.json");
    let id: serde_json::Value = serde_json::from_str(include_str!("../../config/app.json")).unwrap();
    for key in ["local","remote"] {
        let port=u16::try_from(id[key].as_u64().unwrap()).unwrap();
        assert!(port > 0 && id["local"] != id["remote"]);
        assert!(!id["protected"].as_array().unwrap().contains(&id[key]));
        println!("cargo:rustc-env=XA_{}={port}", key.to_uppercase());
    }
    println!("cargo:rustc-env=XA_EDITION={}",id["edition"].as_str().unwrap());
    println!("cargo:rerun-if-changed=build.rs");
    let out = PathBuf::from(std::env::var_os("OUT_DIR").unwrap());
    let sizes = [16, 20, 24, 30, 32, 36, 40, 48, 60, 64, 72, 80, 96, 128, 256];
    let mut ico = vec![0, 0, 1, 0, sizes.len() as u8, 0];
    let mut offset = 6 + 16 * sizes.len() as u32;
    let mut pixels = Vec::new();
    for n in sizes {
        let img = frame(n);
        if n == 128 {
            std::fs::write(out.join("xa.rgba"), img.as_raw()).unwrap();
        }
        let mut png = Vec::new();
        image::codecs::png::PngEncoder::new(&mut png)
            .write_image(img.as_raw(), n, n, image::ExtendedColorType::Rgba8)
            .unwrap();
        if n == 256 {
            std::fs::write(out.join("xa.png"), &png).unwrap();
        }
        ico.extend([n as u8, n as u8, 0, 0, 1, 0, 32, 0]);
        ico.extend((png.len() as u32).to_le_bytes());
        ico.extend(offset.to_le_bytes());
        offset += png.len() as u32;
        pixels.extend(png);
    }
    ico.extend(pixels);
    let path = out.join("xa.ico");
    std::fs::write(&path, ico).unwrap();
    winresource::WindowsResource::new()
        .set_icon(path.to_str().unwrap())
        .set("ProductName", "XA Charts")
        .set("FileDescription", "XA Charts")
        .compile()
        .unwrap();
}
