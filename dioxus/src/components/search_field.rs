use crate::{Icon, IconName};
use dioxus::prelude::*;

/// Its label is read out but not shown.
#[component]
pub fn SearchField(
    label: String,
    value: String,
    oninput: EventHandler<String>,
    #[props(extends = GlobalAttributes, extends = input)] attributes: Vec<Attribute>,
) -> Element {
    rsx! {
        div { class: "cw-search",
            Icon { name: IconName::Search }
            input {
                r#type: "search",
                class: "cw-input",
                aria_label: "{label}",
                value,
                oninput: move |event| oninput.call(event.value()),
                ..attributes,
            }
        }
    }
}
