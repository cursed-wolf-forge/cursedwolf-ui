use crate::field::{note_id, Field};
use crate::{use_element_id, Icon, IconName};
use dioxus::prelude::*;

/// A whole number. `onchange` only gets numbers from `min` to `max`.
#[component]
pub fn NumberStepper(
    label: String,
    value: u32,
    #[props(default)] min: u32,
    #[props(default = 999)] max: u32,
    onchange: EventHandler<u32>,
    #[props(default)] hint: Option<String>,
    #[props(default)] error: Option<String>,
) -> Element {
    let id = use_element_id();
    // What is being typed may not be a usable number yet, such as an empty field.
    let mut draft = use_signal(|| None::<String>);
    rsx! {
        Field { id: id.clone(), label: label.clone(), hint: hint.clone(), error: error.clone(),
            cw-stepper { "data-min": "{min}", "data-max": "{max}",
                button {
                    r#type: "button",
                    class: "cw-icon-button",
                    tabindex: "-1",
                    "data-cw-step": "down",
                    aria_label: "{label}: one less",
                    aria_disabled: "{value <= min}",
                    Icon { name: IconName::Minus }
                }
                input {
                    r#type: "text",
                    class: "cw-input",
                    id: "{id}",
                    inputmode: "numeric",
                    autocomplete: "off",
                    "data-cw-digits": "",
                    aria_invalid: error.is_some().then_some("true"),
                    aria_describedby: note_id(&id, &hint, &error),
                    value: draft().unwrap_or_else(|| value.to_string()),
                    oninput: move |event| match event.value().parse() {
                        Ok(next) if (min..=max).contains(&next) => {
                            draft.set(None);
                            onchange.call(next);
                        }
                        _ => draft.set(Some(event.value())),
                    },
                    onblur: move |_| draft.set(None),
                }
                button {
                    r#type: "button",
                    class: "cw-icon-button",
                    tabindex: "-1",
                    "data-cw-step": "up",
                    aria_label: "{label}: one more",
                    aria_disabled: "{value >= max}",
                    Icon { name: IconName::Plus }
                }
            }
        }
    }
}
