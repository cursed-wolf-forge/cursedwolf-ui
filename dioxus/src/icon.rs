use crate::IconName;
use dioxus::prelude::*;

#[component]
pub fn Icon(name: IconName) -> Element {
    rsx! {
        span { class: "cw-icon", "data-icon": name.name(), aria_hidden: "true" }
    }
}
