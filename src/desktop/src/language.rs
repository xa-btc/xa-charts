use super::*;

// The desktop and engine write a short language ID atomically. Reload resources only on change.
#[derive(Default)]
pub struct Language {
    code: String,
    choices: Vec<(String, String)>,
    pub(super) save_error: bool,
    checked: Option<std::time::Instant>,
    messages: Arc<BTreeMap<String, String>>,
    pub(super) display: Arc<BTreeMap<String, String>>,
}
impl Language {
    pub fn new(root: &Path, ctx: &egui::Context) -> Self {
        let mut choices = fs::read(root.join("src/workspace/lang/index.json"))
            .ok()
            .and_then(|data| serde_json::from_slice::<Vec<(String, String)>>(&data).ok())
            .unwrap_or_default();
        choices.sort_by_cached_key(|(code, name)| (code != "en", name.to_lowercase()));
        for (_, name) in &mut choices {
            *name = visual(name);
        }
        let mut lang = Self {
            choices,
            ..Default::default()
        };
        lang.refresh(root, ctx);
        lang
    }
    fn save(&mut self, root: &Path, id: &str) -> std::io::Result<()> {
        if !self.choices.iter().any(|(code, _)| code == id) || Self::read(root, id).is_none() {
            return Err(std::io::ErrorKind::InvalidData.into());
        }
        let dir = root.join("data");
        fs::create_dir_all(&dir)?;
        let tmp = dir.join(format!(
            "language-{}-{}.tmp",
            std::process::id(),
            chrono::Utc::now().timestamp_micros()
        ));
        let mut file = fs::File::create_new(&tmp)?;
        let result = file.write_all(id.as_bytes()).and_then(|_| file.sync_all());
        drop(file);
        if let Err(e) = result.and_then(|_| fs::rename(&tmp, dir.join("language.txt"))) {
            let _ = fs::remove_file(tmp);
            return Err(e);
        }
        self.checked = None;
        Ok(())
    }
    pub fn picker(&mut self, ui: &mut egui::Ui, root: &Path) -> egui::Response {
        let name = self
            .choices
            .iter()
            .find(|(id, _)| id == &self.code)
            .map(|(_, name)| name.as_str())
            .unwrap_or("English");
        let mut chosen = None;
        ui.spacing_mut().interact_size.y = 30.;
        ui.spacing_mut().icon_width = 19.;
        let response = egui::ComboBox::from_id_salt("desktop-language")
            .width(180.)
            .height(320.)
            .selected_text(RichText::new(name).strong())
            .icon(|ui, rect, _, _, _| {
                // Geometry stays visible even on a system without emoji fonts.
                let center = rect.center();
                let radius = rect.width() * 0.43;
                let pen = egui::Stroke::new(1.35_f32, BLUE);
                let painter = ui.painter();
                painter.circle_stroke(center, radius, pen);
                painter.add(egui::Shape::ellipse_stroke(
                    center,
                    egui::vec2(radius * 0.43, radius),
                    pen,
                ));
                painter.line_segment(
                    [
                        center - egui::vec2(radius, 0.),
                        center + egui::vec2(radius, 0.),
                    ],
                    pen,
                );
            })
            .show_ui(ui, |ui| {
                ui.spacing_mut().interact_size.y = 24.;
                for (id, label) in &self.choices {
                    if ui.selectable_label(id == &self.code, label).clicked() {
                        chosen = Some(id.clone());
                    }
                }
            })
            .response;
        if let Some(id) = chosen {
            self.save_error = self.save(root, &id).is_err();
            if !self.save_error {
                self.refresh(root, ui.ctx());
            }
            ui.ctx().request_repaint();
        }
        response
    }
    pub fn refresh(&mut self, root: &Path, ctx: &egui::Context) {
        if self
            .checked
            .is_some_and(|t| t.elapsed() < Duration::from_secs(1))
        {
            return;
        }
        self.checked = Some(std::time::Instant::now());
        let id = fs::read_to_string(root.join("data/language.txt")).unwrap_or_else(|_| "en".into());
        if id == self.code {
            return;
        }
        let Some(messages) = Self::read(root, &id) else {
            return;
        };
        self.code = id;
        self.install(messages);
        ctx.set_fonts(fonts(&self.code));
        ctx.send_viewport_cmd(egui::ViewportCommand::Title("XA Charts".into()));
    }
    fn install(&mut self, messages: BTreeMap<String, String>) {
        self.messages = Arc::new(messages);
        self.display = if self.rtl() {
            Arc::new(
                self.messages
                    .iter()
                    .map(|(k, v)| (k.clone(), visual(v)))
                    .collect(),
            )
        } else {
            self.messages.clone()
        };
    }
    fn rtl(&self) -> bool {
        matches!(self.code.as_str(), "he" | "ar" | "fa" | "ps" | "ur")
    }
    pub fn show<'a>(&'a self, k: &'a str) -> &'a str {
        self.display.get(k).map(String::as_str).unwrap_or(k)
    }
    pub fn render<'a>(&self, s: &'a str) -> std::borrow::Cow<'a, str> {
        if self.rtl() {
            visual(s).into()
        } else {
            s.into()
        }
    }
    pub fn warning(&self, s: &str) -> String {
        let mut result = s.to_string();
        for term in [
            "failed",
            "late",
            "interval",
            "between requests",
            "request",
            "desktop",
        ] {
            result = result.replace(&format!(" {term}"), &format!(" {}", self.text(term)));
        }
        result
    }
    fn read(root: &Path, id: &str) -> Option<BTreeMap<String, String>> {
        let base = root.join("src/workspace/lang");
        let index: Vec<(String, String)> =
            serde_json::from_slice(&fs::read(base.join("index.json")).ok()?).ok()?;
        if !index.iter().any(|(k, _)| k == id)
            || !id.bytes().all(|b| b.is_ascii_alphabetic() || b == b'-')
        {
            return None;
        }
        let mut pack: Value =
            serde_json::from_slice(&fs::read(base.join(format!("{id}.json"))).ok()?).ok()?;
        if pack["code"] != id {
            return None;
        }
        let mut messages: BTreeMap<String, String> = serde_json::from_value(pack["desktop"].take()).ok()?;
        for key in ["Open", "Indicators", "Copy", "Refresh"] {
            if let Some(label) = pack["labels"][key].as_str() {
                messages.entry(key.into()).or_insert_with(|| label.into());
            }
        }
        Some(messages)
    }
    pub fn text<'a>(&'a self, k: &'a str) -> &'a str {
        self.messages.get(k).map(String::as_str).unwrap_or(k)
    }
    pub fn status(&self, s: &str) -> String {
        if let Some(rest) = s.strip_suffix(" notification channels") {
            if let Some((r, rest)) = rest.split_once(" rules    ·    ") {
                if let Some((i, n)) = rest.split_once(" indicators    ·    ") {
                    return format!(
                        "{r} {}    ·    {i} {}    ·    {n} {}",
                        self.text("rules"),
                        self.text("indicators"),
                        self.text("notification channels")
                    );
                }
            }
        }
        for key in ["catalog", "local files"] {
            if let Some(name) = s.strip_suffix(&format!(" {key}")) {
                return format!("{name} {}", self.text(key));
            }
        }
        if s.contains(" · ") {
            return s
                .split(" · ")
                .map(|part| self.text(part))
                .collect::<Vec<_>>()
                .join(" · ");
        }
        self.text(s).to_owned()
    }
    pub fn line(&self, line: &str) -> String {
        if self.code.is_empty() || self.code == "en" {
            return line.into();
        }
        for level in ["INFO ", "ERROR"] {
            if let Some((stamp, msg)) = line.split_once(&format!("  {level}  ")) {
                return format!("{stamp}  {}  {}", self.text(level.trim()), self.status(msg));
            }
        }
        self.text(line).into()
    }
}
fn fonts(id: &str) -> egui::FontDefinitions {
    let mut fonts = egui::FontDefinitions::default();
    let Some(win) = std::env::var_os("SystemRoot") else {
        return fonts;
    };
    let dir = PathBuf::from(win).join("Fonts");
    let files: &[&str] = match id {
        "zh-Hans" => &["msyh.ttc", "msjh.ttc"],
        "zh-Hant" => &["msjh.ttc", "msyh.ttc"],
        "ko" => &["malgun.ttf"],
        "ja" => &["YuGothM.ttc", "msgothic.ttc", "msyh.ttc"],
        "am" => &["ebrima.ttf"],
        "my" => &["mmrtext.ttf"],
        "km" | "th" | "lo" => &["LeelawUI.ttf"],
        "hi" | "bn" | "gu" | "kn" | "ml" | "mr" | "ne" | "pa" | "ta" | "te" => &["Nirmala.ttc"],
        "ka" | "hy" => &["sylfaen.ttf"],
        _ => &[],
    };
    // The picker always shows autonyms, including scripts outside the selected locale.
    let fallback = [
        "segoeui.ttf",
        "msyh.ttc",
        "malgun.ttf",
        "Nirmala.ttc",
        "ebrima.ttf",
        "mmrtext.ttf",
        "LeelawUI.ttf",
        "sylfaen.ttf",
    ];
    for &file in files.iter().chain(fallback.iter()) {
        if fonts.font_data.contains_key(file) {
            continue;
        }
        if let Ok(bytes) = fs::read(dir.join(file)) {
            fonts
                .font_data
                .insert(file.into(), egui::FontData::from_owned(bytes).into());
            for family in fonts.families.values_mut() {
                family.push(file.into());
            }
        }
    }
    fonts
}
#[test]
fn catalogs_match() {
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).ancestors().nth(2).unwrap();
    let index: Vec<(String, String)> =
        serde_json::from_slice(&fs::read(root.join("src/workspace/lang/index.json")).unwrap()).unwrap();
    assert_eq!(index.len(), 74);
    let en = Language::read(root, "en").unwrap();
    for (id, _) in index {
        let d = Language::read(root, &id).unwrap();
        assert!(
            en.keys().eq(d.keys()) && d.values().all(|v| !v.trim().is_empty()),
            "{id}"
        );
    }
    assert!(Language::read(root, "../en").is_none());
}

