//! `graybox --shots plan.json <command>`: checks a shot plan, then renders it with fframes.
mod plan;

use fframes::cli::clap; // the derive below expands to `clap::...`
use fframes::{
    AudioMap, AudioTimestamp::*, AudioTrack, BreakLinesOpts, Color, CombinedMediaProvider, Duration,
    EncoderOptions, FFramesContext, FontQuery, Frame, MediaDirectory, MediaProvider, RenderOptions,
    Scene, Scenes, StaticMediaProvider, Svgr, TextAlign, Video, cli, include_media_dir,
};
use plan::{Block, Format, Plan, Shape, Shot, Tones};
use std::{path::PathBuf, process::ExitCode};

include_media_dir!(pub struct Media, "media");

const FONT: &str = "DM Sans";

#[derive(Debug, clap::Args)]
struct Args {
    /// The shot plan (JSON).
    #[arg(long, global = true, default_value = "shots.json")]
    shots: PathBuf,
    /// Leave out labels, notes and the slate, so the clip shows only movement.
    #[arg(long, global = true)]
    clean: bool,
    /// Also write the timed beat list (Markdown) to this file.
    #[arg(long, global = true)]
    beats: Option<PathBuf>,
}

#[derive(Debug)]
struct ShotScene {
    shot: Shot,
    tones: Tones,
    name: &'static str,
    clean: bool,
    size: (f32, f32),
}

impl ShotScene {
    fn tone<'b>(&'b self, name: &str) -> &'b str {
        match name {
            "paper" => &self.tones.paper,
            "light" => &self.tones.light,
            "mid" => &self.tones.mid,
            "dark" => &self.tones.dark,
            "pop" => self.shot.pop.as_deref().unwrap_or(&self.tones.ink),
            _ => &self.tones.ink,
        }
    }

    fn block<'a>(&'a self, block: &'a Block, seconds: f32) -> Svgr<'a> {
        let (width, height) = self.size;
        let pose = block.pose(seconds);
        let (cx, cy) = (pose.x / 100. * width, pose.y / 100. * height);
        let (w, h) = (pose.w / 100. * width, pose.h / 100. * width);
        if w < 0.5 || h < 0.5 || pose.opacity <= 0. {
            return Svgr::empty();
        }
        let fill = self.tone(&block.tone);
        let on_dark = matches!(block.tone.as_str(), "dark" | "ink" | "pop");
        let text_fill = if on_dark { self.tones.paper.as_str() } else { self.tones.ink.as_str() };
        let body = match block.shape {
            Shape::Rect => fframes::svgr!(<rect x={cx - w / 2.} y={cy - h / 2.} width={w} height={h} fill={fill} />),
            Shape::Ellipse => fframes::svgr!(<ellipse cx={cx} cy={cy} rx={w / 2.} ry={h / 2.} fill={fill} />),
        };
        let words = if !block.text.is_empty() {
            Some(block.text.as_str())
        } else if self.clean || block.label.is_empty() {
            None
        } else {
            Some(block.label.as_str())
        };
        // Shrinks to stay inside its box; 0.6 em is a safe average glyph width for DM Sans.
        // Labels sit at the top edge, where boxes in front rarely cover them.
        let is_label = block.text.is_empty();
        let text = words.and_then(|words| {
            let unit = width.min(height);
            let size = (w * 0.9 / (words.chars().count() as f32 * 0.6)).min(h * 0.6).min(unit * 0.04);
            if size < unit * 0.012 {
                return None; // too small to read
            }
            let y = if is_label { cy - h / 2. + size * 1.1 } else { cy + size * 0.35 };
            Some(fframes::svgr!(
                <text x={cx} y={y} font-family={FONT} font-size={size} font-weight="500" text-anchor="middle" fill={text_fill}>
                    {words}
                </text>
            ))
        });
        fframes::svgr!(
            <g opacity={pose.opacity} transform={format!("rotate({} {} {})", pose.rot, cx, cy)}>
                {body}
                {text}
            </g>
        )
    }

    fn slate<'a>(&'a self, frame: &mut Frame, ctx: &FFramesContext<'a, '_>) -> Svgr<'a> {
        let (width, height) = self.size;
        let unit = width.min(height) / 1080.;
        let margin = 48. * unit;
        let paragraph = |frame: &mut Frame, text: &'a str, y: f32, size: f32, fill: &'a str| {
            let font = FontQuery { family: FONT, size: (size * unit) as usize, weight: 500, ..Default::default() };
            frame
                .text_break_lines(ctx, text, BreakLinesOpts {
                    font,
                    width: (width - margin * 2.) as usize,
                    x: margin as i32,
                    y: y as i32,
                    align: TextAlign::Left,
                    fill,
                    ..Default::default()
                })
                .unwrap_or_default()
        };
        let band = 250. * unit;
        let top = height - band;
        let note = paragraph(frame, &self.shot.note, top + 58. * unit, 34., "#ffffff");
        let line = paragraph(frame, &self.shot.line, top + 168. * unit, 30., "#c8c8c8");
        let clock = format!("{}   {:.1} / {:.1} s", self.shot.id, frame.seconds(), self.shot.sec);
        fframes::svgr!(
            <g>
                <rect x="0" y={top} width={width} height={band} fill="#000000" fill-opacity="0.82" />
                {note}
                {line}
                <rect x="0" y="0" width={width} height={76. * unit} fill="#000000" fill-opacity="0.82" />
                <text x={margin} y={50. * unit} font-family={FONT} font-size={34. * unit} font-weight="500" fill="#ffffff">{clock}</text>
            </g>
        )
    }
}

