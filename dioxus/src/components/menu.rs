use crate::{use_element_id, Icon, IconName};
use dioxus::prelude::*;

/// Built from spans, because the HTML parser throws a div out of the paragraph a menu may sit in.
/// `show_label` puts the label on the button in place of the three dots.
#[component]
pub fn Menu(label: String, #[props(default)] show_label: bool, children: Element) -> Element {
    let id = use_element_id();
    rsx! {
        cw-menu {
            button {
                r#type: "button",
                class: if show_label { "cw-button" } else { "cw-icon-button" },
                "popovertarget": "{id}",
                aria_haspopup: "menu",
                aria_label: (!show_label).then(|| label.clone()),
                if show_label {
                    "{label}"
                    Icon { name: IconName::Chevron }
                } else {
                    Icon { name: IconName::More }
                }
            }
            span {
                id: "{id}",
                "popover": "auto",
                role: "menu",
                class: "cw-menu",
                aria_label: "{label}",
                {children}
            }
        }
    }
}

/// Set `checked` on every item of a menu that picks one of several.
#[component]
pub fn MenuItem(
    #[props(default)] danger: bool,
    #[props(default)] disabled: bool,
    #[props(default)] checked: Option<bool>,
    on_select: EventHandler<()>,
    children: Element,
) -> Element {
    rsx! {
        button {
            r#type: "button",
            role: if checked.is_some() { "menuitemradio" } else { "menuitem" },
            class: "cw-menu-item",
            tabindex: "-1",
            "data-variant": danger.then_some("danger"),
            disabled,
            aria_checked: checked.map(|checked| checked.to_string()),
            onclick: move |_| on_select.call(()),
            if checked.is_some() {
                Icon { name: IconName::Check }
            }
            {children}
        }
    }
}

#[component]
pub fn MenuSeparator() -> Element {
    rsx! {
        span { role: "separator" }
    }
}
