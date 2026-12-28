use crate::element_event::use_element_event;
use crate::field::{note_id, Field};
use crate::{use_element_id, Icon, IconName};
use dioxus::prelude::*;
use serde::Deserialize;

#[derive(Clone, PartialEq, Debug)]
pub struct PickerOption {
    pub value: String,
    pub label: String,
    pub detail: Option<String>,
}

impl PickerOption {
    pub fn new(value: impl Into<String>, label: impl Into<String>) -> Self {
        Self {
            value: value.into(),
            label: label.into(),
            detail: None,
        }
    }

    pub fn detail(mut self, detail: impl Into<String>) -> Self {
        self.detail = Some(detail.into());
        self
    }
}

#[derive(Deserialize)]
struct Pick {
    value: Option<String>,
}

#[derive(Deserialize)]
struct Create {
    name: String,
}

/// A long list to choose from by typing. For up to about seven choices, use a `Select`.
///
/// `optional` lets the field be emptied, and `onchange` then gets `None`. `on_create` offers to add a name
/// that is not in the list: add it to `options` and set `value` to it.
#[component]
pub fn Picker(
    label: String,
    options: Vec<PickerOption>,
    value: Option<String>,
    onchange: EventHandler<Option<String>>,
    #[props(default)] on_create: Option<EventHandler<String>>,
    #[props(default)] optional: bool,
    #[props(default)] placeholder: String,
    #[props(default)] hint: Option<String>,
    #[props(default)] error: Option<String>,
) -> Element {
    let id = use_element_id();
    let root_id = format!("{id}-picker");
    let on_pick = use_callback(move |pick: Pick| onchange.call(pick.value));
    use_element_event(&root_id, "cw-pick", on_pick);
    let on_new = use_callback(move |create: Create| {
        if let Some(on_create) = on_create {
            on_create.call(create.name);
        }
    });
    use_element_event(&root_id, "cw-create", on_new);
    let selected = options
        .iter()
        .find(|option| Some(&option.value) == value.as_ref())
        .map(|option| option.label.clone());

    rsx! {
        Field { id: id.clone(), label: label.clone(), hint: hint.clone(), error: error.clone(),
            cw-picker { "id": "{root_id}", "data-optional": "{optional}",
                input {
                    r#type: "text",
                    class: "cw-input",
                    id: "{id}",
                    role: "combobox",
                    autocomplete: "off",
                    aria_autocomplete: "list",
                    aria_expanded: "false",
                    aria_controls: "{id}-list",
                    aria_invalid: error.is_some().then_some("true"),
                    aria_describedby: note_id(&id, &hint, &error),
                    placeholder,
                    initial_value: selected,
                }
                Icon { name: IconName::Chevron }
                div { "popover": "manual", class: "cw-menu cw-picker-list",
                    div { role: "listbox", id: "{id}-list", aria_label: "{label}",
                        for option in options {
                            div {
                                key: "{option.value}",
                                id: "{id}-{option.value}",
                                role: "option",
                                class: "cw-menu-item",
                                "data-value": "{option.value}",
                                "data-label": "{option.label}",
                                aria_selected: if Some(&option.value) == value.as_ref() { "true" } else { "false" },
                                "{option.label}"
                                if let Some(detail) = option.detail {
                                    small { "{detail}" }
                                }
                            }
                        }
                        if on_create.is_some() {
                            div {
                                id: "{id}-create",
                                role: "option",
                                class: "cw-menu-item",
                                aria_selected: "false",
                                "data-cw-create": "",
                                Icon { name: IconName::Plus }
                                span {
                                    "Add "
                                    span { "data-cw-query": "" }
                                }
                            }
                        }
                    }
                    div { role: "status", "data-cw-status": "" }
                }
            }
        }
    }
}
