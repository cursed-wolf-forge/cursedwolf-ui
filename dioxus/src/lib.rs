//! Dioxus components over the shared Cursed Wolf styles and behaviours. Web only.

mod button;
mod chip;
mod dialog;
mod element_event;
mod feedback;
mod field;
mod icon;
mod icon_name;
mod load_state;
mod menu;
mod number_stepper;
mod picker;
mod sortable;
mod toast;
mod toggles;

pub use button::{Button, ButtonVariant, IconButton};
pub use chip::{Chip, ToggleChip};
pub use dialog::{ConfirmDialog, Dialog};
pub use feedback::{Alert, EmptyState, Spinner, Tone};
pub use field::{Checkbox, Choice, SearchField, SegmentedControl, Select, TextArea, TextField};
pub use icon::Icon;
pub use icon_name::IconName;
pub use load_state::{Load, LoadState};
pub use menu::{Menu, MenuItem, MenuSeparator};
pub use number_stepper::NumberStepper;
pub use picker::{Picker, PickerOption};
pub use sortable::{Reorder, SortableItem, SortableList};
pub use toast::{show_toast, Toast};
pub use toggles::{Switch, TickRow};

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