#[test]
fn desktop_switches_without_engine_restart() {
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).ancestors().nth(2).unwrap();
    let ctx = egui::Context::default();
    let (tx, rx) = mpsc::channel();
    let mut app = App::new(&ctx, root.into(), PathBuf::new(), tx, rx);
    app.sharing = true;
    app.online = true;
    app.status = "2 rules    ·    3 indicators    ·    1 notification channels".into();
    app.board.ingest(
        serde_json::json!({"monitor":{"uptime":17,"markets":0,"fresh":0,"rss":35,"active":[]}}),
    );
    let mut missing = std::collections::BTreeSet::new();
    let index: Vec<(String, String)> =
        serde_json::from_slice(&fs::read(root.join("src/workspace/lang/index.json")).unwrap()).unwrap();
    for (id, _) in index {
        app.lang.code = id.clone();
        app.lang.install(Language::read(root, &id).unwrap());
        ctx.set_fonts(fonts(&id));
        let raw = egui::RawInput {
            screen_rect: Some(egui::Rect::from_min_size(
                egui::Pos2::ZERO,
                egui::vec2(1600., 1100.),
            )),
            ..Default::default()
        };
        let frame = ctx.run(raw, |ctx| {
            app.draw_panel(ctx);
            ctx.fonts(|f| {
                for c in app
                    .lang
                    .display
                    .values()
                    .flat_map(|s| s.chars())
                    .filter(|c| c.is_alphabetic())
                {
                    if !f.has_glyph(&egui::FontId::proportional(14.), c) {
                        missing.insert((id.clone(), c));
                    }
                }
            });
        });
        let shown = frame
            .shapes
            .iter()
            .filter_map(|s| {
                if let egui::Shape::Text(t) = &s.shape {
                    Some(t.galley.text())
                } else {
                    None
                }
            })
            .collect::<Vec<_>>()
            .join("\n");
        assert!(
            shown.contains(app.lang.show("Open charts"))
                && shown.contains(app.lang.show("Remote access")),
            "{id} {shown}"
        );
        assert!(app.report().contains(app.lang.text("Candle reads")));
        if id == "zh-Hans" {
            assert!(
                shown.contains("打开图表")
                    && shown.contains("运行时间")
                    && shown.contains("2 条规则")
            );
        }
    }
    assert!(missing.is_empty(), "{missing:?}");
}

