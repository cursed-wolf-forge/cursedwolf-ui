use dioxus::prelude::*;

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
