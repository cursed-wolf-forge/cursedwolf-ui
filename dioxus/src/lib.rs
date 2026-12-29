//! Dioxus components over the shared Cursed Wolf styles and behaviours. Web only.

#[allow(clippy::all)]
#[rustfmt::skip]
mod components;
mod element_event;
mod icon_name;
mod reorder;
mod toast;

pub use components::*;
pub use icon_name::IconName;
pub use toast::{show_toast, Toast};

use dioxus::prelude::*;

/// Loads the shared styles, every palette and the behaviours. Render it once, at the app's root.
#[component]
pub fn CursedWolfAssets() -> Element {
    rsx! {
        document::Stylesheet { href: asset!("/assets/cw.css") }
        document::Stylesheet { href: asset!("/assets/palettes.css") }
        document::Script { src: asset!("/assets/cw.js"), defer: true }
    }
}

/// An element id that is the same on the server and in the browser.
fn use_element_id() -> String {
    use_hook(|| format!("cw-{}", dioxus::core::current_scope_id().0))
}
