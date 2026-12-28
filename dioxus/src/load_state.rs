use crate::{Alert, Button, Spinner, Tone};
use dioxus::prelude::*;

/// Leave it `Ready` while refreshing, so what is already there stays on screen.
#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Load {
    Loading,
    Failed,
    Empty,
    Ready,
}

/// `loading_label` is such as "Loading recipes", `error` says what went wrong in plain words, and `empty` is
/// an `EmptyState` whose action fills it.
#[component]
pub fn LoadState(
    state: Load,
    loading_label: String,
    error: String,
    on_retry: EventHandler<()>,
    empty: Element,
    children: Element,
) -> Element {
    match state {
        Load::Loading => rsx! {
            div { class: "cw-loading",
                Spinner { label: loading_label }
            }
        },
        Load::Failed => rsx! {
            Alert {
                tone: Tone::Error,
                action: rsx! {
                    Button { onclick: move |_| on_retry.call(()), "Try again" }
                },
                "{error}"
            }
        },
        Load::Empty => empty,
        Load::Ready => children,
    }
}
