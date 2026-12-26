use super::*;
const AMBER: Color32 = Color32::from_rgb(250, 190, 90);
const MUTED: Color32 = Color32::from_rgb(146, 168, 191);
const LILAC: Color32 = Color32::from_rgb(186, 161, 255);
const SURFACE: Color32 = Color32::from_rgb(19, 28, 40);
const BORDER: Color32 = Color32::from_rgb(44, 60, 78);
const HEADS: [(&str, Color32); 9] = [
    ("Market data", GREEN),
    ("Scanner & rules", BLUE),
    ("Service issues", RED),
    ("Exchange connections", BLUE),
    ("News & liquidations", AMBER),
    ("Pine & candles", LILAC),
    ("Alerts & delivery", GREEN),
    ("Engine activity", MUTED),
    ("Latest trades by feed", GREEN),
];
pub fn failed(v: &str) -> bool {
    let lower = v.to_lowercase();
    [
        "error",
        "fail",
        "disconnect",
        "timeout",
        "timed out",
        "denied",
        "unavailable",
        "offline",
        "http 4",
        "http 5",
        "refused",
        "invalid",
        "unexpected",
        "rejected",
        "forbidden",
        "closed",
        "reconnecting",
        "rate limited",
        "enotfound",
        "incomplete",
    ]
    .iter()
    .any(|s| lower.contains(s))
}
fn time(v: &Value) -> String {
    v.as_i64()
        .and_then(chrono::DateTime::from_timestamp_millis)
        .map(|t| t.with_timezone(&Local).format("%m/%d %H:%M:%S").to_string())
        .unwrap_or_else(|| "never".into())
}
fn field(v: &Value) -> String {
    safe(v.as_str().unwrap_or("—"))
}
fn number(v: &Value) -> u64 {
    v.as_u64().unwrap_or_default()
}
type Rows = Vec<(String, String, bool)>;
struct MemoryHour {
    hour: u64,
    low: u64,
    high: u64,
    last: u64,
    polls: u64,
}
pub struct Board {
    memory: VecDeque<MemoryHour>,
    pub data: Value,
    pub focus: Option<usize>,
    pub logs: bool,
    pub follow: bool,
    pub rate: String,
}
impl Default for Board {
    fn default() -> Self {
        Self {
            memory: VecDeque::new(),
            data: Value::Null,
            focus: None,
            logs: false,
            follow: true,
            rate: "—".into(),
        }
    }
}
impl Board {
    pub fn ingest(&mut self, d: Value) {
        let m = &d["monitor"];
        let old = &self.data["monitor"];
        // Reuse normal monitor polls. No new timer, disk recorder or provider requests.
        if let Some(up) = m["uptime"].as_u64() {
            if up < number(&old["uptime"]) {
                self.memory.clear();
            }
            if let Some(rss) = m["rss"].as_u64().filter(|v| *v > 0) {
                let hour = up / 3600;
                if let Some(row) = self.memory.back_mut().filter(|r| r.hour == hour) {
                    row.low = row.low.min(rss);
                    row.high = row.high.max(rss);
                    row.last = rss;
                    row.polls += 1;
                } else {
                    if self.memory.len() >= 72 {
                        self.memory.pop_front();
                    }
                    self.memory.push_back(MemoryHour { hour, low: rss, high: rss, last: rss, polls: 1 });
                }
            }
        }
        let elapsed = number(&m["now"]).saturating_sub(number(&old["now"]));
        self.rate =
            if old.is_object() && elapsed > 0 && number(&m["quotes"]) >= number(&old["quotes"]) {
                format!(
                    "{:.1}/s",
                    (number(&m["quotes"]) - number(&old["quotes"])) as f64 * 1000. / elapsed as f64
                )
            } else {
                "—".into()
            };
        self.data = d;
    }
}
impl App {
    fn panels(&self, exporting: bool) -> [Rows; 9] {
        let t=|k:&'static str|self.lang.text(k);
        let mut rows: [Rows; 9] = Default::default();
        let mut add =
            |i: usize, name: String, msg: String, error: bool| rows[i].push((name, msg, error));
        let d = &self.board.data;
        let m = &d["monitor"];
        if let Some(venues) = m["venues"].as_object() {
            for (name, v) in venues {
                if v["price"].is_number() {
                    add(
                        8,
                        safe(name),
                        format!(
                            "{}   {}   ·   {}",
                            field(&v["pair"]),
                            v["price"],
                            time(&v["latest"])
                        ),
                        false,
                    );
                }
                let age = number(&m["now"]).saturating_sub(number(&v["latest"])) / 1000;
                add(
                    0,
                    safe(name),
                    if let Some(rate) = v["rate"].as_f64() {
                        format!("{} / {} {}  ·  {}s  ·  {:.1}/s  ·  {} {}  ·  {:.1} MiB", v["fresh"], v["markets"], t("fresh"), age, rate, v["sockets"],t("sockets"), number(&v["bytes"]) as f64 / 1048576.0)
                    } else {format!("{} / {} {}  ·  {}s", v["fresh"], v["markets"], t("fresh"), age)},
                    age > 60,
                );
            }
        }
        if let Some(rules) = d["rules"].as_array() {
            for r in rules {
                let active = m["active"]
                    .as_array()
                    .is_some_and(|ids| ids.contains(&r["id"]));
                let last = d["ruleActivity"]
                    .as_array()
                    .and_then(|a| a.iter().find(|a| a["id"] == r["id"]))
                    .map(|a| time(&a["lastTriggered"]))
                    .unwrap_or_default();
                add(
                    1,
                    format!(
                        "#{}  {}  ·  {}",
                        r["id"],
                        field(&r["venue"]),
                        field(&r["pair"])
                    ),
                    format!(
                        "{}  ·  {}  ·  {} {}",
                        field(&r["kind"]),
                        if active { t("Armed") } else { t("Inactive") },
                        t("last trigger"),self.lang.text(&last)
                    ),
                    false,
                );
            }
        }
        if m.is_object() {
            add(
                1,
                t("Deviation checks").into(),
                format!("{} {}  ·  {}", m["scans"], t("cycles"),t("every 3s")),
                false,
            );
            add(5, t("Candle reads").into(), m["barReads"].to_string(), false);
            add(
                5,
                t("Scheduled rule runs").into(),
                m["pineRuns"].to_string(),
                false,
            );
            add(
                5,
                t("Intrabar worker").into(),
                if d["pineRealtime"]["available"] == true {
                    t("Available").into()
                } else {
                    t("Unavailable").into()
                },
                d["pineRealtime"]["available"] != true,
            );
            add(5, t("Indexed scripts").into(), d["library"].to_string(), false);
            for (k, label) in [
                ("requests", t("HTTP requests")),
                ("quotes", t("Quotes accepted")),
                ("books", t("Book updates")),
                ("bookMarkets", t("Order books")),
            ] {
                add(7, label.into(), m[k].to_string(), false);
            }
        }
        for (k, v) in self.health.iter().filter(|_| self.online) {
            let i = if k.starts_with("News") || k.contains("iquidation") {
                4
            } else if k.contains("Pine") || k.contains("andle") {
                5
            } else {
                3
            };
            add(i, self.lang.status(k), self.lang.status(v), failed(v));
        }
        if let Some(list) = d["deliveryStatus"].as_array() {
            if list.is_empty() {
                add(6, t("Delivery").into(), t("No external channels").into(), false);
            }
            for v in list {
                add(
                    6,
                    field(&v["channel"]),
                    format!("{} {}  ·  {} {}  ·  {} {}", v["pending"],t("pending"), v["retrying"],t("retrying"), number(&v["failed"]),t("failed")),
                    number(&v["failed"]) > 0 || number(&v["retrying"]) > 0 || !v["error"].is_null(),
                );
            }
        }
        if let Some(events) = m["recent"].as_array() {
            for e in events {
                add(
                    6,
                    time(&e["time"]),
                    format!(
                        "{}  ·  {}  {}",
                        field(&e["kind"]),
                        field(&e["venue"]),
                        field(&e["pair"])
                    ),
                    false,
                );
            }
        }
        if self.capture.samples > 0 {
            let c = &self.capture;
            add(7, t("Health samples").into(), format!("{} {} · {} {} · {} {}", c.samples,t("recorded"), c.late,t("late"), c.failed,t("failed")), false);
            if let Some(detail) = &c.last_warning {
                add(7, t("Last recording warning").into(), self.lang.warning(detail), false);
            }
        }
        for i in [0, 1, 3, 4, 5, 6, 7] {
            let bad: Rows = rows[i].iter().filter(|r| r.2).cloned().collect();
            rows[2].extend(bad);
        }
        if !self.online {
            rows[2].push((t("Service").into(), self.lang.status(&self.status), true));
        }
        if !self.log_error.is_empty() {
            rows[2].push((t("Log file").into(), safe(&self.log_error), true));
        }
        for (error, line) in self.visible().rev().take(if exporting { self.lines.len() } else { 100 }) {
            rows[7].push((String::new(), self.lang.line(line), *error));
        }
        rows
    }
    pub fn report(&self) -> String {
        let needle = self.filter.to_lowercase();
        let mut out = String::new();
        for (i, rows) in self.panels(true).iter().enumerate() {
            if self.board.focus.is_some_and(|focus| focus != i) {
                continue;
            }
            let mut heading = false;
            for (key, value, error) in rows {
                if self.errors && !error
                    || !format!("{key} {value}").to_lowercase().contains(&needle)
                {
                    continue;
                }
                if !heading {
                    out.push_str(&format!("\r\n[{}]\r\n", self.lang.text(HEADS[i].0)));
                    heading = true;
                }
                out.push_str(&format!("{key}  {value}\r\n"));
            }
        }
        if self.board.focus.is_none() || self.board.focus == Some(7) {
            if self.lang.text("Activity coverage")!="Activity coverage" {
                out.push_str(&format!("\r\n[{}]\r\n{} / {} (≤ 2500) · {} {} · {} {}\r\n",
                    self.lang.text("Activity coverage"),self.visible().count(), self.lines.len(), self.lang.text("Error"),u8::from(self.errors),self.lang.text("Filter"),u8::from(!needle.is_empty())));
            } else {
            out.push_str(&format!("\r\n[Activity coverage]\r\n{} matching of {} retained entries (limit 2500), errors only {}, text filter {}\r\n",
                self.visible().count(), self.lines.len(), self.errors, !needle.is_empty()));
            }
            if !self.board.memory.is_empty() {
                out.push_str(&format!("[{}]\r\n{}\r\n",self.lang.text("Engine RSS in MiB by uptime hour, sampled polls only"),self.lang.text("Hour  Polls  Low  High  Last")));
                for r in &self.board.memory {
                    out.push_str(&format!("{}  {}  {}  {}  {}\r\n", r.hour, r.polls, r.low, r.high, r.last));
                }
            }
        }
        out
    }
    pub fn dashboard(&mut self, ui: &mut egui::Ui) {
        let d = &self.board.data;
        let m = &d["monitor"];
        let rows = self.panels(false);
        if m.is_object() {
            let uptime = number(&m["uptime"]);
            let metrics = [
                ("QUOTE RATE", self.board.rate.clone(), GREEN),
                (
                    "FRESH  /  15s",
                    format!("{} / {}", m["fresh"], m["markets"]),
                    BLUE,
                ),
                (
                    "ARMED RULES",
                    m["active"].as_array().map_or(0, Vec::len).to_string(),
                    GREEN,
                ),
                (
                    "ISSUES",
                    rows[2].len().to_string(),
                    if rows[2].is_empty() { GREEN } else { RED },
                ),
                ("MEMORY", format!("{} MB", m["rss"]), LILAC),
                (
                    "UPTIME",
                    format!(
                        "{:02}:{:02}:{:02}",
                        uptime / 3600,
                        uptime / 60 % 60,
                        uptime % 60
                    ),
                    MUTED,
                ),
            ];
            ui.columns(metrics.len(), |cols| {
                for (col, (name, value, color)) in cols.iter_mut().zip(metrics) {
                    egui::Frame::new()
                        .fill(SURFACE)
                        .corner_radius(5)
                        .inner_margin(8)
                        .show(col, |ui| {
                            ui.set_min_width(ui.available_width());
                            ui.label(RichText::new(self.lang.show(name)).size(10.).strong().color(MUTED));
                            ui.label(
                                RichText::new(value)
                                    .size(18.)
                                    .monospace()
                                    .strong()
                                    .color(color),
                            );
                        });
                }
            });
        }
        let needle = self.filter.to_lowercase();
        let focused = self.board.focus;
        let available = ui.available_height();
        let columns = if focused.is_some() {
            1
        } else if ui.available_width() > 1120. {
            3
        } else {
            2
        };
        let height = if focused.is_some() {
            (available - 64.).max(160.)
        } else {
            (available / 3. - 62.).max(150.)
        };
        let ids = focused.map_or_else(|| vec![0, 1, 2, 3, 4, 5, 6, 7, 8], |i| vec![i]);
        egui::ScrollArea::vertical()
            .id_salt("board")
            .show(ui, |ui| {
                for chunk in ids.chunks(columns) {
                    ui.columns(columns, |cols| {
                        for (col, &i) in cols.iter_mut().zip(chunk) {
                            let (name, color) = HEADS[i];
                            let filtered: Vec<_> = rows[i]
                                .iter()
                                .filter(|(k, v, b)| {
                                    (!self.errors || *b)
                                        && (needle.is_empty()
                                            || k.to_lowercase().contains(&needle)
                                            || v.to_lowercase().contains(&needle))
                                })
                                .collect();
                            egui::Frame::new()
                                .fill(SURFACE)
                                .stroke(egui::Stroke::new(1_f32, BORDER))
                                .corner_radius(6)
                                .inner_margin(9)
                                .show(col, |ui| {
                                    ui.set_min_width(ui.available_width());
                                    ui.horizontal(|ui| {
                                        ui.label(
                                            RichText::new(self.lang.show(name)).strong().size(14.).color(color),
                                        );
                                        ui.weak(filtered.len().to_string());
                                        ui.with_layout(
                                            egui::Layout::right_to_left(egui::Align::Center),
                                            |ui| {
                                                if ui
                                                    .small_button(if focused.is_some() {
                                                        self.lang.show("Restore")
                                                    } else {
                                                        self.lang.show("Expand")
                                                    })
                                                    .clicked()
                                                {
                                                    self.board.focus = if focused.is_some() {
                                                        None
                                                    } else {
                                                        Some(i)
                                                    };
                                                }
                                            },
                                        );
                                    });
                                    ui.separator();
                                    egui::ScrollArea::vertical()
                                        .id_salt((i, focused))
                                        .max_height(height)
                                        .auto_shrink([false, false])
                                        .show(ui, |ui| {
                                            ui.spacing_mut().item_spacing.y = 4.;
                                            if filtered.is_empty() {
                                                ui.weak(if self.errors || !needle.is_empty() {
                                                    self.lang.show("No matches")
                                                } else if i == 2 {
                                                    self.lang.show("No current issues")
                                                } else {
                                                    self.lang.show("Waiting for data")
                                                });
                                            }
                                            for (k, v, bad) in filtered {
                                                let ink = if *bad {
                                                    RED
                                                } else if v == self.lang.text("Connected") || v == self.lang.text("Updated") {
                                                    GREEN
                                                } else {
                                                    MUTED
                                                };
                                                ui.horizontal_wrapped(|ui| {
                                                    if !k.is_empty() {
                                                        ui.label(
                                                            RichText::new(self.lang.render(k).as_ref()).size(12.).strong(),
                                                        );
                                                    }
                                                    ui.label(
                                                        RichText::new(self.lang.render(v).as_ref())
                                                            .monospace()
                                                            .size(11.5)
                                                            .color(ink),
                                                    );
                                                });
                                                ui.separator();
                                            }
                                        });
                                });
                        }
                    });
                }
            });
    }
}

