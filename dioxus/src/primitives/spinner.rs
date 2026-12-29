use dioxus::prelude::*;

#[component]
pub fn Spinner(label: String) -> Element {
    rsx! {
        span { class: "cw-spinner", role: "status", "{label}" }
    }
}
