use cursedwolf_ui::{apply_reorder, Reorder, SortableItem};

fn moved(item_id: &str, before_id: Option<&str>) -> String {
    let items = ["a", "b", "c"].map(|id| SortableItem::new(id, id)).into();
    let reorder = Reorder {
        item_id: item_id.to_string(),
        before_id: before_id.map(str::to_string),
    };
    apply_reorder(items, reorder)
        .into_iter()
        .map(|item| item.id)
        .collect()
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
    assert_eq!(moved("x", None), "abc");
    assert_eq!(moved("a", Some("x")), "abc");
}
