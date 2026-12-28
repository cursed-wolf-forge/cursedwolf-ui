//! Dioxus components over the shared Cursed Wolf styles and behaviours. Web only.

mod button;
mod sortable;

pub use button::{Button, ButtonVariant};
pub use sortable::{Reorder, SortableItem, SortableList};

use dioxus::prelude::*;

/// Loads the shared styles, both palettes and the behaviours. Render it once, at the app's root.
#[component]
pub fn CursedWolfAssets() -> Element {
    rsx! {
        document::Stylesheet { href: asset!("/assets/cw.css") }
        document::Stylesheet { href: asset!("/assets/sunny.css") }
        document::Script { src: asset!("/assets/cw.js"), defer: true }
    }
}
