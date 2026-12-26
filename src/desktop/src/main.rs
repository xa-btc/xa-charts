#![windows_subsystem = "windows"]
mod monitor;
mod language;
use chrono::Local;
use eframe::egui::{self, Color32, RichText};
use serde_json::Value;
use std::{
    collections::{BTreeMap, VecDeque},
    fs,
    io::{BufRead, BufReader, Write},
    os::windows::process::CommandExt,
    path::{Path, PathBuf},
    process::{Child, Command, Stdio},
    sync::{Arc, atomic::{AtomicBool, Ordering}, mpsc::{self, Receiver, Sender}},
    thread,
    time::Duration,
};

const VERSION_LABEL: &str = concat!("v", env!("CARGO_PKG_VERSION"));
const EDITION: &str = env!("XA_EDITION");
const LOCAL_ADDR: &str = concat!("127.0.0.1:",env!("XA_LOCAL"));
const REMOTE_ADDR: &str = concat!("127.0.0.1:",env!("XA_REMOTE"));
const LOCAL: &str = concat!("http://127.0.0.1:",env!("XA_LOCAL"));
const REMOTE: &str = concat!("http://127.0.0.1:",env!("XA_REMOTE"));
const GREEN: Color32 = Color32::from_rgb(97, 225, 185);
const RED: Color32 = Color32::from_rgb(255, 130, 134);
const BLUE: Color32 = Color32::from_rgb(128, 192, 255);

const OPEN_PREF: &str = "data/auto-open-browser.json";

fn browser_preference(root: &Path) -> std::io::Result<bool> {
    match fs::read(root.join(OPEN_PREF)) {
        Ok(bytes) => serde_json::from_slice::<bool>(&bytes)
            .map_err(|_| std::io::Error::from(std::io::ErrorKind::InvalidData)),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(true),
        Err(e) => Err(e),
    }
}

fn save_browser_preference(root: &Path, enabled: bool) -> std::io::Result<()> {
    let path = root.join(OPEN_PREF);
    fs::create_dir_all(path.parent().unwrap())?;
    let temp = path.with_extension(format!("{}.tmp", std::process::id()));
    let mut file = fs::File::create_new(&temp)?;
    let result = writeln!(file, "{enabled}").and_then(|_| file.sync_all());
    drop(file);
    let result = result.and_then(|_| fs::rename(&temp, &path));
    if result.is_err() {
        let _ = fs::remove_file(temp);
    }
    result
}

// Monitor and smoke modes have their own engine lifetime. Suppressing the
// browser must never suppress a regular launch of the local scanner.
#[derive(Default)]
struct Startup {
    start_engine: bool,
    smoke: bool,
    may_open: bool,
}
impl Startup {
    fn parse(args: impl Iterator<Item = String>) -> Self {
        let args: Vec<_> = args.collect();
        let has = |flag: &str| args.iter().any(|s| s == flag);
        let smoke = has("--smoke") || has("--offline-smoke");
        let regular = !has("--monitor") && !smoke;
        Self {
            start_engine: regular || has("--offline-smoke"),
            smoke,
            may_open: regular && !has("--no-browser"),
        }
    }
    fn open_once(&mut self, enabled: bool) -> bool {
        std::mem::take(&mut self.may_open) && enabled
    }
}

