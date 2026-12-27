//! The shot plan: what the JSON file may say, and the checks it must pass before anything renders.
use serde::Deserialize;
use std::collections::{HashMap, HashSet};

#[derive(Debug, Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Plan {
    pub title: String,
    #[serde(default)]
    pub format: Format,
    /// Named background tones. `gray` is built in.
    #[serde(default)]
    pub bases: HashMap<String, Tones>,
    #[serde(default)]
    pub rules: Rules,
    /// Folder with scratch voice and temp sound, relative to the plan file.
    pub audio_dir: Option<String>,
    pub shots: Vec<Shot>,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Deserialize)]
pub enum Format {
    #[default]
    #[serde(rename = "9:16")]
    Portrait,
    #[serde(rename = "16:9")]
    Landscape,
}

/// Five tones from lightest to darkest. Boxes name a tone, never a color.
#[derive(Debug, Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Tones {
    pub paper: String,
    pub light: String,
    pub mid: String,
    pub dark: String,
    pub ink: String,
}

impl Default for Tones {
    fn default() -> Self {
        Self {
            paper: "#f4f4f2".into(),
            light: "#d6d6d3".into(),
            mid: "#a3a3a0".into(),
            dark: "#5c5c5a".into(),
            ink: "#161616".into(),
        }
    }
}

#[derive(Debug, Clone, Default, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct Rules {
    pub min_sec: Option<f32>,
    pub max_sec: Option<f32>,
    /// Total runtime the plan must hit, within `target_tolerance_sec` (default 2).
    pub target_sec: Option<f32>,
    pub target_tolerance_sec: Option<f32>,
    /// How many boxes in one shot may carry the shot's pop color.
    pub max_pop_per_shot: Option<usize>,
    /// Words that may not appear in a box label or on-screen text (case-insensitive).
    pub forbid: Vec<String>,
    /// Exact phrases that are allowed even though they contain a forbidden word.
    pub allow: Vec<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Shot {
    pub id: String,
    pub sec: f32,
    #[serde(default = "gray")]
    pub base: String,
    /// Color of the boxes whose tone is `pop`.
    pub pop: Option<String>,
    #[serde(default)]
    pub camera: Camera,
    /// What happens, one sentence. Printed on the slate.
    #[serde(default)]
    pub note: String,
    /// Dialogue or narration heard over the shot.
    #[serde(default)]
    pub line: String,
    #[serde(default)]
    pub boxes: Vec<Block>,
    #[serde(default)]
    pub audio: Vec<Sound>,
}

fn gray() -> String {
    "gray".into()
}

#[derive(Debug, Clone, Default, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct Camera {
    pub from: View,
    pub to: Option<View>,
}

/// The point of the set at the center of the frame, in percent, and the zoom.
#[derive(Debug, Clone, Copy, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct View {
    pub x: f32,
    pub y: f32,
    pub zoom: f32,
}

impl Default for View {
    fn default() -> Self {
        Self { x: 50., y: 50., zoom: 1. }
    }
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Shape {
    #[default]
    Rect,
    Ellipse,
}

/// A stand-in for a character, prop or piece of set. Position is the center, in percent of the
/// frame; width and height are percent of the frame width, so a square stays square.
#[derive(Debug, Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Block {
    #[serde(default)]
    pub label: String,
    /// Text drawn as on-screen graphics (a sign, a HUD line). Not the same as `label`.
    #[serde(default)]
    pub text: String,
    #[serde(default)]
    pub shape: Shape,
    pub x: f32,
    pub y: f32,
    pub w: f32,
    pub h: f32,
    #[serde(default)]
    pub rot: f32,
    #[serde(default = "one")]
    pub opacity: f32,
    pub tone: String,
    #[serde(default)]
    pub moves: Vec<Move>,
}

fn one() -> f32 {
    1.
}

/// Between `at[0]` and `at[1]` seconds of the shot, the named values travel to these targets.
#[derive(Debug, Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Move {
    pub at: [f32; 2],
    /// Plain words for the timed beat list.
    #[serde(default)]
    pub what: String,
    pub x: Option<f32>,
    pub y: Option<f32>,
    pub w: Option<f32>,
    pub h: Option<f32>,
    pub rot: Option<f32>,
    pub opacity: Option<f32>,
    #[serde(default)]
    pub ease: Ease,
}

#[derive(Debug, Clone, Copy, Default, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Ease {
    Linear,
    In,
    Out,
    #[default]
    InOut,
}

impl Ease {
    pub fn apply(self, t: f32) -> f32 {
        let t = t.clamp(0., 1.);
        match self {
            Ease::Linear => t,
            Ease::In => t * t,
            Ease::Out => 1. - (1. - t) * (1. - t),
            Ease::InOut => t * t * (3. - 2. * t),
        }
    }
}