// A bounded local recording owned by this window. Never retain the monitor's raw
// JSON, which can include symbols, rules, delivery details and user settings.
const RECORD_SPAN_MS: i64 = 72 * 3600 * 1000;
const RECORD_LIMIT: u32 = 51_841;
const RECORD_GRACE_MS: i64 = 60_000;
// The monitor response, desktop event and record write can be delayed
// independently. Only the local clock and durations cross this boundary.
pub struct PollTiming {
    started_ms: i64,
    finished: std::time::Instant,
    idle_ms: Option<u64>,
    probe_ms: u64,
    recording: bool,
}
impl PollTiming {
    pub fn new(previous: Option<std::time::Instant>, start: std::time::Instant,
               end: std::time::Instant, started_ms: i64, recording: bool) -> Self {
        Self {
            started_ms, finished: end, recording,
            idle_ms: previous.map(|at| start.duration_since(at).as_millis() as u64),
            probe_ms: end.duration_since(start).as_millis() as u64,
        }
    }
}
#[derive(Default)]
pub struct HealthLog {
    pub active: Arc<AtomicBool>,
    pub samples: u32,
    pub late: u32,
    pub failed: u32,
    pub last_warning: Option<String>,
    start_ms: i64,
    first_ms: Option<i64>,
    previous_ms: i64,
    detail_ms: i64,
}
impl HealthLog {
    pub fn enabled(&self) -> bool { self.active.load(Ordering::Relaxed) }
    pub fn start(&mut self) {
        self.samples = 0;
        self.late = 0;
        self.failed = 0;
        self.last_warning = None;
        self.start_ms = chrono::Utc::now().timestamp_millis();
        self.first_ms = None;
        self.detail_ms = 0;
        self.previous_ms = 0;
        self.active.store(true, Ordering::Relaxed);
    }
    pub fn stop(&mut self) {self.active.store(false, Ordering::Relaxed);}
    pub fn receive(&mut self, log: &Path, m: &Value, online: bool, timing: PollTiming) -> std::io::Result<()> {
        let now = chrono::Utc::now().timestamp_millis();
        // A queued reply may belong to an earlier recording or have no counters.
        if !timing.recording || (timing.started_ms < self.start_ms && now >= self.start_ms) {
            return Ok(());
        }
        let display_ms = timing.finished.elapsed().as_millis() as u64;
        self.write_sample(log, m, online, now, Some((timing, display_ms)))
    }
    #[cfg(test)]
    fn observe(&mut self, log: &Path, m: &Value, online: bool) -> std::io::Result<()> {
        self.observe_at(log, m, online, chrono::Utc::now().timestamp_millis())
    }
    #[cfg(test)]
    fn observe_at(&mut self, log: &Path, m: &Value, online: bool, now: i64) -> std::io::Result<()> {
        self.write_sample(log, m, online, now, None)
    }
    fn write_sample(&mut self, log: &Path, m: &Value, online: bool, now: i64,
                    timing: Option<(PollTiming, u64)>) -> std::io::Result<()> {
        if !self.enabled() {return Ok(());}
        // Five-second polls need 51,841 observations for 51,840 intervals.
        // Bound a late first poll or resumed machine independently of that span.
        if now < self.start_ms || now - self.start_ms >= RECORD_SPAN_MS + RECORD_GRACE_MS
            || self.samples >= RECORD_LIMIT {
            self.stop();
            return Ok(());
        }
        let first = self.first_ms.unwrap_or(now);
        let gap = if self.previous_ms == 0 {0} else {now - self.previous_ms};
        let detail = online && m["counters"].is_object() && now - self.detail_ms >= 60_000;
        let mut counters = BTreeMap::new();
        if let Some(feeds) = m["counters"].as_object() {
            for (name, row) in feeds {
                if !detail && !matches!(name.as_str(), "Deribit-Perp" | "Deribit-USDC") {continue;}
                if name.is_empty() || name.len()>48 || !name.bytes().all(|c| c.is_ascii_alphanumeric() || b".-/ _".contains(&c)) {continue;}
                let Some(values) = row.as_array() else {continue;};
                if values.len()!=8 || !values[0].is_boolean() ||
                    !values[1..].iter().all(|x| x.is_null() || x.is_u64()) {continue;}
                counters.insert(name, values);
            }
        }
        let mut row = serde_json::json!({
            "v":1, "utcMs":now, "run":self.start_ms, "sample":self.samples+1,
            "online":online, "pollGapMs":gap, "detail":detail, "counters":counters,
            "targetEndMs":first + RECORD_SPAN_MS
        });
        if let Some((t, display_ms)) = timing {
            row["probeStartMs"] = t.started_ms.into();
            row["probeMs"] = t.probe_ms.into();
            row["displayMs"] = display_ms.into();
            if self.samples > 0 {
                row["idleMs"] = t.idle_ms.into();
            }
        }
        if online {
            for key in ["now","uptime","rss","requests","markets","fresh","bookMarkets","scans","quotes"] {
                if let Some(n)=m[key].as_u64() {row[key]=n.into();}
            }
            row["activeRules"]=m["active"].as_array().map_or(0,Vec::len).into();
        }
        let path=log.with_file_name("health.jsonl");
        if path.metadata().is_ok_and(|meta| meta.len()>=32*1024*1024) {
            fs::rename(&path,path.with_extension("previous.jsonl"))?;
        }
        writeln!(fs::OpenOptions::new().create(true).append(true).open(path)?, "{row}")?;
        let late = gap > 8000 || gap < 0;
        self.late += u32::from(late);
        self.failed += u32::from(!online);
        if late || !online {
            let status = if !online {"failed"} else {"late"};
            let mut detail = format!("#{} {status} · {gap} ms interval", self.samples + 1);
            for (key, label) in [("idleMs", "between requests"), ("probeMs", "request"), ("displayMs", "desktop")] {
                if let Some(value) = row[key].as_u64() {
                    detail.push_str(&format!(" · {value} ms {label}"));
                }
            }
            self.last_warning = Some(detail);
        }
        self.first_ms = Some(first);
        self.previous_ms = now;
        if detail {self.detail_ms = now;}
        self.samples += 1;
        if now - first >= RECORD_SPAN_MS || self.samples >= RECORD_LIMIT {self.stop();}
        Ok(())
    }
}