impl Scene for ShotScene {
    fn name(&self) -> &'static str {
        self.name
    }

    fn duration(&self) -> Duration<'_> {
        Duration::Seconds(self.shot.sec)
    }

    fn audio(&self) -> AudioMap<'_> {
        if self.shot.audio.is_empty() {
            return AudioMap::none();
        }
        let tracks: Vec<_> = self
            .shot
            .audio
            .iter()
            .map(|s| {
                let track = AudioTrack::new(&s.file, Second(s.at)..Eof).gain_db(s.gain_db);
                if s.voice { track.voice() } else { track.duck_under_voice() }
            })
            .collect();
        AudioMap::from(tracks)
    }

    fn render_frame<'a>(&'a self, mut frame: Frame, ctx: &FFramesContext<'a, '_>) -> Svgr<'a> {
        let (width, height) = self.size;
        let seconds = frame.seconds();
        let view = self.shot.camera.view(seconds / self.shot.sec);
        let camera = format!(
            "translate({} {}) scale({})",
            width / 2. - view.x / 100. * width * view.zoom,
            height / 2. - view.y / 100. * height * view.zoom,
            view.zoom
        );
        let boxes: Vec<_> = self.shot.boxes.iter().map(|b| self.block(b, seconds)).collect();
        let slate = (!self.clean).then(|| self.slate(&mut frame, ctx));
        fframes::svgr!(
            <g>
                <rect x="0" y="0" width={width} height={height} fill={self.tones.paper.as_str()} />
                <g transform={camera}>{boxes}</g>
                {slate}
            </g>
        )
    }
}

#[derive(Debug)]
struct Animatic<const W: usize, const H: usize> {
    scenes: Vec<ShotScene>,
}

impl<const W: usize, const H: usize> Video for Animatic<W, H> {
    const FPS: usize = 24;
    const WIDTH: usize = W;
    const HEIGHT: usize = H;
    const BACKGROUND_COLOR: Color = Color::BLACK;

    fn duration(&self) -> Duration<'_> {
        Duration::Auto
    }

    fn audio(&self) -> AudioMap<'_> {
        AudioMap::none()
    }

    fn define_scenes(&self) -> Scenes<'_> {
        Scenes::from(self.scenes.iter().map(|s| s as &dyn Scene).collect::<Vec<_>>())
    }

    fn render_frame<'a>(&'a self, frame: Frame, ctx: &FFramesContext<'a, '_>) -> Svgr<'a> {
        fframes::svgr!(
            <svg xmlns="http://www.w3.org/2000/svg" viewBox={format!("0 0 {W} {H}")} width={W} height={H}>
                {ctx.render_scenes(&frame)}
            </svg>
        )
    }
}

fn run<'a, const W: usize, const H: usize>(plan: &Plan, media: &'a dyn MediaProvider<'a>, args: cli::Cli<Args>) -> ExitCode {
    let scenes = plan
        .shots
        .iter()
        .map(|shot| ShotScene {
            tones: plan.bases[&shot.base].clone(),
            // fframes wants a 'static scene name; the process ends right after the render.
            name: Box::leak(shot.id.clone().into_boxed_str()),
            clean: args.app.clean,
            size: (W as f32, H as f32),
            shot: shot.clone(),
        })
        .collect();
    let video = Animatic::<W, H> { scenes };
    let options = RenderOptions {
        media: Some(media),
        video_encoder_options: EncoderOptions {
            preferred_encoder: Some("libx264"),
            codec_params: Some(&[("crf", "20"), ("preset", "medium"), ("tune", "animation")]),
            ..Default::default()
        },
        ..Default::default()
    };
    cli::new(&video, options).args(args).run()
}

fn main() -> ExitCode {
    let args = cli::parse::<Args>();
    let path = &args.app.shots;
    let plan = match std::fs::read_to_string(path).map_err(|e| vec![e.to_string()]).and_then(|json| Plan::parse(&json)) {
        Ok(plan) => plan,
        Err(problems) => {
            eprintln!("{}: {} problem(s), nothing rendered", path.display(), problems.len());
            problems.iter().for_each(|p| eprintln!("  - {p}"));
            return ExitCode::from(2);
        }
    };
    eprintln!("{}: {} shots, {:.1} s, plan OK", plan.title, plan.shots.len(), plan.total_sec());
    if let Some(out) = &args.app.beats
        && let Err(error) = std::fs::write(out, plan.beats())
    {
        eprintln!("{}: {error}", out.display());
        return ExitCode::FAILURE;
    }

    let fonts = Media::prepare().expect("the embedded font loads");
    let folder = plan.audio_dir.as_ref().map(|dir| path.parent().unwrap_or(path).join(dir));
    let sounds = match folder.as_ref().map(MediaDirectory::read_folder).transpose() {
        Ok(sounds) => sounds,
        Err(error) => {
            eprintln!("audio_dir: {error}");
            return ExitCode::FAILURE;
        }
    };
    let sounds = sounds.as_ref().map(|s| s.process_media_source().expect("audio files decode"));
    let sounds: &dyn MediaProvider = match &sounds {
        Some(sounds) => sounds,
        None => &(),
    };
    let media = CombinedMediaProvider::from([&fonts as &dyn MediaProvider, sounds]);

    match plan.format {
        Format::Portrait => run::<1080, 1920>(&plan, &media, args),
        Format::Landscape => run::<1920, 1080>(&plan, &media, args),
    }
}
