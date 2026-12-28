use dioxus::prelude::*;

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum IconName {
    Check,
    Chevron,
    Close,
    Error,
    Grip,
    Info,
    More,
    Search,
    Success,
    Warning,
}

impl IconName {
    fn name(self) -> &'static str {
        match self {
            IconName::Check => "check",
            IconName::Chevron => "chevron",
            IconName::Close => "close",
            IconName::Error => "error",
            IconName::Grip => "grip",
            IconName::Info => "info",
            IconName::More => "more",
            IconName::Search => "search",
            IconName::Success => "success",
            IconName::Warning => "warning",
        }
    }
}

#[component]
pub fn Icon(name: IconName) -> Element {
    rsx! {
        span { class: "cw-icon", "data-icon": name.name(), aria_hidden: "true" }
    }
}
