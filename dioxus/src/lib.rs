//! Dioxus components over the shared Cursed Wolf styles and behaviours. Web only.

mod button;
mod dialog;
mod element_event;
mod feedback;
mod field;
mod icon;
mod menu;
mod sortable;
mod toast;

pub use button::{Button, ButtonVariant, IconButton};
pub use dialog::{ConfirmDialog, Dialog};
pub use feedback::{Alert, EmptyState, Spinner, Tone};
pub use field::{Checkbox, Choice, SearchField, SegmentedControl, Select, TextArea, TextField};
pub use icon::{Icon, IconName};
pub use menu::{Menu, MenuItem, MenuSeparator};
pub use sortable::{Reorder, SortableItem, SortableList};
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