#[derive(Debug, Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Sound {
    pub file: String,
    #[serde(default)]
    pub at: f32,
    #[serde(default)]
    pub gain_db: f32,
    /// Voice ducks the other sounds.
    #[serde(default)]
    pub voice: bool,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Pose {
    pub x: f32,
    pub y: f32,
    pub w: f32,
    pub h: f32,
    pub rot: f32,
    pub opacity: f32,
}

impl Block {
    pub fn pose(&self, seconds: f32) -> Pose {
        let mut pose =
            Pose { x: self.x, y: self.y, w: self.w, h: self.h, rot: self.rot, opacity: self.opacity };
        for step in &self.moves {
            let [start, end] = step.at;
            if seconds < start {
                break;
            }
            let t = step.ease.apply((seconds - start) / (end - start));
            for (value, target) in [
                (&mut pose.x, step.x),
                (&mut pose.y, step.y),
                (&mut pose.w, step.w),
                (&mut pose.h, step.h),
                (&mut pose.rot, step.rot),
                (&mut pose.opacity, step.opacity),
            ] {
                if let Some(target) = target {
                    *value += (target - *value) * t;
                }
            }
        }
        pose
    }
}

impl Camera {
    pub fn view(&self, progress: f32) -> View {
        let (a, b) = (self.from, self.to.unwrap_or(self.from));
        let t = Ease::InOut.apply(progress);
        View { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, zoom: a.zoom + (b.zoom - a.zoom) * t }
    }
}

impl Plan {
    pub fn parse(json: &str) -> Result<Self, Vec<String>> {
        let mut plan: Plan = serde_json::from_str(json).map_err(|e| vec![e.to_string()])?;
        plan.bases.entry("gray".into()).or_default();
        let problems = plan.problems();
        if problems.is_empty() { Ok(plan) } else { Err(problems) }
    }

    pub fn total_sec(&self) -> f32 {
        self.shots.iter().map(|s| s.sec).sum()
    }

    fn problems(&self) -> Vec<String> {
        let mut out = Vec::new();
        let rules = &self.rules;
        let mut ids = HashSet::new();
        if self.shots.is_empty() {
            out.push("the plan has no shots".into());
        }
        for shot in &self.shots {
            let id = &shot.id;
            if !ids.insert(id) {
                out.push(format!("shot {id}: this id is used twice"));
            }
            if !(shot.sec > 0.) {
                out.push(format!("shot {id}: sec must be above 0"));
            }
            if rules.min_sec.is_some_and(|min| shot.sec < min) || rules.max_sec.is_some_and(|max| shot.sec > max) {
                out.push(format!("shot {id}: {} s is outside the allowed shot length", shot.sec));
            }
            if !self.bases.contains_key(&shot.base) {
                out.push(format!("shot {id}: base \"{}\" is not defined", shot.base));
            }
            if [Some(shot.camera.from), shot.camera.to].iter().flatten().any(|v| !(v.zoom > 0.)) {
                out.push(format!("shot {id}: camera zoom must be above 0"));
            }
            let pops = shot.boxes.iter().filter(|b| b.tone == "pop").count();
            if pops > 0 && shot.pop.is_none() {
                out.push(format!("shot {id}: a box uses the pop tone but the shot names no pop color"));
            }
            if rules.max_pop_per_shot.is_some_and(|max| pops > max) {
                out.push(format!("shot {id}: {pops} boxes carry the pop color"));
            }
            for (i, block) in shot.boxes.iter().enumerate() {
                let name = if block.label.is_empty() { format!("box {}", i + 1) } else { block.label.clone() };
                if !matches!(block.tone.as_str(), "paper" | "light" | "mid" | "dark" | "ink" | "pop") {
                    out.push(format!("shot {id}, {name}: unknown tone \"{}\"", block.tone));
                }
                for text in [&block.label, &block.text] {
                    if let Some(word) = self.forbidden(text) {
                        out.push(format!("shot {id}, {name}: \"{word}\" may not be shown"));
                    }
                }
                let mut last = 0.;
                for step in &block.moves {
                    let [start, end] = step.at;
                    if !(start >= last && end > start && end <= shot.sec + 0.001) {
                        out.push(format!(
                            "shot {id}, {name}: move {start} to {end} s must run forward, after the move before it, and end by {} s",
                            shot.sec
                        ));
                    }
                    last = end;
                }
            }
            for sound in &shot.audio {
                if self.audio_dir.is_none() {
                    out.push(format!("shot {id}: sound \"{}\" needs audio_dir in the plan", sound.file));
                }
            }
        }
        if let Some(target) = rules.target_sec {
            let slack = rules.target_tolerance_sec.unwrap_or(2.);
            let total = self.total_sec();
            if (total - target).abs() > slack {
                out.push(format!("the plan runs {total:.1} s, the target is {target:.1} s (give or take {slack:.1})"));
            }
        }
        out
    }