#[test]
fn poll_timings_preserve_real_gaps_and_exclude_older_replies() {
    use std::time::Instant;
    let dir = std::env::temp_dir().join(format!("xa-poll-timing-{}", std::process::id()));
    fs::create_dir(&dir).unwrap();
    let log = dir.join("engine.log");
    let mut recording = HealthLog::default();
    recording.start();
    let first = recording.start_ms;
    let t = Instant::now();
    let ms = Duration::from_millis;
    let make = |when, enabled| PollTiming::new(None, t, t + ms(3), when, enabled);
    let value = serde_json::json!({"pair":"private-market","probeMs":12345,"displayMs":56789});
    recording.receive(&log, &value, true, make(first - 1, true)).unwrap();
    recording.receive(&log, &value, true, make(first, false)).unwrap();
    assert_eq!(recording.samples, 0);
    recording.write_sample(&log, &value, true, first + 7, Some((make(first, true), 4))).unwrap();
    let late = PollTiming::new(Some(t + ms(3)), t + ms(9320), t + ms(9323), first + 9320, true);
    recording.write_sample(&log, &value, true, first + 9357, Some((late, 34))).unwrap();
    let failed = PollTiming::new(Some(t + ms(9323)), t + ms(14323), t + ms(19323), first + 14323, true);
    recording.write_sample(&log, &Value::Null, false, first + 19338, Some((failed, 15))).unwrap();
    let lines = fs::read_to_string(dir.join("health.jsonl")).unwrap();
    assert!(!lines.contains("private-market"));
    let rows: Vec<Value> = lines.lines().map(|s| serde_json::from_str(s).unwrap()).collect();
    assert_eq!(rows.len(), 3);
    assert!(rows[0].get("idleMs").is_none());
    assert_eq!(rows[0]["probeMs"], 3);
    assert_eq!(rows[1]["probeStartMs"], first + 9320);
    assert_eq!(rows[1]["pollGapMs"], 9350);
    assert_eq!(rows[1]["idleMs"], 9317);
    assert_eq!(rows[1]["probeMs"], 3);
    assert_eq!(rows[1]["displayMs"], 34);
    assert_eq!(rows[2]["online"], false);
    assert_eq!(rows[2]["idleMs"], 5000);
    assert_eq!(rows[2]["probeMs"], 5000);
    assert_eq!(rows[2]["displayMs"], 15);
    assert_eq!((recording.late, recording.failed), (2, 1));
    let warning = recording.last_warning.as_deref().unwrap();
    assert!(warning.contains("#3 failed") && warning.contains("5000 ms request") && warning.contains("15 ms desktop"));
    recording.start();
    assert_eq!((recording.late, recording.failed), (0, 0));
    assert!(recording.last_warning.is_none());
    fs::remove_dir_all(dir).unwrap();
}