// egui 0.31 lays out code points in visual order. Use the Windows ICU runtime
// for display only. Files, clipboard text, searches and exports stay logical.
fn visual(s: &str) -> String {
    if !s.chars().any(|c| matches!(c, '\u{590}'..='\u{8ff}')) {
        return s.into();
    }
    use std::ffi::c_void;
    #[link(name = "icu", kind = "raw-dylib")]
    extern "C" {
        fn u_shapeArabic(
            src: *const u16,
            len: i32,
            dst: *mut u16,
            cap: i32,
            opts: u32,
            err: *mut i32,
        ) -> i32;
        fn ubidi_open() -> *mut c_void;
        fn ubidi_close(b: *mut c_void);
        fn ubidi_setPara(
            b: *mut c_void,
            src: *const u16,
            len: i32,
            level: u8,
            levels: *mut u8,
            err: *mut i32,
        );
        fn ubidi_writeReordered(
            b: *mut c_void,
            dst: *mut u16,
            cap: i32,
            flags: u16,
            err: *mut i32,
        ) -> i32;
    }
    let input: Vec<u16> = s.encode_utf16().collect();
    let mut shaped = vec![0u16; input.len() * 2 + 4];
    let mut output = vec![0u16; shaped.len()];
    let mut error = 0;
    // SAFETY: All buffers are distinct, capacities are in UTF-16 units, and
    // shaped remains alive until the bidi object is closed. No NUL is needed.
    unsafe {
        let n = u_shapeArabic(
            input.as_ptr(),
            input.len() as i32,
            shaped.as_mut_ptr(),
            shaped.len() as i32,
            8,
            &mut error,
        );
        if error > 0 || n <= 0 {
            return s.into();
        }
        let bidi = ubidi_open();
        if bidi.is_null() {
            return s.into();
        }
        ubidi_setPara(
            bidi,
            shaped.as_ptr(),
            n,
            1,
            std::ptr::null_mut(),
            &mut error,
        );
        let count = ubidi_writeReordered(
            bidi,
            output.as_mut_ptr(),
            output.len() as i32,
            3,
            &mut error,
        );
        ubidi_close(bidi);
        if error > 0 || count <= 0 {
            return s.into();
        }
        String::from_utf16_lossy(&output[..count as usize])
    }
}
#[test]
fn right_to_left_display() {
    assert_eq!(visual("שלום"), "םולש");
    assert!(visual("اتصال 123").contains("123"));
    assert!(visual("اتصال").chars().any(|c| c as u32 >= 0xfb50));
}
#[test]
fn desktop_globe_selects_and_persists() {
    let source = Path::new(env!("CARGO_MANIFEST_DIR")).ancestors().nth(2).unwrap();
    let root = std::env::temp_dir().join(format!(
        "xa-picker-{}-{}",
        std::process::id(),
        chrono::Utc::now().timestamp_micros()
    ));
    let dir = root.join("src/workspace/lang");
    fs::create_dir_all(&dir).unwrap();
    for id in ["index", "en", "af", "zh-Hans"] {
        let f = format!("{id}.json");
        fs::copy(source.join("src/workspace/lang").join(&f), dir.join(&f)).unwrap();
    }
    let ctx = egui::Context::default();
    let (tx, rx) = mpsc::channel();
    let mut app = App::new(&ctx, root.clone(), PathBuf::new(), tx, rx);
    assert_eq!(app.lang.choices.len(), 74);
    let mut frame = |width: f32, click: Option<egui::Pos2>| {
        let mut input = egui::RawInput {
            screen_rect: Some(egui::Rect::from_min_size(
                egui::Pos2::ZERO,
                egui::vec2(width, 940.),
            )),
            ..Default::default()
        };
        if let Some(pos) = click {
            input.events.push(egui::Event::PointerMoved(pos));
            for pressed in [true, false] {
                input.events.push(egui::Event::PointerButton {
                    pos,
                    button: egui::PointerButton::Primary,
                    pressed,
                    modifiers: Default::default(),
                });
            }
        }
        let out = ctx.run(input, |ctx| app.draw_panel(ctx));
        out.shapes
            .iter()
            .filter_map(|s| {
                if let egui::Shape::Text(t) = &s.shape {
                    Some((
                        t.galley.text().to_owned(),
                        t.visual_bounding_rect().center(),
                    ))
                } else {
                    None
                }
            })
            .collect::<BTreeMap<_, _>>()
    };
    for width in [870., 1410., 1900.] {
        let labels = frame(width, None);
        let pos = labels["English"];
        assert!(
            labels["Operations"].y < 300.,
            "{width} {:?}",
            labels["Operations"]
        );
        assert!(pos.x > width - 205. && pos.y < 55., "{width} {pos:?}");
    }
    let pos = frame(1410., None)["English"];
    frame(1410., Some(pos));
    let menu = frame(1410., None);
    frame(1410., Some(menu["Afrikaans"]));
    assert_eq!(app.lang.code, "af");
    assert_eq!(Language::new(&root, &ctx).code, "af");
    assert!(app.lang.save(&root, "../unknown").is_err());
    app.lang.save(&root, "zh-Hans").unwrap();
    app.lang.refresh(&root, &ctx);
    assert_eq!(app.lang.show("Open charts"), "打开图表");
    let _ = ctx.run(Default::default(), |ctx| {
        ctx.fonts(|fonts| {
            for (_, name) in &app.lang.choices {
                for c in name.chars().filter(|c| c.is_alphabetic()) {
                    assert!(
                        fonts.has_glyph(&egui::FontId::proportional(14.), c),
                        "{name} {c}"
                    );
                }
            }
        })
    });
    fs::remove_dir_all(root).unwrap();
}
