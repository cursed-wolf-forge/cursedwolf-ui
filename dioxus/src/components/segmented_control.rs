use crate::Choice;
use dioxus::prelude::*;

#[component]
pub fn SegmentedControl(
    label: String,
    value: String,
    choices: Vec<Choice>,
    onchange: EventHandler<String>,
) -> Element {
    rsx! {
        div { class: "cw-segmented", role: "group", aria_label: "{label}",
            for choice in choices {
                button {
                    key: "{choice.value}",
                    r#type: "button",
                    aria_pressed: if choice.value == value { "true" } else { "false" },
                    onclick: move |_| onchange.call(choice.value.clone()),
                    "{choice.label}"
                }
            }
        }
    }
}
