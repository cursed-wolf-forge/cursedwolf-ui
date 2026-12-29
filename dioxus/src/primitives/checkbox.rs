use dioxus::prelude::*;

#[component]
pub fn Checkbox(
    label: String,
    checked: bool,
    onchange: EventHandler<bool>,
    #[props(default)] disabled: bool,
) -> Element {
    rsx! {
        label { class: "cw-check",
            input {
                r#type: "checkbox",
                checked,
                disabled,
                onchange: move |event| onchange.call(event.checked()),
            }
            "{label}"
        }
    }
}