fn safe(line: &str) -> String {
    let lower = line.to_lowercase();
    if line.starts_with("XA Charts · http://127.0.0.1:") {
        return "XA Charts local listener started".into();
    }
    // Keep host identities and absolute filesystem paths out of diagnostics.
    let path = lower.as_bytes().windows(3).any(|part|
        part[0].is_ascii_alphabetic() && part[1] == b':' && matches!(part[2], b'/' | b'\\')
    ) || lower.contains(r"\\") || lower.contains("/users/") || lower.contains("/home/");
    if path || lower.contains('@') || [
        "token",
        "secret",
        "password",
        "authorization",
        "webhook",
        "api_key",
        "apikey",
        "bearer ",
        "://",
        "cookie",
        "chat_id",
        "private key",
    ]
    .iter()
    .any(|k| lower.contains(k))
    {
        return "[sensitive detail omitted]".into();
    }
    line.chars().filter(|c| !c.is_control()).take(500).collect()
}
fn target_valid(s: &str) -> bool {
    let Some((user, host)) = s.split_once('@') else {
        return false;
    };
    [user, host].iter().all(|part| {
        !part.is_empty()
            && part.len() < 254
            && part.as_bytes()[0].is_ascii_alphanumeric()
            && part
                .bytes()
                .all(|b| b.is_ascii_alphanumeric() || b"._-".contains(&b))
    })
}
fn log_file(path: &Path, line: &str) -> std::io::Result<()> {
    if path.metadata().is_ok_and(|m| m.len() > 4_000_000) {
        fs::rename(path, path.with_extension("previous.log"))?;
    }
    writeln!(
        fs::OpenOptions::new()
            .create(true)
            .append(true)
            .open(path)?,
        "{line}"
    )
}
enum Event {
    Line(bool, String),
    Remote(u32, bool),
    LocalOpen(String, Result<(), &'static str>),
    State(Result<(String, BTreeMap<String, String>, Value), String>, monitor::PollTiming),
}
fn watch(reader: impl std::io::Read + Send + 'static, tx: Sender<Event>, error: bool) {
    thread::spawn(move || {
        for line in BufReader::new(reader).lines().map_while(Result::ok) {
            if tx.send(Event::Line(error, safe(&line))).is_err() {
                break;
            }
        }
    });
}
fn ssh_command(target: &str, port: u16) -> Command {
    let ssh = PathBuf::from(std::env::var_os("SystemRoot").unwrap_or("C:\\Windows".into()))
        .join("System32/OpenSSH/ssh.exe");
    let mut command = Command::new(ssh);
    command.args([
        "-F",
        "none",
        "-N",
        "-T",
        "-o",
        "StrictHostKeyChecking=yes",
        "-o",
        "BatchMode=yes",
        "-o",
        "ExitOnForwardFailure=yes",
        "-o",
        "ConnectTimeout=10",
        "-o",
        "ServerAliveInterval=20",
        "-o",
        "ForwardAgent=no",
        "-p",
        &port.to_string(),
        "-L",
        &format!("{REMOTE_ADDR}:{LOCAL_ADDR}"),
        target,
    ]);
    command
}
const STALE: &str = "Engine update required. Close the desktop that owns this engine, then reopen XA Charts.";
fn check_identity(state: &Value) -> Result<(), &'static str> {
    if state["application"] != "XA Charts" || state["edition"] != EDITION {
        return Err("Unexpected service on this port");
    }
    if state["restartRequired"] == true {
        return Err(STALE);
    }
    if state["restartRequired"] != false || !state["serviceVersion"].as_str().is_some_and(|s| !s.is_empty()) {
        return Err("Cannot verify the engine version. Check the installation.");
    }
    Ok(())
}
fn ready(url: &str) -> bool {
    check_service(url).is_ok()
}
fn check_service(url: &str) -> Result<(), &'static str> {
    let response = ureq::AgentBuilder::new()
        .timeout(Duration::from_secs(3))
        .redirects(0)
        .build()
        .get(&format!("{url}/api/state?version=1&edition=1"))
        .call();
    let state = response
        .ok()
        .and_then(|r| r.into_json::<Value>().ok())
        .ok_or("Cannot reach the chart service. Check the engine and try again.")?;
    check_identity(&state)
}
fn engine_command(root: &Path, port: u16) -> Command {
    let runtime = root.join("runtime/node.exe");
    let mut cmd = if runtime.is_file() { Command::new(runtime) } else { Command::new("node.exe") };
    for (key, _) in std::env::vars_os() {
        let upper = key.to_string_lossy().to_ascii_uppercase();
        if upper.starts_with("XIEW_") || upper=="NODE_OPTIONS" {
            cmd.env_remove(key);
        }
    }
    if std::env::args().any(|a| a == "--offline" || a == "--offline-smoke") {
        cmd.env("XIEW_FEEDS","off");
    }
    cmd
        .arg(root.join("src/server.js"))
        .env("PORT", port.to_string())
        .current_dir(root);
    cmd
}
fn launch(cmd: &mut Command, tx: Sender<Event>) -> std::io::Result<Child> {
    let mut child = cmd
        .creation_flags(0x08000000)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()?;
    watch(child.stdout.take().unwrap(), tx.clone(), false);
    watch(child.stderr.take().unwrap(), tx, true);
    Ok(child)
}
fn probe(
    url: &str,
    revision: &mut String,
    counters: bool,
) -> Result<(String, BTreeMap<String, String>, Value), String> {
    let agent = ureq::AgentBuilder::new()
        .timeout(Duration::from_secs(5))
        .redirects(0)
        .build();
    let mut state: Value = agent
        .get(&format!(
            "{url}/api/state?monitor=1&catalogRevision={revision}{}", if counters {"&counters=1"} else {""}
        ))
        .call()
        .map_err(|_| "Service unavailable".to_owned())?
        .into_json()
        .map_err(|_| "Invalid service response")?;
    if state["application"] != "XA Charts" || state["edition"]!=EDITION {
        return Err("Unexpected service on this port".into());
    }
    if let Some(id) = state["catalogRevision"]
        .as_str()
        .filter(|s| s.bytes().all(|b| b.is_ascii_hexdigit() || b == b'-'))
    {
        *revision = id.to_string();
    }
    let mut health = BTreeMap::new();
    if let Some(items) = state["health"].as_object() {
        for (key, value) in items {
            health.insert(safe(key), safe(value.as_str().unwrap_or("Unknown")));
        }
    }
    if let Some(map) = state.as_object_mut() {
        map.retain(|k, _| {
            matches!(
                k.as_str(),
                "monitor"
                    | "rules"
                    | "ruleActivity"
                    | "deliveryStatus"
                    | "library"
                    | "channels"
                    | "pineRealtime"
            )
        });
    }
    Ok((
        format!(
            "{} rules    ·    {} indicators    ·    {} notification channels",
            state["rules"].as_array().map_or(0, Vec::len),
            state["library"],
            state["channels"].as_array().map_or(0, Vec::len)
        ),
        health,
        state,
    ))
}
struct App {
    lang: language::Language,
    board: monitor::Board,
    capture: monitor::HealthLog,
    mark: egui::TextureHandle,
    root: PathBuf,
    log: PathBuf,
    tx: Sender<Event>,
    rx: Receiver<Event>,
    engine: Option<Child>,
    tunnel: Option<Child>,
    online: bool,
    status: String,
    health: BTreeMap<String, String>,
    lines: VecDeque<(bool, String)>,
    filter: String,
    errors: bool,
    remote: String,
    ssh_port: u16,
    remote_ready: bool,
    next_check: std::time::Instant,
    smoke: bool,
    smoke_start: std::time::Instant,
    sharing: bool,
    startup: Startup,
    auto_browser: bool,
    checking_open: bool,
    open_error: Option<&'static str>,
    preference_error: bool,
    log_error: String,
}
impl App {
    fn new(ctx: &egui::Context, root: PathBuf, log: PathBuf, tx: Sender<Event>, rx: Receiver<Event>) -> Self {
        let startup = Startup::parse(std::env::args().skip(1));
        let preference = browser_preference(&root);
        Self {
            lang: language::Language::new(&root,ctx),
            board: Default::default(),
            capture: Default::default(),
            mark: ctx.load_texture(
                "XA Charts",
                egui::ColorImage::from_rgba_unmultiplied(
                    [128, 128],
                    include_bytes!(concat!(env!("OUT_DIR"), "/xa.rgba")),
                ),
                egui::TextureOptions::LINEAR,
            ),
            root,
            log,
            tx,
            rx,
            engine: None,
            tunnel: None,
            online: false,
            status: "Checking local service…".into(),
            health: BTreeMap::new(),
            lines: VecDeque::new(),
            filter: String::new(),
            errors: false,
            remote: String::new(),
            ssh_port: 22,
            remote_ready: false,
            next_check: std::time::Instant::now(),
            smoke_start: std::time::Instant::now(),
            smoke: startup.smoke,
            sharing: false,
            startup,
            checking_open: false,
            open_error: None,
            preference_error: preference.is_err(),
            auto_browser: preference.unwrap_or(false),
            log_error: String::new(),
        }
    }
    fn record(&mut self, error: bool, msg: impl AsRef<str>) {
        let line = format!(
            "{}  {}  {}",
            Local::now().format("%F %T"),
            if error { "ERROR" } else { "INFO " },
            safe(msg.as_ref())
        );
        if let Err(e) = log_file(&self.log, &line) {
            self.log_error = e.to_string();
        }
        if self.lines.len() >= 2500 {
            self.lines.pop_front();
        }
        self.lines.push_back((error, line));
    }
    fn start(&mut self) {
        if self.engine.is_some() || self.online {
            return;
        }
        if std::net::TcpListener::bind(LOCAL_ADDR).is_err() {
            self.record(
                false,
                "Port in use. Checking for a running XA Charts engine",
            );
            return;
        }
        if !self.root.join("src/server.js").is_file() {
            self.record(true, "Install XA Charts.exe in the folder containing src/server.js");
            return;
        }
        match launch(&mut engine_command(&self.root, env!("XA_LOCAL").parse().unwrap()), self.tx.clone()) {
            Ok(child) => {
                self.record(false, format!("Started local engine · PID {}", child.id()));
                self.engine = Some(child);
            }
            Err(e) => self.record(true, format!("Could not start Node.js 24 or newer · {e}")),
        }
    }
    fn connect(&mut self) {
        if !target_valid(&self.remote) {
            self.record(true, "Enter a valid SSH destination in user@host form");
            return;
        }
        if std::net::TcpListener::bind(REMOTE_ADDR).is_err() {
            self.record(true, format!("{REMOTE_ADDR} is occupied"));
            return;
        }
        let mut command = ssh_command(&self.remote, self.ssh_port);
        match launch(&mut command, self.tx.clone()) {
            Ok(child) => {
                self.tunnel = Some(child);
                self.record(
                    false,
                    "SSH started. Open remote when the connection is ready.",
                );
            }
            Err(e) => self.record(true, format!("Windows OpenSSH unavailable · {e}")),
        }
    }
    fn disconnect(&mut self) {
        self.remote_ready = false;
        if let Some(mut child) = self.tunnel.take() {
            let _ = child.kill();
            let _ = child.wait();
            self.record(false, "SSH disconnected");
        }
    }
    fn open_local(&mut self, url: &str) {
        if self.checking_open {
            return;
        }
        self.checking_open = true;
        self.open_error = None;
        let tx = self.tx.clone();
        let target = url.to_owned();
        thread::spawn(move || {
            let _ = tx.send(Event::LocalOpen(target, check_service(LOCAL)));
        });
    }
    fn open(&mut self, url: &str) {
        if let Err(e) = open::that(url) {
            self.record(true, format!("Cannot open workspace · {e}"))
        }
    }
    fn poll(&mut self) {
        if let Some(Ok(Some(status))) = self.engine.as_mut().map(Child::try_wait) {
            self.engine = None;
            self.record(!status.success(), format!("Engine exited · {status}"));
        }
        if let Some(Ok(Some(status))) = self.tunnel.as_mut().map(Child::try_wait) {
            self.tunnel = None;
            self.remote_ready = false;
            self.record(!status.success(), format!("SSH exited · {status}"));
        }
        if let Some(child) = &self.tunnel {
            if self.next_check <= std::time::Instant::now() {
                self.next_check = std::time::Instant::now() + Duration::from_secs(5);
                let pid = child.id();
                let tx = self.tx.clone();
                thread::spawn(move || {
                    let _ = tx.send(Event::Remote(pid, ready(REMOTE)));
                });
            }
        }
        while let Ok(event) = self.rx.try_recv() {
            match event {
                Event::LocalOpen(url, result) => {
                    self.checking_open = false;
                    match result {
                        Ok(()) if self.online => self.open(&url),
                        Ok(()) => self.record(true, "Engine disconnected before opening charts"),
                        Err(message) => {
                            self.open_error = Some(message);
                            self.record(true, message);
                        }
                    }
                }
                Event::Remote(pid, ok) => {
                    if self.tunnel.as_ref().is_some_and(|child| child.id() == pid)
                        && self.remote_ready != ok
                    {
                        self.remote_ready = ok;
                        self.record(
                            !ok,
                            if ok {
                                "Remote XA Charts verified"
                            } else {
                                "Remote engine is unavailable"
                            },
                        );
                    }
                }
                Event::Line(error, line) => self.record(error, line),
                Event::State(result, timing) => {
                    let online = result.is_ok();
                    let (status, health, data) =
                        result.unwrap_or_else(|e| (e, BTreeMap::new(), Value::Null));
                    if let Err(error) = self.capture.receive(&self.log, &data["monitor"], online, timing) {
                        self.capture.stop();
                        self.record(true, format!("Health recording stopped · {error}"));
                    }
                    self.board.ingest(data);
                    if self.status != status || online != self.online {
                        self.record(!online, &status);
                    }
                    self.status = status;
                    self.online = online;
                    // A missed monitor poll is not a state change for every feed.
                    // Keep the last successful sample for the next comparison.
                    if !online {
                        continue;
                    }
                    for (name, value) in &health {
                        if self.health.get(name) != Some(value) {
                            let failed = monitor::failed(value);
                            self.record(failed, format!("{name} · {value}"));
                        }
                    }
                    self.health = health;
                    if self.startup.open_once(self.auto_browser) {
                        self.record(false, "Checking engine before opening charts");
                        self.open_local(LOCAL);
                    }
                }
            }
        }
    }
    fn visible(&self) -> impl DoubleEndedIterator<Item = &(bool, String)> {
        let needle = self.filter.to_lowercase();
        self.lines.iter().filter(move |(error, line)| {
            (!self.errors || *error) && (needle.is_empty() || self.lang.line(line).to_lowercase().contains(&needle))
        })
    }
    fn export(&self) -> String {
        if !self.board.logs && !self.smoke {
            return self.report();
        }
        self.visible()
            .map(|(_, line)| self.lang.line(line))
            .collect::<Vec<_>>()
            .join("\r\n")
    }
}
impl Drop for App {
    fn drop(&mut self) {
        self.disconnect();
        if let Some(mut child) = self.engine.take() {
            let _ = child.kill();
            let _ = child.wait();
            self.record(false, "Local engine stopped with XA Charts");
        }
    }
}
impl eframe::App for App {
    fn update(&mut self, ctx: &egui::Context, _: &mut eframe::Frame) {
        self.lang.refresh(&self.root,ctx);
        self.poll();
        if self.smoke && (self.smoke_start.elapsed() > Duration::from_secs(20) || self.online || (self.engine.is_none() && self.status != "Checking local service…")) {
            let _ = fs::write(self.root.join(".runtime/desktop-smoke.log"), self.export());
            ctx.send_viewport_cmd(egui::ViewportCommand::Close);
        }
        ctx.request_repaint_after(Duration::from_millis(350));
        self.draw_panel(ctx);
    }
}
impl App {
    fn draw_panel(&mut self, ctx: &egui::Context) {
        let lang=self.lang.display.clone();
        let t=|key:&'static str|lang.get(key).map(String::as_str).unwrap_or(key);
        egui::CentralPanel::default().show(ctx, |ui| {
            ui.spacing_mut().item_spacing = egui::vec2(9.0, 8.0);
            ui.add_space(8.0);
            ui.with_layout(egui::Layout::right_to_left(egui::Align::Min), |ui| {
                ui.scope(|ui| {self.lang.picker(ui,&self.root);});
                let width = ui.available_width();
                ui.allocate_ui_with_layout(egui::vec2(width, 36.),egui::Layout::left_to_right(egui::Align::Center).with_main_wrap(true),|ui| {
                    ui.image((self.mark.id(),egui::vec2(36.,36.)));
                    ui.heading(t("XA Charts   /   Market engine"));
                    ui.label(RichText::new(VERSION_LABEL).color(BLUE));
                    ui.separator();
                    let (color, state) = if self.online {(GREEN, t("CONNECTED"))} else {(BLUE, t("WAITING"))};
                    ui.colored_label(color, state);
                    if ui.add_enabled(self.online && !self.checking_open, egui::Button::new(t("Open charts"))).clicked() {
                        self.open_local(LOCAL);
                    }
                    let mut auto = self.auto_browser;
                    if ui.checkbox(&mut auto, t("Auto open in browser"))
                        .on_hover_text(t("Open charts once at startup. The engine and alerts keep running with this off."))
                        .changed() {
                        self.preference_error = save_browser_preference(&self.root, auto).is_err();
                        if !self.preference_error {
                            self.auto_browser = auto;
                            self.record(false, if auto {t("Browser auto-open enabled")} else {t("Browser auto-open disabled")});
                        }
                    }
                    if ui.add_enabled(self.online && !self.checking_open, egui::Button::new(t("Data sources"))).clicked() {
                        self.open_local(&format!("{LOCAL}/?sources=1"));
                    }
                    if !self.online && self.engine.is_none() && ui.button(t("Start engine")).clicked() {
                        self.start();
                    }
                    ui.toggle_value(&mut self.sharing, t("Remote access"));
                    let mut enabled = self.capture.enabled();
                    if ui.checkbox(&mut enabled, t("Record health"))
                        .on_hover_text(t("Local counters only. Records through the first poll at 72 hours, with a one-minute startup and polling allowance. Closing the desktop stops recording. Open Log folder to inspect health.jsonl."))
                        .changed() {
                        if enabled {self.capture.start()} else {self.capture.stop()}
                    }
                    if enabled {ui.weak(format!("{} {}", self.capture.samples,t("samples")));}
                    if let Some(detail) = &self.capture.last_warning {
                        let detail=self.lang.render(&self.lang.warning(detail)).into_owned();
                        ui.colored_label(Color32::from_rgb(250, 190, 90),
                            format!("{} {} · {} {}", self.capture.late,t("late"), self.capture.failed,t("failed")))
                            .on_hover_text(format!("{}\n{detail}",t("Intervals over eight seconds or clock reversals count as late. A failed request can also be late.")));
                    }
                });
            });
            ui.horizontal_wrapped(|ui|{
                if self.lang.save_error {ui.colored_label(RED,format!("{} · data/language.txt",t("Error")));}
                ui.label(self.lang.render(&self.lang.status(&self.status)).as_ref());
                if let Some(engine)=&self.engine {ui.weak(format!("PID {}   ·   {LOCAL_ADDR}   ·   {}",engine.id(),t("5s updates")));}
            });
            ui.weak(if self.engine.is_some() {
                t("Closing this window stops the local engine and scanner.")
            } else if self.online {
                t("The local engine is running independently of this window.")
            } else {
                t("Start a local engine or connect to a trusted server.")
            });
            if let Some(message) = self.open_error {
                ui.colored_label(RED, self.lang.show(message));
            }
            if self.preference_error {
                ui.colored_label(RED, t("Could not read or save Auto open in browser. Check the local data folder."));
            }
            if self.sharing {
                ui.separator();
                ui.label(format!("{} · {LOCAL_ADDR}",t("Private SSH connection")));
                ui.weak(t("Requires OpenSSH, a verified host key and key-based login. Remote users have full workspace access."));
                ui.horizontal_wrapped(|ui| {
                    ui.add_enabled(self.tunnel.is_none(), egui::TextEdit::singleline(&mut self.remote).hint_text("user@host"));
                    ui.add_enabled(self.tunnel.is_none(), egui::DragValue::new(&mut self.ssh_port).range(1..=65535).prefix(format!("{} ",t("Port"))));
                    if self.tunnel.is_some() {
                        if ui.add_enabled(self.remote_ready, egui::Button::new(t("Open remote"))).clicked() {
                            self.open(REMOTE);
                        }
                        if ui.button(t("Disconnect")).clicked() {self.disconnect();}
                    } else if ui.add_enabled(target_valid(&self.remote) && self.ssh_port > 0,
                        egui::Button::new(t("Connect"))).on_disabled_hover_text(t("Enter user@host and an SSH port")).clicked() {
                        self.connect();
                    }
                });
            }
            ui.separator();
            ui.horizontal_wrapped(|ui| {
                ui.selectable_value(&mut self.board.logs,false,t("Operations"));
                ui.selectable_value(&mut self.board.logs,true,t("Engine log"));
                if self.board.logs {ui.checkbox(&mut self.board.follow,t("Follow"));}
                ui.add(egui::TextEdit::singleline(&mut self.filter).hint_text(t("Filter activity")).desired_width(145.0));
                ui.checkbox(&mut self.errors, t("Errors only"));
                if ui.button(t("Copy")).clicked() {ctx.copy_text(self.export());}
                if ui.button(if self.board.logs {t("Export log")} else {t("Export view")}).clicked() {
                    let name=format!("XA-Charts-{}.log",Local::now().format("%Y%m%d-%H%M%S"));
                    if let Some(path)=rfd::FileDialog::new().set_file_name(name).save_file(){
                        match fs::write(path,self.export()){
                            Ok(())=>self.record(false,t("Export complete")),
                            Err(e)=>self.record(true,e.to_string())
                        }
                    }
                }
                let label = if t("Open") == "Open" && t("Indicators") == "Indicators" {
                    "Open Indicators folder".to_owned()
                } else {
                    format!("{} · {} (Indicators/)", t("Open"), t("Indicators"))
                };
                if ui.button(label)
                    .on_hover_text(format!("{} .pine → Indicators/ → {}", t("Copy"), t("Refresh")))
                    .clicked()
                {
                    let dir = self.root.join("Indicators");
                    if let Err(e) = fs::create_dir_all(&dir).and_then(|_| open::that(&dir)) {
                        self.record(true, e.to_string());
                    }
                }
                if ui.button(t("Log folder")).clicked() {
                    if let Err(e)=open::that(self.log.parent().unwrap()){self.record(true,e.to_string());}
                }
            });
            if !self.log_error.is_empty(){ui.colored_label(RED,safe(&self.log_error));}
            ui.separator();
            if !self.board.logs {self.dashboard(ui); return;}
            egui::ScrollArea::vertical().stick_to_bottom(self.board.follow).show(ui,|ui|{
                for (error,line) in self.visible(){
                    ui.label(RichText::new(self.lang.render(&self.lang.line(line)).as_ref()).monospace().color(if *error{RED}else{BLUE}));
                }
            });
        });
    }
}
fn main() -> eframe::Result {
    let root = std::env::current_exe()
        .unwrap()
        .parent()
        .unwrap()
        .ancestors().take(6)
        .find(|dir| dir.join("src/server.js").is_file() && dir.join("config/app.json").is_file())
        .expect("XA Charts requires src/server.js and config/app.json")
        .to_path_buf();
    let dir = root.join(".runtime/logs");
    let _ = fs::create_dir_all(&dir);
    let log = dir.join("engine.log");
    let panic_log = log.clone();
    std::panic::set_hook(Box::new(move |info| {
        let _ = log_file(
            &panic_log,
            &format!("{} ERROR {}", Local::now(), safe(&info.to_string())),
        );
    }));
    let icon = egui::IconData {
        rgba: include_bytes!(concat!(env!("OUT_DIR"), "/xa.rgba")).to_vec(),
        width: 128,
        height: 128,
    };
    let options = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_title(format!("XA Charts {VERSION_LABEL}"))
            .with_icon(icon)
            .with_inner_size([1410., 940.])
            .with_min_inner_size([870., 560.]),
        ..Default::default()
    };
    eframe::run_native(
        "XA Charts",
        options,
        Box::new(move |cc| {
            let mut theme = egui::Visuals::dark();
            theme.panel_fill = Color32::from_rgb(10, 17, 27);
            theme.widgets.inactive.bg_fill = Color32::from_rgb(31, 46, 64);
            theme.selection.bg_fill = Color32::from_rgb(29, 76, 95);
            theme.widgets.noninteractive.fg_stroke.color = Color32::from_rgb(214, 226, 241);
            theme.widgets.inactive.fg_stroke.color = Color32::from_rgb(206, 222, 239);
            theme.override_text_color = None;
            cc.egui_ctx.set_visuals(theme);
            let (tx, rx) = mpsc::channel();
            let mut app = App::new(&cc.egui_ctx, root, log, tx.clone(), rx);
            app.record(false, "XA Charts desktop started");
            if !app.auto_browser || !app.startup.may_open {
                app.record(false, "Browser auto-open disabled for this launch");
            }
            if app.startup.start_engine {
                app.start();
            }
            if std::env::args().any(|a| a=="--record-health") {app.capture.start();}
            let capture = app.capture.active.clone();
            let repaint = cc.egui_ctx.clone();
            let mut revision = String::new();
            let mut previous = None;
            thread::spawn(move || loop {
                let start = std::time::Instant::now();
                let started_ms = chrono::Utc::now().timestamp_millis();
                let probing = capture.load(Ordering::Relaxed);
                let result = probe(LOCAL, &mut revision, probing);
                let end = std::time::Instant::now();
                let timing = monitor::PollTiming::new(previous, start, end, started_ms, probing);
                previous = Some(end);
                if tx.send(Event::State(result, timing)).is_err() {
                    break;
                }
                repaint.request_repaint();
                thread::sleep(Duration::from_secs(5));
            });
            Ok(Box::new(app))
        }),
    )
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn browser_preference_does_not_control_engine_or_reopen_on_reconnect() {
        let dir = std::env::temp_dir().join(format!("xa-browser-{}", std::process::id()));
        fs::create_dir(&dir).unwrap();
        assert!(browser_preference(&dir).unwrap());
        let modes = [
            (vec![], true, true),
            (vec!["--record-health"], true, true),
            (vec!["--offline"], true, true),
            (vec!["--record-health", "--no-browser"], true, false),
            (vec!["--monitor"], false, false),
            (vec!["--smoke"], false, false),
            (vec!["--offline-smoke"], true, false),
        ];
        for enabled in [false,true,false] {
            save_browser_preference(&dir, enabled).unwrap();
            assert_eq!(browser_preference(&dir).unwrap(),enabled);
            for (flags,engine,allow) in &modes {
                let mut s=Startup::parse(flags.iter().map(|f| f.to_string()));
                assert_eq!(s.start_engine,*engine);
                assert_eq!(s.open_once(browser_preference(&dir).unwrap()),enabled && *allow);
                assert!(!s.open_once(true));
            }
        }
        fs::write(dir.join(OPEN_PREF), b"\"false\"").unwrap();
        let ctx=egui::Context::default();
        let (tx,rx)=mpsc::channel();
        let app=App::new(&ctx,dir.clone(),dir.join("engine.log"),tx,rx);
        assert!(!app.auto_browser && app.preference_error);
        fs::remove_dir_all(dir).unwrap();
    }
    #[test]
    #[ignore = "requires a dedicated loopback SSH test server and pinned test keys"]
    fn private_tunnel() {
        let port = std::env::var("XA_TEST_PORT").unwrap().parse().unwrap();
        let cmd = ssh_command("tester@127.0.0.1", port);
        let args: Vec<_> = cmd.get_args().map(|a| a.to_owned()).collect();
        let mut test = Command::new(cmd.get_program());
        test.args([
            "-o",
            "UserKnownHostsFile=../.runtime/ssh-test/hosts",
            "-o",
            "IdentitiesOnly=yes",
            "-i",
            "../.runtime/ssh-test/key",
        ])
        .args(args);
        let mut child = test.spawn().unwrap();
        let ok = (0..20).any(|_| {
            thread::sleep(Duration::from_millis(250));
            ready(REMOTE)
        });
        let _ = child.kill();
        let _ = child.wait();
        assert!(ok);
    }
    #[test]
    fn start_isolated_engine_and_collect_logs() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).ancestors().nth(2).unwrap();
        let data = std::env::temp_dir().join(format!("xa-monitor-test-{}", std::process::id()));
        fs::create_dir(&data).unwrap();
        let port = std::net::TcpListener::bind("127.0.0.1:0")
            .unwrap()
            .local_addr()
            .unwrap()
            .port();
        let url = format!("http://127.0.0.1:{port}");
        let mut cmd = engine_command(root, port);
        // Use an isolated working directory with no installation .env or notification settings.
        cmd.current_dir(&data)
            .env_clear()
            .env("SystemRoot", std::env::var_os("SystemRoot").unwrap())
            .env("PATH", std::env::var_os("PATH").unwrap())
            .env("PORT", port.to_string())
            .env("XIEW_DATA", &data)
            .env("XIEW_FEEDS", "off")
            .env("XIEW_INDICATORS", &data);
        let (tx, rx) = mpsc::channel();
        let mut child = launch(&mut cmd, tx).unwrap();
        let started=(0..60).any(|_|matches!(rx.recv_timeout(Duration::from_millis(250)),Ok(Event::Line(false,line)) if line.contains("XA Charts") || line.contains("sensitive detail")));
        let result = probe(&url, &mut String::new(), true);
        let _ = child.kill();
        let _ = child.wait();
        fs::remove_dir_all(&data).unwrap();
        assert!(started);
        let (status, _, state) = result.unwrap();
        assert!(status.contains("0 rules"));
        assert!(state["monitor"]["requests"].as_u64().unwrap() > 0);
        assert_eq!(state["monitor"]["active"], serde_json::json!([]));
        assert!(state["monitor"]["counters"].is_object());
        assert!(state.get("catalogs").is_none());
    }
    #[test]
    fn local_open_requires_current_version() {
        let mut state = serde_json::json!({"application":"XA Charts","edition":EDITION,"serviceVersion":"v1","restartRequired":false});
        assert_eq!(check_identity(&state), Ok(()));
        state["restartRequired"] = Value::Bool(true);
        assert_eq!(check_identity(&state), Err(STALE));
        state["restartRequired"] = Value::Null;
        assert!(check_identity(&state).is_err());
        state["restartRequired"] = Value::Bool(false);
        state["serviceVersion"] = Value::String(String::new());
        assert!(check_identity(&state).is_err());
    }
    #[test]
    fn refuse_other_editions_even_on_a_valid_loopback_listener() {
        use std::io::Read;
        let listener=std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let url=format!("http://{}",listener.local_addr().unwrap());
        let worker=thread::spawn(move || {
            for _ in 0..2 {
                let (mut s,_) = listener.accept().unwrap();
                // Consume the request before closing so Windows does not reset the reply.
                s.set_read_timeout(Some(Duration::from_secs(3))).unwrap();
                let mut headers = [0; 4096];
                let mut used = 0;
                while !headers[..used].ends_with(b"\r\n\r\n") {
                    assert!(used < headers.len(), "Oversized test request");
                    let count = s.read(&mut headers[used..]).unwrap();
                    assert!(count > 0, "Incomplete test request");
                    used += count;
                }
                assert!(headers[..used].starts_with(b"GET /api/state?"));
                let body=r#"{"application":"XA Charts","edition":"next","restartRequired":false}"#;
                write!(s,"HTTP/1.1 200 OK\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",body.len(),body).unwrap();
            }
        });
        assert!(!ready(&url));
        assert_eq!(probe(&url,&mut String::new(),false).unwrap_err(),"Unexpected service on this port");
        worker.join().unwrap();
    }
    #[test]
    fn rates_and_http_errors() {
        let mut b = monitor::Board::default();
        b.ingest(serde_json::json!({"monitor":{"quotes":10,"now":1000}}));
        b.ingest(serde_json::json!({"monitor":{"quotes":30,"now":6000}}));
        assert_eq!(b.rate, "4.0/s");
        assert!(monitor::failed("api.bybit.com HTTP 403"));
        assert!(monitor::failed("HTTP 451"));
        assert!(!monitor::failed("Connected"));
    }
    #[test]
    fn rotate_log() {
        let dir = std::env::temp_dir().join(format!("xa-rotate-{}", std::process::id()));
        fs::create_dir(&dir).unwrap();
        let log = dir.join("engine.log");
        fs::File::create(&log).unwrap().set_len(4_000_001).unwrap();
        log_file(&log, "verified").unwrap();
        assert_eq!(fs::read_to_string(&log).unwrap().trim(), "verified");
        assert!(dir.join("engine.previous.log").exists());
        fs::remove_dir_all(dir).unwrap();
    }
    #[test]
    fn validate_target() {
        assert!(target_valid("trader@charts.local"));
        for bad in [
            "-oProxyCommand=foo",
            "a@-L",
            "a@localhost x",
            "a@b@c",
            "a@b:22",
        ] {
            assert!(!target_valid(bad));
        }
    }
    #[test]
    fn offline_monitor_activity_coverage() {
        let (tx, rx) = mpsc::channel();
        let mut app = App::new(&egui::Context::default(), PathBuf::new(), PathBuf::new(), tx, rx);
        app.errors = true;
        app.filter = "socket".into();
        app.lines.push_back((true, "socket lost".into()));
        app.lines.push_back((true, "irrelevant".into()));
        for _ in 0..110 { app.lines.push_back((false, "socket connected".into())); }
        for (uptime, rss) in [(0, 300), (5, 500), (10, 320)] {
            app.board.ingest(serde_json::json!({"monitor":{"uptime":uptime,"rss":rss}}));
        }
        let report = app.report();
        assert!(report.contains("socket lost") && report.contains("1 matching of 112"));
        assert!(!report.contains("irrelevant") && !report.contains("socket connected"));
        assert!(report.contains("0  3  300  500  320"));
        for h in 1..=73 {
            app.board.ingest(serde_json::json!({"monitor":{"uptime":h*3600,"rss":301}}));
        }
        assert!(!app.report().contains("0  3  300  500  320"));
        app.board.ingest(serde_json::json!({"monitor":{"uptime":2,"rss":100}}));
        assert!(!app.report().contains("301  301  301"));
    }
    #[test]
    fn offline_monitor_render_and_export() {
        let ctx = egui::Context::default();
        let (tx, rx) = mpsc::channel();
        let mut app = App::new(&ctx, PathBuf::new(), PathBuf::new(), tx, rx);
        assert!(!app.sharing && app.engine.is_none() && app.tunnel.is_none());
        app.capture.samples = 9;
        app.capture.late = 1;
        app.capture.last_warning = Some("#8 late · 9355 ms interval".into());
        let report = app.report();
        assert!(report.contains("9 recorded · 1 late · 0 failed") && report.contains("9355 ms interval"));
        app.online = true;
        app.status = "0 rules    ·    0 indicators    ·    0 notification channels".into();
        app.board.ingest(serde_json::json!({
            "monitor":{"uptime":17,"markets":0,"fresh":0,"rss":35,"active":[]},
            "rules":[], "library":0, "deliveryStatus":[], "pineRealtime":{"available":false}
        }));
        app.log_error = r"failed to write C:\profiles\tester\engine.log".into();
        app.lines.push_back((true, safe("login tester@sample.invalid failed")));
        fn collect(s: &egui::Shape, out: &mut String) {
            match s {
                egui::Shape::Vec(shapes) => for item in shapes {collect(item, out);},
                egui::Shape::Text(text) => {out.push_str(text.galley.text());out.push('\n');},
                _ => {}
            }
        }
        for logs in [false, true] {
            app.board.logs = logs;
            let mut visible = String::new();
            for _ in 0..2 {
                let raw = egui::RawInput {
                    screen_rect: Some(egui::Rect::from_min_size(egui::Pos2::ZERO, egui::vec2(1410., 940.))),
                    ..Default::default()
                };
                let frame = ctx.run(raw, |ctx| app.draw_panel(ctx));
                visible.clear();
                for item in &frame.shapes { collect(&item.shape, &mut visible); }
            }
            assert!(visible.contains("XA Charts") && visible.contains("0 rules"));
            assert!(visible.lines().any(|line| line == VERSION_LABEL));
            assert!(visible.contains("Auto open in browser") && visible.contains("Open charts"));
            assert!(visible.contains("1 late · 0 failed"));
            assert!(visible.contains(if logs {"Export log"} else {"Market data"}));
            assert!(!visible.contains("Private SSH connection"));
            for text in [visible, app.export()] {
                assert!(text.contains("[sensitive detail omitted]"));
                assert!(!text.contains("tester"));
                assert!(!text.contains("sample.invalid"));
            }
        }
    }
    #[test]
    fn mask_secrets() {
        for sample in [r"failed to open C:\profiles\tester\settings.json", "E:/private/config",
                       r"failed to open \\host\share", "login tester@sample.invalid denied",
                       "read /home/tester/data", "read /Users/tester/data"] {
            assert_eq!(safe(sample), "[sensitive detail omitted]", "{sample}");
        }
        assert_eq!(safe("Coinbase · HTTP 429"), "Coinbase · HTTP 429");
        assert_eq!(safe("BTC-USD  ·  95,001.23"), "BTC-USD  ·  95,001.23");
        assert!(!safe("https://discord.com/api/webhooks/secret").contains("discord"));
        assert!(!safe("Authorization: Bearer xyz").contains("xyz"));
    }
}
