use dioxus::prelude::*;

/// For a setting that applies at once. Inside a form that is saved later, use a `Checkbox`.
#[component]
pub fn Switch(
    label: String,
    checked: bool,
    #[props(default)] disabled: bool,
    onchange: EventHandler<bool>,
) -> Element {
    rsx! {
        label { class: "cw-switch",
            "{label}"
            input {
                r#type: "checkbox",
                role: "switch",
                checked,
                disabled,
                onchange: move |event| onchange.call(event.checked()),
            }
        }
    }
}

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
