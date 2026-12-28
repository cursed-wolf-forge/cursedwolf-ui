use crate::element_event::use_element_event;
use crate::{use_element_id, Alert, Button, ButtonVariant, Icon, IconName, Tone};
use dioxus::prelude::*;

/// Render it to open it, and stop rendering it in `on_close`. Its contents are already a form: a `submit`
/// button in `footer` runs `on_submit`, as does Enter in a field. `busy` keeps it open during work.
#[component]
pub fn Dialog(
    title: String,
    #[props(default)] footer: Option<Element>,
    #[props(default)] wide: bool,
    #[props(default)] busy: bool,
    #[props(default)] on_submit: EventHandler<()>,
    on_close: EventHandler<()>,
    children: Element,
) -> Element {
    let id = use_element_id();
    let on_event = use_callback(move |_: Option<()>| on_close.call(()));
    use_element_event(&id, "cw-close", on_event);
    rsx! {
        cw-dialog { "id": "{id}",
            dialog {
                class: "cw-dialog",
                "data-size": wide.then_some("wide"),
                aria_labelledby: "{id}-title",
                aria_busy: "{busy}",
                form {
                    class: "cw-dialog-frame",
                    onsubmit: move |event| {
                        event.prevent_default();
                        event.stop_propagation();
                        on_submit.call(());
                    },
                    header { class: "cw-dialog-header",
                        h2 { id: "{id}-title", "{title}" }
                        button {
                            r#type: "button",
                            class: "cw-icon-button",
                            aria_label: "Close",
                            "data-cw-close": "",
                            Icon { name: IconName::Close }
                        }
                    }
                    div { class: "cw-dialog-body", {children} }
                    if let Some(footer) = footer {
                        footer { class: "cw-dialog-footer", {footer} }
                    }
                }
            }
        }
    }
}

/// Only for what cannot be undone. Otherwise do it, and offer Undo in a toast. `title` names the item,
/// the children say what will happen, and the labels are results: "Delete recipe" and "Keep recipe".
#[component]
pub fn ConfirmDialog(
    title: String,
    confirm_label: String,
    cancel_label: String,
    #[props(default)] busy: bool,
    #[props(default)] error: Option<String>,
    on_confirm: EventHandler<()>,
    on_close: EventHandler<()>,
    children: Element,
) -> Element {
    rsx! {
        Dialog {
            title,
            busy,
            on_submit: on_confirm,
            on_close,
            footer: rsx! {
                Button { "data-cw-close": "", "data-cw-autofocus": "", "{cancel_label}" }
                Button { submit: true, variant: ButtonVariant::Danger, busy, "{confirm_label}" }
            },
            p { {children} }
            if let Some(error) = error {
                Alert { tone: Tone::Error, "{error}" }
            }
        }
    }
}
