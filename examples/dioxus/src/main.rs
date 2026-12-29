mod recipe;
mod shopping;

use cursedwolf_ui::{
    apply_reorder, Button, ButtonVariant, CursedWolfAssets, Reorder, SortableItem, SortableList,
};
use dioxus::prelude::*;
use recipe::Recipe;
use shopping::Shopping;

const PAGE: &str = "body { max-width: 420px; margin: 0 auto; padding: 16px; \
    background: var(--cw-background); color: var(--cw-text); font: 15px/24px var(--cw-font); }";

fn main() {
    dioxus::launch(App);
}

fn to_items(labels: &[&str]) -> Vec<SortableItem> {
    labels
        .iter()
        .map(|label| SortableItem {
            id: label.to_lowercase(),
            label: label.to_string(),
        })
        .collect()
}

#[component]
fn App() -> Element {
    let mut categories = use_signal(|| to_items(&["Vegetables", "Dairy", "Bakery", "Frozen"]));
    let days = use_signal(|| to_items(&["Monday", "Tuesday", "Wednesday"]));
    let mut reject = use_signal(|| false);
    let mut shown = use_signal(|| true);
    let mut moves = use_signal(|| 0);
    let mut saves = use_signal(|| 0);
    let mut saving = use_signal(|| false);

    let mut reorder = move |mut items: Signal<Vec<SortableItem>>, reorder: Reorder| {
        moves += 1;
        if !reject() {
            let next = apply_reorder(items(), reorder);
            items.set(next);
        }
    };
    let order = categories
        .read()
        .iter()
        .map(|item| item.id.clone())
        .collect::<Vec<_>>()
        .join(" ");

    rsx! {
        document::Link { rel: "icon", href: "data:," }
        document::Meta { name: "viewport", content: "width=device-width, initial-scale=1" }
        document::Style { {PAGE} }
        CursedWolfAssets {}
        main {
            h1 { "Dioxus app" }
            div { id: "lists",
                if shown() {
                    SortableList {
                        label: "Categories",
                        items: categories(),
                        on_reorder: move |change| reorder(categories, change),
                    }
                    SortableList {
                        label: "Days",
                        items: days(),
                        on_reorder: move |change| reorder(days, change),
                    }
                }
            }
            p {
                Button {
                    onclick: move |_| categories.write().insert(0, to_items(&["Drinks"]).remove(0)),
                    "Add first"
                }
                " "
                Button { onclick: move |_| shown.toggle(), "Hide or show lists" }
                " "
                Button {
                    variant: ButtonVariant::Primary,
                    busy: saving(),
                    onclick: move |_| async move {
                        saves += 1;
                        saving.set(true);
                        let _ = document::eval("await new Promise((done) => setTimeout(done, 2000));").await;
                        saving.set(false);
                    },
                    "Save"
                }
            }
            label {
                input {
                    r#type: "checkbox",
                    checked: reject(),
                    onchange: move |event| reject.set(event.checked()),
                }
                " Refuse moves"
            }
            p { "Order " output { id: "order", "{order}" } }
            p { "Moves " output { id: "moves", "{moves}" } }
            p { "Saves " output { id: "saves", "{saves}" } }
            Recipe {}
            Shopping {}
        }
    }
}