#[test]
fn private_health_recording_is_bounded_and_window_owned() {
    let dir=std::env::temp_dir().join(format!("xa-check-health-{}",std::process::id()));
    fs::create_dir(&dir).unwrap();
    let log=dir.join("engine.log");
    let path=dir.join("health.jsonl");
    let m=serde_json::json!({"recent":[{"pair":"private-pair"}],"markets":18,
        "active":["private-name"],"now":112,"rss":80,
        "counters":{"Deribit-Perp":[true,0,4,7,1,0,3,1234],
        "Bybit":[false,0,0,0,0,0,0,0],"invalid":[true,0,"private-text",7,1,0,3,1]}});
    let mut sample=HealthLog::default();
    sample.observe(&log,&m,true).unwrap();
    assert!(!path.exists());
    sample.start();
    sample.observe(&log,&m,true).unwrap();
    sample.observe(&log,&m,true).unwrap();
    sample.observe(&log,&Value::Null,false).unwrap();
    sample.stop();
    sample.observe(&log,&m,true).unwrap();
    let text=fs::read_to_string(&path).unwrap();
    assert!(!text.contains("private"));
    let rows: Vec<Value>=text.lines().map(|s|serde_json::from_str(s).unwrap()).collect();
    assert_eq!(rows.len(),3);
    assert_eq!(rows[0]["activeRules"],1);
    assert_eq!(rows[0]["counters"]["Bybit"][0],false);
    assert_eq!(rows[1]["counters"]["Deribit-Perp"][4],1);
    assert!(rows[1]["counters"]["Bybit"].is_null());
    assert_eq!(rows[2]["online"],false);
    sample.start();
    sample.start_ms -= RECORD_SPAN_MS + RECORD_GRACE_MS;
    sample.observe(&log,&m,true).unwrap();
    assert!(!sample.enabled());
    assert_eq!(fs::read_to_string(&path).unwrap(),text);
    fs::remove_dir_all(dir).unwrap();
}

