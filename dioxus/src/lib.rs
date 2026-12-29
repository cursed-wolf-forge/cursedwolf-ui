//! Dioxus components over the shared Cursed Wolf styles and behaviours. Everything but this file and
//! `bridge.rs` is built from the TypeScript in the same repository.

mod bridge;
#[allow(clippy::all)]
#[rustfmt::skip]
mod components;
mod icon_name;

pub use components::*;
pub use icon_name::IconName;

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
