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