#[test]
fn record_final_poll_after_three_days_and_enforce_independent_limits() {
    let dir=std::env::temp_dir().join(format!("xa-check-final-poll-{}",std::process::id()));
    fs::create_dir(&dir).unwrap();
    let log=dir.join("engine.log");
    let path=dir.join("health.jsonl");
    let mut capture=HealthLog::default();
    let data=serde_json::json!({"counters":{},"rss":42});
    for late in [0, 4317] {
        capture.start();
        assert_eq!(capture.first_ms,None);
        let first=capture.start_ms+1735;
        capture.observe_at(&log,&data,true,first).unwrap();
        let target=first+RECORD_SPAN_MS;
        capture.samples=if late==0 { RECORD_LIMIT-2 } else { 51_600 };
        capture.observe_at(&log,&data,true,target+late-5000).unwrap();
        assert!(capture.enabled());
        capture.observe_at(&log,&data,true,target+late).unwrap();
        assert!(!capture.enabled());
        capture.observe_at(&log,&data,true,target+late+5000).unwrap();
        let rows:Vec<Value>=fs::read_to_string(&path).unwrap().lines()
            .map(|s|serde_json::from_str(s).unwrap()).collect();
        assert_eq!(rows.len(),3);
        assert!(rows.iter().all(|r|r["targetEndMs"]==target));
        assert_eq!(rows[2]["pollGapMs"],5000);
        assert_eq!(rows[2]["utcMs"],target+late);
        if late==0 { assert_eq!(rows[2]["sample"],51_841); }
        fs::remove_file(&path).unwrap();
    }
    for delta in [-1,RECORD_SPAN_MS+RECORD_GRACE_MS] {
        capture.start();
        capture.observe_at(&log,&data,true,capture.start_ms+delta).unwrap();
        assert!(!capture.enabled() && !path.exists());
    }
    capture.start();
    capture.samples=RECORD_LIMIT-1;
    capture.observe_at(&log,&Value::Null,false,capture.start_ms+5000).unwrap();
    assert_eq!(capture.samples,RECORD_LIMIT);
    assert!(!capture.enabled());
    fs::remove_dir_all(dir).unwrap();
}
