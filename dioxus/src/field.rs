use crate::{use_element_id, Icon, IconName};
use dioxus::prelude::*;

/// Shows `error`, which says how to fix the value, in place of `hint`.
#[component]
pub(crate) fn Field(
    id: String,
    label: String,
    hint: Option<String>,
    error: Option<String>,
    children: Element,
) -> Element {
    let tone = error.is_some().then_some("error");
    rsx! {
        div { class: "cw-field",
            label { r#for: "{id}", "{label}" }
            {children}
            if let Some(note) = error.or(hint) {
                p { id: "{id}-note", class: "cw-field-note", "data-tone": tone, "{note}" }
            }
        }
    }
}

pub(crate) fn note_id(id: &str, hint: &Option<String>, error: &Option<String>) -> Option<String> {
    (hint.is_some() || error.is_some()).then(|| format!("{id}-note"))
}

#[component]
pub fn TextField(
    label: String,
    value: String,
    oninput: EventHandler<String>,
    #[props(default)] hint: Option<String>,
    #[props(default)] error: Option<String>,
    #[props(extends = GlobalAttributes, extends = input)] attributes: Vec<Attribute>,
) -> Element {
    let id = use_element_id();
    rsx! {
        Field { id: id.clone(), label, hint: hint.clone(), error: error.clone(),
            input {
                class: "cw-input",
                id: "{id}",
                value,
                aria_invalid: error.is_some().then_some("true"),
                aria_describedby: note_id(&id, &hint, &error),
                oninput: move |event| oninput.call(event.value()),
                ..attributes,
            }
        }
    }
}

/// Grows with what is typed.
#[component]
pub fn TextArea(
    label: String,
    value: String,
    oninput: EventHandler<String>,
    #[props(default)] hint: Option<String>,
    #[props(default)] error: Option<String>,
    #[props(extends = GlobalAttributes, extends = textarea)] attributes: Vec<Attribute>,
) -> Element {
    let id = use_element_id();
    rsx! {
        Field { id: id.clone(), label, hint: hint.clone(), error: error.clone(),
            textarea {
                class: "cw-input",
                id: "{id}",
                value,
                aria_invalid: error.is_some().then_some("true"),
                aria_describedby: note_id(&id, &hint, &error),
                oninput: move |event| oninput.call(event.value()),
                ..attributes,
            }
        }
    }
}

#[derive(Clone, PartialEq, Debug)]
pub struct Choice {
    pub value: String,
    pub label: String,
}

impl Choice {
    pub fn new(value: impl Into<String>, label: impl Into<String>) -> Self {
        Self {
            value: value.into(),
            label: label.into(),
        }
    }
}

#[component]
pub fn Select(
    label: String,
    value: String,
    choices: Vec<Choice>,
    onchange: EventHandler<String>,
    #[props(default)] hint: Option<String>,
    #[props(default)] error: Option<String>,
    #[props(default)] disabled: bool,
) -> Element {
    let id = use_element_id();
    rsx! {
        Field { id: id.clone(), label, hint: hint.clone(), error: error.clone(),
            select {
                class: "cw-input",
                id: "{id}",
                disabled,
                aria_invalid: error.is_some().then_some("true"),
                aria_describedby: note_id(&id, &hint, &error),
                onchange: move |event| onchange.call(event.value()),
                for choice in choices {
                    option {
                        key: "{choice.value}",
                        value: "{choice.value}",
                        selected: choice.value == value,
                        "{choice.label}"
                    }
                }
            }
        }
    }
}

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