    fn forbidden(&self, text: &str) -> Option<&str> {
        let mut text = text.to_lowercase();
        for phrase in &self.rules.allow {
            text = text.replace(&phrase.to_lowercase(), " ");
        }
        self.rules.forbid.iter().find(|w| text.contains(&w.to_lowercase())).map(String::as_str)
    }

    /// The timed beat list: hand this to whoever writes the video prompt or animates the shot.
    pub fn beats(&self) -> String {
        let mut out = format!("# {}: timed beats\n\nTotal {:.1} s, {} shots.\n", self.title, self.total_sec(), self.shots.len());
        let mut start = 0.;
        for shot in &self.shots {
            out += &format!("\n## Shot {} ({:.1} to {:.1} s)\n\n", shot.id, start, start + shot.sec);
            if !shot.note.is_empty() {
                out += &format!("{}\n\n", shot.note);
            }
            out += &match (shot.camera.from, shot.camera.to) {
                (_, None) => "- Camera: locked\n".to_string(),
                (a, Some(b)) => format!(
                    "- Camera: center {:.0},{:.0} zoom {:.2} to center {:.0},{:.0} zoom {:.2}\n",
                    a.x, a.y, a.zoom, b.x, b.y, b.zoom
                ),
            };
            let mut beats: Vec<_> = shot
                .boxes
                .iter()
                .flat_map(|b| b.moves.iter().filter(|m| !m.what.is_empty()).map(|m| (m.at, b.label.as_str(), m.what.as_str())))
                .collect();
            beats.sort_by(|a, b| a.0[0].total_cmp(&b.0[0]));
            for ([from, to], who, what) in beats {
                let who = if who.is_empty() { String::new() } else { format!("{who}: ") };
                out += &format!("- {from:.1} to {to:.1} s: {who}{what}\n");
            }
            if !shot.line.is_empty() {
                out += &format!("- Heard: {}\n", shot.line);
            }
            start += shot.sec;
        }
        out
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const RULES: &str = r#""rules":{"min_sec":3,"max_sec":6,"max_pop_per_shot":1,"forbid":["ghost"],"allow":["search: ghost"]}"#;

    fn plan(shot: &str) -> Result<Plan, Vec<String>> {
        Plan::parse(&format!(r#"{{"title":"t",{RULES},"shots":[{shot}]}}"#))
    }

    fn block(extra: &str) -> String {
        format!(r#"{{"x":50,"y":50,"w":10,"h":10,"tone":"ink"{extra}}}"#)
    }

    #[test]
    fn accepts_a_clean_shot() {
        assert_eq!(plan(&format!(r#"{{"id":"1","sec":4,"boxes":[{}]}}"#, block(""))).unwrap().total_sec(), 4.);
    }

    #[test]
    fn rejects_what_the_rules_forbid() {
        let pop = r#"{"x":1,"y":1,"w":1,"h":1,"tone":"pop"}"#;
        let cases = [
            (r#"{"id":"1","sec":9}"#.to_string(), "shot length"),
            (format!(r##"{{"id":"1","sec":4,"pop":"#f00","boxes":[{pop},{pop}]}}"##), "2 boxes"),
            (format!(r#"{{"id":"1","sec":4,"boxes":[{pop}]}}"#), "no pop color"),
            (format!(r#"{{"id":"1","sec":4,"boxes":[{}]}}"#, block(r#","label":"The Ghost""#)), "may not be shown"),
            (format!(r#"{{"id":"1","sec":4,"boxes":[{}]}}"#, block(r#","moves":[{"at":[3,5],"x":1}]"#)), "end by 4 s"),
            (r#"{"id":"1","sec":4,"base":"amber"}"#.to_string(), "not defined"),
            (r#"{"id":"1","sec":4,"seconds":4}"#.to_string(), "unknown field"),
        ];
        for (shot, expected) in cases {
            let problems = plan(&shot).unwrap_err().join("\n");
            assert!(problems.contains(expected), "{expected}: {problems}");
        }
    }

    #[test]
    fn allowed_phrase_passes_but_does_not_hide_a_second_mention() {
        let shot = |text: &str| format!(r#"{{"id":"1","sec":4,"boxes":[{}]}}"#, block(&format!(r#","text":"{text}""#)));
        assert!(plan(&shot("SEARCH: GHOST - NO VISUAL")).is_ok());
        assert!(plan(&shot("SEARCH: GHOST, ghost seen")).is_err());
    }

    #[test]
    fn moves_chain_and_hold() {
        let p = plan(&format!(
            r#"{{"id":"1","sec":4,"boxes":[{}]}}"#,
            block(r#","moves":[{"at":[1,2],"x":80,"ease":"linear"},{"at":[3,4],"x":20,"ease":"linear"}]"#)
        ))
        .unwrap();
        let at = |s| p.shots[0].boxes[0].pose(s).x;
        assert_eq!([at(0.), at(1.5), at(2.5), at(3.5), at(4.)], [50., 65., 80., 50., 20.]);
    }
}
