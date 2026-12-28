use dioxus::prelude::*;
use serde::Deserialize;

/// Tells Rust it is listening (`null`), then passes on every move.
const LISTEN: &str = r#"
const list = document.getElementById("__ID__");
if (list) {
  list.addEventListener("cw-reorder", (event) => dioxus.send(event.detail));
  dioxus.send(null);
}
"#;

#[derive(Clone, PartialEq, Debug)]
pub struct SortableItem {
    pub id: String,
    pub label: String,
}

/// Put `item_id` just before `before_id`, or last when that is `None`.
#[derive(Clone, PartialEq, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Reorder {
    pub item_id: String,
    pub before_id: Option<String>,
}

impl Reorder {
    /// Changes nothing when either item is no longer there.
    pub fn apply(&self, items: &mut Vec<SortableItem>) {
        let position = |id: &str| items.iter().position(|item| item.id == id);
        let Some(from) = position(&self.item_id) else {
            return;
        };
        let to = match &self.before_id {
            None => items.len(),
            Some(id) => match position(id) {
                Some(at) => at,
                None => return,
            },
        };
        let item = items.remove(from);
        items.insert(if to > from { to - 1 } else { to }, item);
    }
}

/// Shows `items` in order and reports moves. Apply each to the data, or ignore it to reject it.
#[component]
pub fn SortableList(
    label: String,
    items: Vec<SortableItem>,
    #[props(default)] busy: bool,
    on_reorder: EventHandler<Reorder>,
) -> Element {
    let id = use_hook(|| format!("cw-sortable-{}", dioxus::core::current_scope_id().0));
    let mut ready = use_signal(|| false);

    let list_id = id.clone();
    use_effect(move || {
        let mut messages = document::eval(&LISTEN.replace("__ID__", &list_id));
        spawn(async move {
            while let Ok(message) = messages.recv::<Option<Reorder>>().await {
                match message {
                    None => ready.set(true),
                    Some(reorder) => on_reorder.call(reorder),
                }
            }
        });
    });

    let last = items.len().saturating_sub(1);
    rsx! {
        cw-sortable { "id": "{id}", "data-ready": "{ready}", "data-busy": "{busy}",
            ul { class: "cw-sortable-list", aria_label: "{label}",
                for (index , item) in items.into_iter().enumerate() {
                    li {
                        key: "{item.id}",
                        class: "cw-sortable-item",
                        "data-item-id": "{item.id}",
                        "data-item-label": "{item.label}",
                        button {
                            r#type: "button",
                            class: "cw-icon-button cw-sortable-handle",
                            "data-cw-handle": "",
                            aria_label: "Reorder {item.label}",
                            "aria-keyshortcuts": "ArrowUp ArrowDown Home End",
                        }
                        span { class: "cw-sortable-label", "{item.label}" }
                        button {
                            r#type: "button",
                            class: "cw-icon-button",
                            tabindex: "-1",
                            "data-cw-move": "up",
                            aria_label: "Move {item.label} up",
                            aria_disabled: "{index == 0}",
                        }
                        button {
                            r#type: "button",
                            class: "cw-icon-button",
                            tabindex: "-1",
                            "data-cw-move": "down",
                            aria_label: "Move {item.label} down",
                            aria_disabled: "{index == last}",
                        }
                    }
                }
            }
            div { class: "cw-visually-hidden", role: "status", "data-cw-status": "" }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn moved(item_id: &str, before_id: Option<&str>) -> String {
        let mut items: Vec<SortableItem> = ["a", "b", "c"]
            .map(|id| SortableItem {
                id: id.to_string(),
                label: id.to_string(),
            })
            .into();
        Reorder {
            item_id: item_id.to_string(),
            before_id: before_id.map(str::to_string),
        }
        .apply(&mut items);
        items.into_iter().map(|item| item.id).collect()
    }

    #[test]
    fn moves_either_way_and_to_the_end() {
        assert_eq!(moved("c", Some("a")), "cab");
        assert_eq!(moved("a", Some("c")), "bac");
        assert_eq!(moved("a", None), "bca");
    }

    #[test]
    fn a_missing_item_changes_nothing() {
        assert_eq!(moved("x", Some("a")), "abc");
        assert_eq!(moved("a", Some("x")), "abc");
    }
}
