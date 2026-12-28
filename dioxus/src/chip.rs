use crate::{Icon, IconButton, IconName};
use dioxus::prelude::*;

/// Something added to a list, such as a tag, with a button that takes it off.
#[component]
pub fn Chip(label: String, on_remove: EventHandler<()>) -> Element {
    rsx! {
        span { class: "cw-chip",
            "{label}"
            IconButton { label: "Remove {label}", onclick: move |_| on_remove.call(()),
                Icon { name: IconName::Close }
            }
        }
    }
}

/// One of several choices that can each be on or off.
#[component]
pub fn ToggleChip(label: String, checked: bool, onchange: EventHandler<bool>) -> Element {
    rsx! {
        button {
            r#type: "button",
            class: "cw-chip",
            aria_pressed: "{checked}",
            onclick: move |_| onchange.call(!checked),
            Icon { name: IconName::Check }
            "{label}"
        }
    }
}
