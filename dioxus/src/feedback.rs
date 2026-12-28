use crate::{Icon, IconName};
use dioxus::prelude::*;

#[derive(Clone, Copy, PartialEq, Default)]
pub enum Tone {
    #[default]
    Info,
    Success,
    Warning,
    Error,
}

impl Tone {
    pub(crate) fn name(self) -> &'static str {
        match self {
            Tone::Info => "info",
            Tone::Success => "success",
            Tone::Warning => "warning",
            Tone::Error => "error",
        }
    }

    fn icon(self) -> IconName {
        match self {
            Tone::Info => IconName::Info,
            Tone::Success => IconName::Success,
            Tone::Warning => IconName::Warning,
            Tone::Error => IconName::Error,
        }
    }
}

/// `action` is a button that fixes the problem.
#[component]
pub fn Alert(
    #[props(default)] tone: Tone,
    #[props(default)] action: Option<Element>,
    children: Element,
) -> Element {
    rsx! {
        div {
            class: "cw-alert",
            "data-tone": tone.name(),
            role: if tone == Tone::Error { "alert" } else { "status" },
            Icon { name: tone.icon() }
            div { class: "cw-alert-text", {children} }
            {action}
        }
    }
}

#[component]
pub fn Spinner(label: String) -> Element {
    rsx! {
        span { class: "cw-spinner", role: "status", "{label}" }
    }
}

#[component]
pub fn EmptyState(
    title: String,
    #[props(default)] text: Option<String>,
    #[props(default)] action: Option<Element>,
) -> Element {
    rsx! {
        div { class: "cw-empty",
            p { class: "cw-empty-title", "{title}" }
            if let Some(text) = text {
                p { "{text}" }
            }
            {action}
        }
    }
}
