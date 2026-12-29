use cursedwolf_ui::{
    show_toast, Alert, Button, ButtonVariant, Checkbox, Choice, ConfirmDialog, Dialog, EmptyState,
    Menu, MenuItem, MenuItemVariant, MenuSeparator, Picker, PickerOption, SearchField,
    SegmentedControl, TextArea, TextField, Toast, ToastTone, Tone,
};
use dioxus::prelude::*;

#[derive(Clone, Copy, PartialEq)]
enum Open {
    Rename,
    Delete,
}

pub async fn wait() {
    let _ = document::eval("await new Promise((done) => setTimeout(done, 600));").await;
}

#[component]
pub fn Recipe() -> Element {
    let mut name = use_signal(|| Some("Pasta bake".to_string()));
    let mut open = use_signal(|| None);
    let mut failing = use_signal(|| false);

    rsx! {
            section {
                h2 { "Recipe" }
                Checkbox { label: "Fail saves", checked: failing(), onchange: move |on| failing.set(on) }
                if let Some(shown) = name() {
                    p {
                        output { id: "recipe", "{shown}" }
                        " "
                        Menu { label: "Recipe actions",
                            MenuItem { on_select: move |_| open.set(Some(Open::Rename)), "Rename" }
                            MenuItem { disabled: true, on_select: move |_| {}, "Share" }
                            MenuSeparator {}
                            MenuItem { variant: MenuItemVariant::Danger, on_select: move |_| open.set(Some(Open::Delete)), "Delete" }
                        }
                    }
                    match open() {
                        Some(Open::Rename) => rsx! {
                            RenameDialog {
                                name: shown,
                                failing: failing(),
                                on_rename: move |next| name.set(Some(next)),
                                on_close: move |_| open.set(None),
                            }
                        },
                        Some(Open::Delete) => rsx! {
                            DeleteDialog {
                                name: shown.clone(),
                                failing: failing(),
                                on_delete: move |_| {
                                    let deleted = shown.clone();
                                    show_toast(
                                        Toast::new(format!("{deleted} deleted")).action("Undo"),
    move |undo| { if undo { name.set(Some(deleted)) } },
                                    );
                                    name.set(None);
                                },
                                on_close: move |_| open.set(None),
                            }
                        },
                        None => rsx! {},
                    }
                } else {
                    EmptyState {
                        title: "No recipe",
                        action: rsx! {
                            Button { onclick: move |_| name.set(Some("Pasta bake".to_string())), "Add recipe" }
                        },
                    }
                }
                Settings {}
            }
        }
}

#[component]
fn RenameDialog(
    name: String,
    failing: bool,
    on_rename: EventHandler<String>,
    on_close: EventHandler<()>,
) -> Element {
    let mut draft = use_signal(|| name);
    let mut missing = use_signal(|| false);
    let mut saving = use_signal(|| false);
    let mut failed = use_signal(|| false);

    let save = move |_| async move {
        missing.set(draft.read().is_empty());
        if missing() || saving() {
            return;
        }
        saving.set(true);
        failed.set(false);
        wait().await;
        saving.set(false);
        if failing {
            failed.set(true);
            return;
        }
        show_toast(
            Toast::new(format!("Renamed to {draft}")).tone(ToastTone::Success),
            |_| {},
        );
        on_rename.call(draft());
        on_close.call(());
    };

    rsx! {
        Dialog {
            title: "Rename recipe",
            busy: saving(),
            on_submit: save,
            on_close,
            footer: rsx! {
                Button { submit: true, variant: ButtonVariant::Primary, busy: saving(), "Rename" }
            },
            if failed() {
                Alert { tone: Tone::Error, "Not saved. Check your connection and try again." }
            }
            TextField {
                label: "Name",
                hint: "Shown on the shopping list",
                error: missing().then(|| "Enter a name".to_string()),
                value: draft(),
                onchange: move |value| draft.set(value),
                "data-cw-autofocus": "",
            }
        }
    }
}

#[component]
fn DeleteDialog(
    name: String,
    failing: bool,
    on_delete: EventHandler<()>,
    on_close: EventHandler<()>,
) -> Element {
    let mut busy = use_signal(|| false);
    let mut error = use_signal(|| None);
    rsx! {
        ConfirmDialog {
            title: "Delete {name}?",
            confirm_label: "Delete recipe",
            cancel_label: "Keep recipe",
            busy: busy(),
            error: error(),
            on_close,
            on_confirm: move |_| async move {
                busy.set(true);
                wait().await;
                busy.set(false);
                if failing {
                    error.set(Some("Not deleted. Try again.".to_string()));
                    return;
                }
                on_close.call(());
                on_delete.call(());
            },
            "It comes off this week's plan too."
        }
    }
}

#[component]
fn Settings() -> Element {
    let mut sort = use_signal(|| "name".to_string());
    let mut view = use_signal(|| "list".to_string());
    let mut cooked = use_signal(|| false);
    let mut search = use_signal(String::new);
    let mut notes = use_signal(String::new);
    let mut serves = use_signal(String::new);
    rsx! {
        SearchField { label: "Search recipes", value: search(), onchange: move |value| search.set(value) }
        Picker {
            label: "Sort by",
            searchable: false,
            options: vec![PickerOption::new("name", "Name"), PickerOption::new("newest", "Newest")],
            value: sort(),
            onchange: move |value: Option<String>| sort.set(value.unwrap_or_default()),
        }
        SegmentedControl {
            label: "View",
            choices: vec![Choice::new("list", "List"), Choice::new("grid", "Grid")],
            value: view(),
            onchange: move |value| view.set(value),
        }
        Checkbox { label: "Show cooked", checked: cooked(), onchange: move |on| cooked.set(on) }
        TextArea { label: "Notes", value: notes(), onchange: move |value| notes.set(value) }
        TextField {
            label: "Serves",
            inputmode: "numeric",
            "data-cw-digits": "",
            value: serves(),
            onchange: move |value| serves.set(value),
        }
        p {
            "Settings "
            output { id: "settings", "{sort}|{view}|{cooked}|{search}|{notes}|{serves}" }
        }
    }
}
