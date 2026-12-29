use crate::Tone;
use dioxus::{core::spawn_forever, prelude::*};

const SHOW: &str = r#"
const [text, action, tone] = await dioxus.recv();
return CursedWolf.showToast({ text, action: action ?? undefined, tone: tone ?? undefined });
"#;

/// A short message. `Toast::new("Pasta bake deleted").action("Undo", move || ...)`.
pub struct Toast {
    text: String,
    tone: Option<Tone>,
    action: Option<(String, Box<dyn FnOnce()>)>,
}

impl Toast {
    pub fn new(text: impl Into<String>) -> Self {
        Self {
            text: text.into(),
            tone: None,
            action: None,
        }
    }

    pub fn success(mut self) -> Self {
        self.tone = Some(Tone::Success);
        self
    }

    pub fn error(mut self) -> Self {
        self.tone = Some(Tone::Error);
        self
    }

    /// `run` outlives the component that shows the toast, so the signals it uses must too.
    pub fn action(mut self, label: impl Into<String>, run: impl FnOnce() + 'static) -> Self {
        self.action = Some((label.into(), Box::new(run)));
        self
    }
}

pub fn show_toast(toast: Toast) {
    let (label, run) = toast.action.unzip();
    spawn_forever(async move {
        let shown = document::eval(SHOW);
        let message = (toast.text, label, toast.tone.map(Tone::name));
        if shown.send(message).is_err() {
            return;
        }
        if let (Ok(true), Some(run)) = (shown.join::<bool>().await, run) {
            run();
        }
    });
}
