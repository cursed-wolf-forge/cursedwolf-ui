use dioxus::prelude::*;

/// A row that ticks off wherever it is pressed. Goes in an `li` of a `.cw-list`.
#[component]
pub fn TickRow(
    label: String,
    #[props(default)] detail: Option<String>,
    checked: bool,
    onchange: EventHandler<bool>,
) -> Element {
    rsx! {
        label { class: "cw-row cw-tick-row",
            input {
                r#type: "checkbox",
                checked,
                onchange: move |event| onchange.call(event.checked()),
            }
            span { class: "cw-row-text",
                "{label}"
                if let Some(detail) = detail {
                    small { "{detail}" }
                }
            }
        }
    }
}
