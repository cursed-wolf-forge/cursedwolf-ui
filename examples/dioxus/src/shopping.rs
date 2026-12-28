use crate::recipe::wait;
use cursedwolf_ui::{
    Button, Chip, Dialog, EmptyState, Load, LoadState, NumberStepper, Picker, PickerOption, Switch,
    TickRow, ToggleChip,
};
use dioxus::prelude::*;

#[component]
pub fn Shopping() -> Element {
    let mut foods = use_signal(|| {
        vec![
            PickerOption::new("spring-onion", "Spring onion").detail("bunch"),
            PickerOption::new("onion", "Onion"),
            PickerOption::new("milk", "Milk").detail("litre"),
            PickerOption::new("creme", "Crème fraîche").detail("tub"),
        ]
    });
    let mut food = use_signal(|| Some("milk".to_string()));
    let mut store = use_signal(|| None::<String>);
    let mut servings = use_signal(|| 4);
    let mut notify = use_signal(|| false);
    let mut quick = use_signal(|| false);
    let mut tag = use_signal(|| true);
    let mut bought = use_signal(|| false);
    let mut load = use_signal(|| Load::Empty);
    let mut open = use_signal(|| false);

    let start = move |next: Load| {
        spawn(async move {
            load.set(Load::Loading);
            wait().await;
            load.set(next);
        });
    };
    let summary = format!(
        "{}|{}|{servings}|{notify}|{quick}|{tag}|{bought}",
        food().unwrap_or_default(),
        store().unwrap_or_default(),
    );

    rsx! {
        section {
            h2 { "Shopping" }
            Picker {
                label: "Food",
                options: foods(),
                value: food(),
                onchange: move |value| food.set(value),
                on_create: move |name: String| {
                    foods.write().push(PickerOption::new(name.to_lowercase(), &name));
                    food.set(Some(name.to_lowercase()));
                },
            }
            NumberStepper {
                label: "Servings",
                value: servings(),
                min: 1,
                max: 12,
                onchange: move |value| servings.set(value),
            }
            Switch { label: "Remind me", checked: notify(), onchange: move |on| notify.set(on) }
            div { class: "cw-chips",
                ToggleChip { label: "Quick", checked: quick(), onchange: move |on| quick.set(on) }
                if tag() {
                    Chip { label: "Vegetarian", on_remove: move |_| tag.set(false) }
                }
                span { class: "cw-badge", "data-tone": "success", "New" }
            }
            ul { class: "cw-list",
                li {
                    TickRow {
                        label: "Bread",
                        detail: "2 loaves",
                        checked: bought(),
                        onchange: move |on| bought.set(on),
                    }
                }
            }
            p {
                "Shopping "
                output { id: "shopping", "{summary}" }
            }
            Button { onclick: move |_| open.set(true), "Choose shop" }
            if open() {
                Dialog { title: "Shop", on_close: move |_| open.set(false),
                    Picker {
                        label: "Shop",
                        optional: true,
                        options: vec![
                            PickerOption::new("market", "Market"),
                            PickerOption::new("bakery", "Bakery"),
                        ],
                        value: store(),
                        onchange: move |value| store.set(value),
                    }
                }
            }
            LoadState {
                state: load(),
                loading_label: "Loading offers",
                error: "Could not load offers.",
                on_retry: move |_| start(Load::Ready),
                empty: rsx! {
                    EmptyState {
                        title: "No offers yet",
                        action: rsx! {
                            Button { onclick: move |_| start(Load::Failed), "Find offers" }
                        },
                    }
                },
                p { "Half price basil" }
            }
        }
    }
}
